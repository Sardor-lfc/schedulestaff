// works out who might not turn up. we pull a year of finished shifts, mark the
// ones nobody clocked in for, and send them to python to train on. scoring is
// the same walk with next week's shifts.
//
// there is no no-show field in the db. a shift with no matching time log is one.

const EmployeeModel = require('../models/employee');
const EmployeeAvailabilityModel = require('../models/employeeAvailability');
const ShiftModel = require('../models/shift');
const SwapRequestModel = require('../models/swapRequest');
const TimeLogModel = require('../models/timeLog');
const { timeToMinutes } = require('../utils/timeUtils');
const { buildWeekRangeForDate } = require('../utils/dateRange');
const { request } = require('./analyticsClient');

const LATE_GRACE_MINUTES = 5;
const HISTORY_DAYS = 365;
// read only. bumpCounter always makes a fresh object so this never gets written to.
const NO_HISTORY = { shifts: 0, noShows: 0, lates: 0 };

function today() {
  return new Date().toISOString().split('T')[0];
}

function addDays(dateString, days) {
  const [y, m, d] = dateString.split('-').map(Number);
  const date = new Date(Date.UTC(y, m - 1, d));
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().split('T')[0];
}

function dayOfWeek(dateString) {
  const [y, m, d] = dateString.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d)).getUTCDay();
}

function round1(n) {
  return Math.round(n * 10) / 10;
}

function round2(n) {
  return Math.round(n * 100) / 100;
}

function shiftHours(shift) {
  const minutes = timeToMinutes(shift.timeEnd) - timeToMinutes(shift.time);
  return minutes > 0 ? minutes / 60 : 0;
}

function byDateThenTime(a, b) {
  return a.date === b.date ? a.time.localeCompare(b.time) : a.date.localeCompare(b.date);
}

function groupLogsByKey(logs) {
  const logsByKey = new Map();
  for (const log of logs) {
    const key = `${log.employeeName}|${log.date}`;
    if (!logsByKey.has(key)) logsByKey.set(key, []);
    logsByKey.get(key).push(log);
  }
  return logsByKey;
}

// no clock in at all means nobody turned up. clocking in past the grace period is
// late. same rule as services/attendance.js.
function outcomeOf(shift, logsByKey) {
  const logs = logsByKey.get(`${shift.title}|${shift.date}`) || [];
  if (logs.length === 0) return { noShow: true, late: false };

  const started = logs.reduce((earliest, log) => {
    const minutes = timeToMinutes(log.clockIn);
    return minutes < earliest ? minutes : earliest;
  }, Infinity);

  return { noShow: false, late: started > timeToMinutes(shift.time) + LATE_GRACE_MINUTES };
}

function groupSwapDatesByName(swaps) {
  const datesByName = new Map();
  for (const swap of swaps) {
    const name = swap.requestedByName;
    if (!name) continue;
    if (!datesByName.has(name)) datesByName.set(name, []);
    datesByName.get(name).push(swap.date);
  }
  for (const dates of datesByName.values()) dates.sort();
  return datesByName;
}

// only swaps raised before this shift count, same reason as the counters below.
// list is sorted so we can stop once we pass the date.
function swapsBefore(datesByName, name, date) {
  const dates = datesByName.get(name) || [];
  let count = 0;
  for (const value of dates) {
    if (value >= date) break;
    count += 1;
  }
  return count;
}

function groupAvailByName(rows) {
  const availByName = new Map();
  for (const row of rows) {
    if (!availByName.has(row.employeeName)) availByName.set(row.employeeName, []);
    availByName.get(row.employeeName).push(row);
  }
  return availByName;
}

// null means they never filled availability in, which is not the same as the shift
// being fine. python keeps the two apart.
function outsideAvailability(availByName, shift) {
  const rows = availByName.get(shift.title);
  if (!rows || rows.length === 0) return null;

  const dow = dayOfWeek(shift.date);
  const start = timeToMinutes(shift.time);
  const end = timeToMinutes(shift.timeEnd);

  const covered = rows.some(row =>
    row.dayOfWeek === dow &&
    timeToMinutes(row.startTime) <= start &&
    timeToMinutes(row.endTime) >= end
  );

  return !covered;
}

function tallyHoursByWeek(shifts) {
  const hoursByWeek = new Map();
  for (const shift of shifts) {
    const key = `${shift.title}|${buildWeekRangeForDate(shift.date).start}`;
    hoursByWeek.set(key, (hoursByWeek.get(key) || 0) + shiftHours(shift));
  }
  return hoursByWeek;
}

// how much notice they got. a shift dropped on someone yesterday gets missed more
// than one they have known about for a fortnight.
function leadDays(shift) {
  if (!shift.createdAt) return null;
  const booked = new Date(shift.createdAt).toISOString().split('T')[0];
  const [by, bm, bd] = booked.split('-').map(Number);
  const [sy, sm, sd] = shift.date.split('-').map(Number);
  const diff = (Date.UTC(sy, sm - 1, sd) - Date.UTC(by, bm - 1, bd)) / 86400000;
  return Math.max(0, Math.round(diff));
}

function makeRow(shift, context) {
  const name = shift.title;
  const counter = context.counters.get(name) || NO_HISTORY;
  const weekKey = `${name}|${buildWeekRangeForDate(shift.date).start}`;

  return {
    shiftId: String(shift._id),
    employee: name,
    date: shift.date,
    dayOfWeek: dayOfWeek(shift.date),
    startHour: round2(timeToMinutes(shift.time) / 60),
    durationHours: round2(shiftHours(shift)),
    leadDays: leadDays(shift),
    confirmation: shift.confirmation || 'pending',
    reminderSent: Boolean(shift.reminderSentAt),
    priorShifts: counter.shifts,
    priorNoShows: counter.noShows,
    priorLates: counter.lates,
    priorSwapRequests: swapsBefore(context.swapDates, name, shift.date),
    hoursScheduledThatWeek: round1(context.hoursByWeek.get(weekKey) || 0),
    outsideAvailability: outsideAvailability(context.availByName, shift),
    workType: context.workTypeByName.get(name) || null
  };
}

function bumpCounter(counters, name, outcome) {
  const current = counters.get(name) || { ...NO_HISTORY };
  current.shifts += 1;
  if (outcome.noShow) current.noShows += 1;
  if (outcome.late) current.lates += 1;
  counters.set(name, current);
}

// everything the walk needs, in one round trip. cancelled shifts are not no-shows
// since nobody was expected, and open ones have nobody on them to miss.
async function loadContext(userId, from, to) {
  const [shifts, logs, swaps, availability, employees] = await Promise.all([
    ShiftModel.find({
      userId,
      date: { $gte: from, $lte: to },
      status: { $ne: 'cancelled' },
      isOpen: { $ne: true }
    }).select('title date time timeEnd confirmation reminderSentAt createdAt position'),
    TimeLogModel.find({ userId, date: { $gte: from, $lte: to } }).select('employeeName date clockIn'),
    SwapRequestModel.find({ userId }).select('requestedByName date'),
    EmployeeAvailabilityModel.find({ userId, isAvailable: true }),
    EmployeeModel.find({ userId }).select('name workType')
  ]);

  const named = shifts.filter(shift => shift.title).sort(byDateThenTime);

  return {
    shifts: named,
    logsByKey: groupLogsByKey(logs),
    swapDates: groupSwapDatesByName(swaps),
    availByName: groupAvailByName(availability),
    workTypeByName: new Map(employees.map(e => [e.name, e.workType])),
    hoursByWeek: tallyHoursByWeek(named),
    counters: new Map()
  };
}

// oldest first. the counters handed to a row only ever hold what happened before
// that shift, otherwise the model learns from the answer it is meant to predict.
function walkHistory(context, collect) {
  for (const shift of context.shifts) {
    const outcome = outcomeOf(shift, context.logsByKey);
    if (collect) collect(shift, outcome);
    bumpCounter(context.counters, shift.title, outcome);
  }
}

async function buildTrainingRows(userId, lookbackDays = HISTORY_DAYS) {
  const to = addDays(today(), -1);
  const from = addDays(to, -lookbackDays);
  const context = await loadContext(userId, from, to);

  const rows = [];
  walkHistory(context, (shift, outcome) => {
    rows.push({ ...makeRow(shift, context), noShow: outcome.noShow });
  });

  return rows;
}

async function buildUpcomingRows(userId, days) {
  const start = today();
  const end = addDays(start, Math.max(1, days) - 1);
  const historyFrom = addDays(start, -HISTORY_DAYS);

  const history = await loadContext(userId, historyFrom, addDays(start, -1));
  walkHistory(history);

  const upcoming = await loadContext(userId, start, end);
  upcoming.counters = history.counters;
  // hours earlier in the same week are already past, so they only exist in the
  // history load. without this a wednesday shift looks like a light week.
  upcoming.hoursByWeek = tallyHoursByWeek([...history.shifts, ...upcoming.shifts]);

  return {
    rows: upcoming.shifts.map(shift => makeRow(shift, upcoming)),
    shiftsById: new Map(upcoming.shifts.map(shift => [String(shift._id), shift]))
  };
}

async function train(userId, lookbackDays = HISTORY_DAYS) {
  const rows = await buildTrainingRows(userId, lookbackDays);
  if (rows.length === 0) {
    return {
      userId: String(userId),
      status: 'skipped',
      reason: 'no finished shifts to learn from',
      rows: 0
    };
  }

  return request('POST', '/risk/train', { userId: String(userId), rows });
}

async function score(userId, days = 7) {
  const { rows, shiftsById } = await buildUpcomingRows(userId, days);
  if (rows.length === 0) {
    return { userId: String(userId), source: 'none', shifts: [] };
  }

  const result = await request('POST', '/risk/score', { userId: String(userId), rows });

  const shifts = result.shifts.map(entry => {
    const shift = shiftsById.get(entry.shiftId);
    return {
      ...entry,
      time: shift?.time || null,
      timeEnd: shift?.timeEnd || null,
      position: shift?.position || '',
      confirmation: shift?.confirmation || 'pending'
    };
  });

  return { ...result, shifts };
}

async function getModelInfo(userId) {
  return request('GET', `/risk/model/${String(userId)}`);
}

// nightly job. one bad account shouldn't stop the rest, so catch per account.
async function trainEveryAccount() {
  const userIds = await ShiftModel.distinct('userId');
  const summary = { accounts: userIds.length, trained: 0, baseline: 0, failed: 0 };

  for (const userId of userIds) {
    try {
      const result = await train(userId);
      if (result.status === 'model') summary.trained += 1;
      else summary.baseline += 1;
    } catch (error) {
      summary.failed += 1;
      console.error(`[risk] training failed for ${userId}:`, error.message);
    }
  }

  return summary;
}

module.exports = { train, score, getModelInfo, trainEveryAccount };
