

const ShiftModel = require('../models/shift');
const LeaveModel = require('../models/leave');
const EmployeeModel = require('../models/employee');
const EmployeeAvailabilityModel = require('../models/employeeAvailability');
const DashboardSettingsModel = require('../models/dashboardSettings');
const { createNotification } = require('./notificationFeed');
const { spanHours, minutesBetween, timeToMinutes, MINUTES_IN_DAY } = require('../utils/timeUtils');
const { today, addDays, dayOfWeek, buildWeekRangeForDate } = require('../utils/dateRange');
const { WEEKLY_CAPS } = require('./hoursGuard');
const { getPayRules } = require('./settings');
const { publishState } = require('./schedulePublishing');
const { round1 } = require('../utils/numbers');
const cache = require('./cache');

const DEFAULT_DAYS_AHEAD = 7;
const MAX_DAYS_AHEAD = 30;

// a shift still in draft this close to its start almost certainly won't be seen
const PUBLISH_WARNING_DAYS = 3;

// worst first, so the dashboard list reads top down
const SEVERITY_ORDER = { high: 0, medium: 1, low: 2 };

function dateRange(from, days) {
  const dates = [];
  for (let i = 0; i < days; i += 1) dates.push(addDays(from, i));
  return dates;
}

function describeDate(date) {
  const [year, month, day] = date.split('-').map(Number);
  return new Date(Date.UTC(year, month - 1, day)).toLocaleDateString('en-GB', {
    weekday: 'long',
    day: 'numeric',
    month: 'short',
    timeZone: 'UTC'
  });
}

function alert({ type, severity, date, employee, message }) {
  return { type, severity, date, employee: employee || null, message };
}

// a shift's start and end as minutes from midnight on its own date, so two
// shifts on different days can be compared on one line
function absoluteSpan(shift, baseDate) {
  const dayOffset = (Date.parse(`${shift.date}T00:00:00Z`) - Date.parse(`${baseDate}T00:00:00Z`)) / 86400000;
  const start = dayOffset * MINUTES_IN_DAY + timeToMinutes(shift.time);
  return { start, end: start + minutesBetween(shift.time, shift.timeEnd) };
}

// days in the window with nothing on them at all
function findEmptyDays(dates, shifts) {
  const covered = new Set(shifts.map((shift) => shift.date));

  return dates
    .filter((date) => !covered.has(date))
    .map((date) => alert({
      type: 'no_coverage',
      severity: 'high',
      date,
      message: `${describeDate(date)} has nobody scheduled.`
    }));
}

// open shifts are a coverage hole with a date already attached
function findUnclaimedOpenShifts(shifts) {
  return shifts
    .filter((shift) => shift.isOpen)
    .map((shift) => alert({
      type: 'open_shift',
      severity: 'medium',
      date: shift.date,
      message: `${describeDate(shift.date)} ${shift.time}-${shift.timeEnd} at ${shift.company} is still open, nobody has taken it.`
    }));
}

// booked while their leave was already signed off
function findLeaveClashes(shifts, leaveByEmployeeName) {
  const clashes = [];

  for (const shift of shifts) {
    if (shift.isOpen || !shift.title) continue;

    const periods = leaveByEmployeeName.get(shift.title) || [];
    const clash = periods.find((period) => shift.date >= period.from && shift.date <= period.to);
    if (!clash) continue;

    clashes.push(alert({
      type: 'on_leave',
      severity: 'high',
      date: shift.date,
      employee: shift.title,
      message: `${shift.title} is scheduled on ${describeDate(shift.date)} but has approved leave that day.`
    }));
  }

  return clashes;
}

// scheduled on a weekday they said they can't work, or outside the hours they gave
function findAvailabilityClashes(shifts, availabilityByName) {
  const clashes = [];

  for (const shift of shifts) {
    if (shift.isOpen || !shift.title) continue;

    const rule = (availabilityByName.get(shift.title) || {})[dayOfWeek(shift.date)];
    if (!rule) continue;

    if (!rule.isAvailable) {
      clashes.push(alert({
        type: 'unavailable',
        severity: 'medium',
        date: shift.date,
        employee: shift.title,
        message: `${shift.title} is on ${describeDate(shift.date)} but marked themselves unavailable that day.`
      }));
      continue;
    }

    const insideTheirHours =
      timeToMinutes(rule.startTime) <= timeToMinutes(shift.time) &&
      timeToMinutes(rule.endTime) >= timeToMinutes(shift.timeEnd);

    if (!insideTheirHours) {
      clashes.push(alert({
        type: 'unavailable',
        severity: 'low',
        date: shift.date,
        employee: shift.title,
        message: `${shift.title} is on ${shift.time}-${shift.timeEnd} on ${describeDate(shift.date)}, outside the ${rule.startTime}-${rule.endTime} they gave.`
      }));
    }
  }

  return clashes;
}

// two shifts closer together than the rest rule allows
function findShortRest(shifts, minRestHours) {
  if (minRestHours <= 0) return [];

  const byPerson = new Map();
  for (const shift of shifts) {
    if (shift.isOpen || !shift.title) continue;
    if (!byPerson.has(shift.title)) byPerson.set(shift.title, []);
    byPerson.get(shift.title).push(shift);
  }

  const warnings = [];

  for (const [name, theirs] of byPerson) {
    const anchor = theirs[0].date;
    const spans = theirs
      .map((shift) => ({ shift, ...absoluteSpan(shift, anchor) }))
      .sort((a, b) => a.start - b.start);

    for (let i = 1; i < spans.length; i += 1) {
      const restHours = (spans[i].start - spans[i - 1].end) / 60;
      if (restHours >= minRestHours) continue;

      warnings.push(alert({
        type: 'short_rest',
        severity: 'medium',
        date: spans[i].shift.date,
        employee: name,
        message: `${name} gets ${round1(Math.max(0, restHours))}h off between their ${describeDate(spans[i - 1].shift.date)} and ${describeDate(spans[i].shift.date)} shifts, the rule is ${minRestHours}h.`
      }));
    }
  }

  return warnings;
}

// over the weekly target for their work type. counts the whole week each date
// falls in, not just the part inside the window.
async function findOvertime(userId, shifts, employeesByName) {
  const weeks = [...new Set(shifts.map((shift) => buildWeekRangeForDate(shift.date).start))];
  if (weeks.length === 0) return [];

  const names = [...new Set(shifts.filter((shift) => !shift.isOpen && shift.title).map((shift) => shift.title))];
  const capped = names.filter((name) => WEEKLY_CAPS[(employeesByName.get(name) || {}).workType]);
  if (capped.length === 0) return [];

  const earliest = weeks.sort()[0];
  const latest = buildWeekRangeForDate(weeks[weeks.length - 1]).end;

  const weekShifts = await ShiftModel.find({
    userId,
    title: { $in: capped },
    date: { $gte: earliest, $lte: latest },
    status: { $ne: 'cancelled' }
  }).select('title date time timeEnd').lean();

  const hoursByPersonAndWeek = new Map();

  for (const shift of weekShifts) {
    const key = `${shift.title}|${buildWeekRangeForDate(shift.date).start}`;
    const hours = spanHours(shift.time, shift.timeEnd);
    hoursByPersonAndWeek.set(key, (hoursByPersonAndWeek.get(key) || 0) + hours);
  }

  const warnings = [];

  for (const [key, hours] of hoursByPersonAndWeek) {
    const [name, weekStart] = key.split('|');
    const cap = WEEKLY_CAPS[(employeesByName.get(name) || {}).workType];
    if (!cap || hours <= cap) continue;

    warnings.push(alert({
      type: 'overtime',
      severity: 'medium',
      date: weekStart,
      employee: name,
      message: `${name} is on ${round1(hours)} hours for the week of ${describeDate(weekStart)}, over their ${cap}h target.`
    }));
  }

  return warnings;
}

// written but never published, so the person working it has no idea
function findUnpublished(shifts, from) {
  const cutoff = addDays(from, PUBLISH_WARNING_DAYS);

  return shifts
    .filter((shift) => shift.date <= cutoff && publishState(shift) !== 'published')
    .map((shift) => alert({
      type: 'unpublished',
      severity: 'high',
      date: shift.date,
      employee: shift.isOpen ? null : shift.title,
      message: shift.isOpen
        ? `The open shift on ${describeDate(shift.date)} is not published yet, so nobody can claim it.`
        : `${shift.title}'s shift on ${describeDate(shift.date)} is not published, so they cannot see it.`
    }));
}

async function loadApprovedLeave(userId, from, to) {
  const leave = await LeaveModel.find({
    userId,
    status: 'approved',
    startDate: { $lte: new Date(`${to}T23:59:59Z`) },
    endDate: { $gte: new Date(`${from}T00:00:00Z`) }
  }).populate('employeeId', 'name').lean();

  const byName = new Map();

  for (const row of leave) {
    const name = row.employeeId && row.employeeId.name;
    if (!name) continue;

    if (!byName.has(name)) byName.set(name, []);
    byName.get(name).push({
      from: new Date(row.startDate).toISOString().split('T')[0],
      to: new Date(row.endDate).toISOString().split('T')[0]
    });
  }

  return byName;
}

async function loadAvailability(userId) {
  const rows = await EmployeeAvailabilityModel.find({ userId })
    .select('employeeName dayOfWeek startTime endTime isAvailable')
    .lean();

  const byName = new Map();

  for (const row of rows) {
    if (!byName.has(row.employeeName)) byName.set(row.employeeName, {});
    byName.get(row.employeeName)[row.dayOfWeek] = row;
  }

  return byName;
}

async function scan(userId, from, days) {
  const to = addDays(from, days - 1);

  const [shifts, leaveByName, availabilityByName, employees, rules] = await Promise.all([
    ShiftModel.find({
      userId,
      date: { $gte: from, $lte: to },
      status: { $ne: 'cancelled' }
    }).sort({ date: 1, time: 1 }).lean(),
    loadApprovedLeave(userId, from, to),
    loadAvailability(userId),
    EmployeeModel.find({ userId }).select('name workType').lean(),
    getPayRules(userId)
  ]);

  const employeesByName = new Map(employees.map((employee) => [employee.name, employee]));

  const alerts = [
    ...findEmptyDays(dateRange(from, days), shifts),
    ...findUnclaimedOpenShifts(shifts),
    ...findLeaveClashes(shifts, leaveByName),
    ...findAvailabilityClashes(shifts, availabilityByName),
    ...findShortRest(shifts, rules.minRestHours),
    ...findUnpublished(shifts, from),
    ...await findOvertime(userId, shifts, employeesByName)
  ];

  alerts.sort((a, b) => {
    const bySeverity = SEVERITY_ORDER[a.severity] - SEVERITY_ORDER[b.severity];
    return bySeverity !== 0 ? bySeverity : a.date.localeCompare(b.date);
  });

  const counts = { high: 0, medium: 0, low: 0 };
  for (const row of alerts) counts[row.severity] += 1;

  return { window: { from, to, days }, counts, total: alerts.length, alerts };
}

function clampDays(value) {
  const days = Number(value);
  if (!Number.isFinite(days) || days < 1) return DEFAULT_DAYS_AHEAD;
  return Math.min(Math.floor(days), MAX_DAYS_AHEAD);
}

function getCoverageAlerts(userId, { from, days } = {}) {
  const start = from || today();
  const window = clampDays(days);

  return cache.getOrSet(
    cache.key('coverage', userId, start, window),
    { ttl: cache.TTL.coverage, tags: cache.tagsFor('coverage', userId) },
    () => scan(userId, start, window)
  );
}

// once a day, drop a note in the feed for every account that has something worth
// looking at. only the serious ones, a low severity alert isn't worth a ping.
async function notifyAccountsWithProblems() {
  const accounts = await DashboardSettingsModel.find({
    'notifications.conflictAlerts': true
  }).select('userId').lean();

  let notified = 0;

  for (const account of accounts) {
    try {
      const { counts, alerts } = await scan(account.userId, today(), DEFAULT_DAYS_AHEAD);
      const worthTelling = counts.high + counts.medium;
      if (worthTelling === 0) continue;

      const top = alerts.slice(0, 3).map((row) => row.message);

      await createNotification({
        userId: account.userId,
        type: 'coverage_alert',
        title: `${worthTelling} thing${worthTelling === 1 ? '' : 's'} to sort in the next week`,
        message: top.join('\n'),
        relatedType: 'schedule'
      });

      notified += 1;
    } catch (error) {
      console.error(`[coverage] scan failed for ${account.userId}:`, error.message);
    }
  }

  return { accounts: accounts.length, notified };
}

module.exports = {
  DEFAULT_DAYS_AHEAD,
  MAX_DAYS_AHEAD,
  PUBLISH_WARNING_DAYS,
  dateRange,
  findEmptyDays,
  findUnclaimedOpenShifts,
  findLeaveClashes,
  findAvailabilityClashes,
  findShortRest,
  findUnpublished,
  getCoverageAlerts,
  loadApprovedLeave,
  notifyAccountsWithProblems,
  scan
};
