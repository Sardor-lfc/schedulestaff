// clock in/out entries turned into worked hours, plus a weekly per-person summary.
// these are hours people actually worked, not what was scheduled. unpaid breaks
// come off the total, so 9-5 with a 30 min lunch is 7.5h.

const TimeLogModel = require('../models/timeLog');
const { minutesBetween, minutesToTime, timeToMinutes } = require('../utils/timeUtils');
const { containsRegex } = require('../utils/escapeRegex');
const { HttpError } = require('../utils/httpError');
const { createUserScopedRecord, deleteUserScopedRecord } = require('../middleware/userScoping');
const { invalidateTimeLogs } = require('./scheduleCache');
const { buildWeekRangeForDate } = require('../utils/dateRange');
const { round1 } = require('../utils/numbers');
const { getPayRules } = require('./settings');
const { getWorkTypeMap } = require('./employeeDirectory');
const { WEEKLY_CAPS } = require('./hoursGuard');
const cache = require('./cache');

// how long someone was on the clock, breaks included
function grossMinutes(log) {
  if (!log.clockOut) return 0;
  return minutesBetween(log.clockIn, log.clockOut);
}

// break time they logged. a break still running counts as 0 until it's closed.
function loggedUnpaidMinutes(log) {
  return (log.breaks || [])
    .filter(b => !b.paid && b.end)
    .reduce((sum, b) => sum + minutesBetween(b.start, b.end), 0);
}

// what actually comes off the pay. if the shift was long enough to owe a break and
// they logged less than that, we take the full break off anyway - you don't get
// paid for a lunch you didn't log.
function unpaidBreakMinutes(log, rules) {
  const logged = loggedUnpaidMinutes(log);

  let required = 0;
  if (rules.breakRequiredAfterHours > 0) {
    const owesBreak = grossMinutes(log) > rules.breakRequiredAfterHours * 60;
    if (owesBreak) required = rules.breakMinutes;
  }

  return Math.max(logged, required);
}

// paid hours for one entry. still on the clock counts as 0, so the totals don't
// jump around while someone is mid shift.
function entryHours(log, rules) {
  const worked = grossMinutes(log) - unpaidBreakMinutes(log, rules);
  return worked > 0 ? worked / 60 : 0;
}

// true while the person is on break right now
function isOnBreak(log) {
  return (log.breaks || []).some(b => !b.end);
}

// rolls a week of entries up per employee and compares against their target.
// anchorDate picks the week, defaults to today's.
async function getWeeklySummary(userId, anchorDate) {
  const anchor = anchorDate || new Date().toISOString().split('T')[0];
  const { start, end } = buildWeekRangeForDate(anchor);

  return cache.getOrSet(
    cache.key('weeklysummary', userId, start),
    { ttl: cache.TTL.weeklysummary, tags: cache.tagsFor('weeklysummary', userId) },
    () => buildWeeklySummary(userId, start, end)
  );
}

async function buildWeeklySummary(userId, start, end) {
  const [logs, workTypeByName, rules] = await Promise.all([
    TimeLogModel.find({ userId, date: { $gte: start, $lte: end } }).sort({ date: 1, clockIn: 1 }).lean(),
    getWorkTypeMap(userId),
    getPayRules(userId)
  ]);

  const byName = new Map();
  for (const log of logs) {
    if (!byName.has(log.employeeName)) {
      byName.set(log.employeeName, { hours: 0, breakHours: 0, entries: 0, openEntries: 0 });
    }

    const row = byName.get(log.employeeName);
    row.hours += entryHours(log, rules);
    row.breakHours += unpaidBreakMinutes(log, rules) / 60;
    row.entries += 1;
    if (!log.clockOut) row.openEntries += 1;
  }

  const byEmployee = [...byName.entries()].map(([name, row]) => {
    const workType = workTypeByName.get(name) || null;
    const target = workType ? WEEKLY_CAPS[workType] : null;
    const hours = round1(row.hours);
    return {
      name,
      workType,
      target,
      hours,
      breakHours: round1(row.breakHours),
      entries: row.entries,
      openEntries: row.openEntries,
      overTarget: target ? Math.max(0, round1(hours - target)) : 0
    };
  });

  byEmployee.sort((a, b) => b.hours - a.hours);

  const totalHours = round1(byEmployee.reduce((sum, e) => sum + e.hours, 0));

  return {
    week: { start, end },
    totalHours,
    byEmployee
  };
}

async function listTimeLogs(userId, { employee, from, to }, { skip, limit }) {
  const filter = { userId };
  if (typeof employee === 'string' && employee) {
    filter.employeeName = { $regex: containsRegex(employee) };
  }
  if (typeof from === 'string' || typeof to === 'string') {
    filter.date = {};
    if (typeof from === 'string' && from) filter.date.$gte = from;
    if (typeof to === 'string' && to) filter.date.$lte = to;
  }

  const [items, total] = await Promise.all([
    TimeLogModel.find(filter).sort({ date: -1, clockIn: -1, _id: -1 }).skip(skip).limit(limit),
    TimeLogModel.countDocuments(filter)
  ]);

  return { items, total };
}

function findLogForShift(userId, shiftId) {
  return TimeLogModel.findOne({ userId, shiftId });
}

async function addManualEntry(userId, { employeeName, employeeEmail, date, clockIn, clockOut, notes, breakMinutes }) {
  if (clockOut && clockOut === clockIn) {
    throw new HttpError(400, 'clockOut has to be a different time to clockIn');
  }

  const minutes = breakMinutes || 0;
  const worked = clockOut ? minutesBetween(clockIn, clockOut) : 0;
  if (clockOut && minutes >= worked) {
    throw new HttpError(400, 'The break has to be shorter than the shift');
  }

  const breaks = minutes > 0
    ? [{ start: clockIn, end: minutesToTime(timeToMinutes(clockIn) + minutes), paid: false }]
    : [];

  const log = await createUserScopedRecord(TimeLogModel, userId, {
    employeeName,
    employeeEmail: employeeEmail || '',
    date,
    clockIn,
    clockOut: clockOut || null,
    notes: notes || '',
    breaks
  });

  await invalidateTimeLogs(userId);
  return log;
}

const EDITABLE_FIELDS = ['clockIn', 'clockOut', 'notes'];

async function correctEntry(userId, logId, edit, editor) {
  const log = await TimeLogModel.findOne({ _id: logId, userId });
  if (!log) throw new HttpError(404, 'Time log not found');
  if (log.locked) {
    throw new HttpError(409, 'This entry is locked. Payroll has already run on it.');
  }

  const clockIn = edit.clockIn ?? log.clockIn;
  const clockOut = edit.clockOut ?? log.clockOut;
  if (clockIn && clockOut && clockOut === clockIn) {
    throw new HttpError(400, 'clockOut has to be a different time to clockIn');
  }

  const reason = edit.reason || '';
  const changes = [];

  for (const field of EDITABLE_FIELDS) {
    if (edit[field] === undefined) continue;

    const from = log[field] ?? '';
    const to = edit[field] ?? '';
    if (String(from) === String(to)) continue;

    log[field] = to;
    log.edits.push({ field, from: String(from), to: String(to), reason, editedByName: editor });
    changes.push({ field, from: String(from), to: String(to) });
  }

  if (changes.length === 0) return { log, changes };

  if (log.approvalStatus === 'approved') {
    log.approvalStatus = 'pending';
    log.reviewNote = '';
  }

  await log.save();
  await invalidateTimeLogs(userId);

  return { log, changes };
}

async function deleteEntry(userId, logId) {
  const existing = await TimeLogModel.findOne({ _id: logId, userId });
  if (!existing) throw new HttpError(404, 'Time log not found');
  if (existing.locked) {
    throw new HttpError(409, 'This entry is locked and cannot be deleted.');
  }

  const log = await deleteUserScopedRecord(TimeLogModel, userId, logId);
  await invalidateTimeLogs(userId);

  return log;
}

module.exports = {
  listTimeLogs,
  findLogForShift,
  addManualEntry,
  correctEntry,
  deleteEntry,
  getWeeklySummary,
  getPayRules,
  entryHours,
  grossMinutes,
  unpaidBreakMinutes,
  loggedUnpaidMinutes,
  isOnBreak
};
