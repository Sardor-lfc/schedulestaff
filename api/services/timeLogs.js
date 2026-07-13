// clock in/out entries turned into worked hours, plus a weekly per-person summary.
// these are hours people actually worked, not what was scheduled. unpaid breaks
// come off the total, so 9-5 with a 30 min lunch is 7.5h.

const EmployeeModel = require('../models/employee');
const TimeLogModel = require('../models/timeLog');
const DashboardSettingsModel = require('../models/dashboardSettings');
const { minutesBetween } = require('../utils/timeUtils');
const { buildWeekRangeForDate } = require('../utils/dateRange');
const { resolvePayRules } = require('../config/payRules');
const { WEEKLY_CAPS } = require('./hoursGuard');

function round1(n) {
  return Math.round(n * 10) / 10;
}

async function getPayRules(userId) {
  const settings = await DashboardSettingsModel.findOne({ userId });
  return resolvePayRules(settings);
}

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

  const [logs, employees, rules] = await Promise.all([
    TimeLogModel.find({ userId, date: { $gte: start, $lte: end } }).sort({ date: 1, clockIn: 1 }),
    EmployeeModel.find({ userId }),
    getPayRules(userId)
  ]);

  const workTypeByName = new Map(employees.map(e => [e.name, e.workType]));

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

module.exports = {
  getWeeklySummary,
  getPayRules,
  entryHours,
  grossMinutes,
  unpaidBreakMinutes,
  loggedUnpaidMinutes,
  isOnBreak
};
