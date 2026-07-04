// turns logged clock in/out entries into worked hours and a weekly per-person
// summary. hours here are what people actually worked, not what was scheduled.

const EmployeeModel = require('../models/employee');
const TimeLogModel = require('../models/timeLog');
const { timeToMinutes } = require('../utils/timeUtils');
const { buildWeekRangeForDate } = require('../utils/dateRange');
const { WEEKLY_CAPS } = require('./hoursGuard');

function round1(n) {
  return Math.round(n * 10) / 10;
}

// hours for one entry. an open entry (no clockOut) counts as 0 so it doesn't
// throw the totals off until the person clocks out.
function entryHours(log) {
  if (!log.clockOut) return 0;
  const minutes = timeToMinutes(log.clockOut) - timeToMinutes(log.clockIn);
  return minutes > 0 ? minutes / 60 : 0;
}

// rolls a week of entries up per employee and compares against their target.
// anchorDate picks the week, defaults to today's.
async function getWeeklySummary(userId, anchorDate) {
  const anchor = anchorDate || new Date().toISOString().split('T')[0];
  const { start, end } = buildWeekRangeForDate(anchor);

  const logs = await TimeLogModel.find({
    userId,
    date: { $gte: start, $lte: end }
  }).sort({ date: 1, clockIn: 1 });

  const employees = await EmployeeModel.find({ userId });
  const workTypeByName = new Map(employees.map(e => [e.name, e.workType]));

  const byName = new Map();
  for (const log of logs) {
    const row = byName.get(log.employeeName) || { hours: 0, entries: 0, openEntries: 0 };
    row.hours += entryHours(log);
    row.entries += 1;
    if (!log.clockOut) row.openEntries += 1;
    byName.set(log.employeeName, row);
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

module.exports = { getWeeklySummary, entryHours };
