const ShiftModel = require('../models/shift');
const EmployeeModel = require('../models/employee');
const { loadApprovedLeave } = require('./coverageAlerts');
const { shiftSpan } = require('../utils/timeUtils');
const { addDays, buildWeekRangeForDate } = require('../utils/dateRange');
const { HttpError } = require('../utils/httpError');

const DAYS_IN_WEEK = 7;
const MAX_WEEKS_AHEAD = 52;

function weeksBetween(fromWeekStart, toWeekStart) {
  const from = Date.parse(`${fromWeekStart}T00:00:00Z`);
  const to = Date.parse(`${toWeekStart}T00:00:00Z`);
  return Math.round((to - from) / (DAYS_IN_WEEK * 86400000));
}

function badRequest(message) {
  return new HttpError(400, message);
}

function busyByName(shifts) {
  const busy = new Map();

  for (const shift of shifts) {
    if (shift.isOpen || !shift.title) continue;
    if (!busy.has(shift.title)) busy.set(shift.title, []);
    busy.get(shift.title).push(shiftSpan(shift));
  }

  return busy;
}

function overlapsSomething(busy, name, span) {
  return (busy.get(name) || []).some((other) => span.start < other.end && span.end > other.start);
}

function onLeave(leaveByName, name, date) {
  return (leaveByName.get(name) || []).some((period) => date >= period.from && date <= period.to);
}

function buildCopy(shift, date) {
  return {
    title: shift.title || '',
    employeeId: shift.employeeId || null,
    time: shift.time,
    timeEnd: shift.timeEnd,
    date,
    day: new Date(`${date}T00:00:00Z`).valueOf(),
    email: shift.email || '',
    company: shift.company,
    position: shift.position || '',
    locationId: shift.locationId || null,
    locationName: shift.locationName || '',
    priority: shift.priority || 'medium',
    notes: shift.notes || '',
    isOpen: shift.isOpen === true
  };
}

function planCopy(sourceShifts, targetShifts, { activeNames, leaveByName, weeks, includeOpen }) {
  const offset = weeks * DAYS_IN_WEEK;
  const busy = busyByName(targetShifts);
  const copies = [];
  const skipped = [];

  for (const shift of sourceShifts) {
    const date = addDays(shift.date, offset);
    const row = { date, time: shift.time, timeEnd: shift.timeEnd, employee: shift.isOpen ? null : shift.title };

    if (shift.isOpen) {
      if (!includeOpen) {
        skipped.push({ ...row, reason: 'Open shifts were left out of this copy.' });
        continue;
      }
      copies.push(buildCopy(shift, date));
      continue;
    }

    if (!activeNames.has(shift.title)) {
      skipped.push({ ...row, reason: `${shift.title} is not an active employee any more.` });
      continue;
    }

    if (onLeave(leaveByName, shift.title, date)) {
      skipped.push({ ...row, reason: `${shift.title} has approved leave on ${date}.` });
      continue;
    }

    const span = shiftSpan({ ...shift, date });

    if (overlapsSomething(busy, shift.title, span)) {
      skipped.push({ ...row, reason: `${shift.title} is already booked at that time.` });
      continue;
    }

    copies.push(buildCopy(shift, date));

    if (!busy.has(shift.title)) busy.set(shift.title, []);
    busy.get(shift.title).push(span);
  }

  return { copies, skipped };
}

async function copyWeek(userId, { from, to, includeOpen = false, preview = false }) {
  const fromWeek = buildWeekRangeForDate(from);
  const toWeek = buildWeekRangeForDate(to);
  const weeks = weeksBetween(fromWeek.start, toWeek.start);

  if (weeks === 0) {
    throw badRequest('Those two dates land in the same week, so there is nothing to copy.');
  }
  if (weeks < 0) {
    throw badRequest('You can only copy a week forward, pick a target week that comes after it.');
  }
  if (weeks > MAX_WEEKS_AHEAD) {
    throw badRequest(`That is ${weeks} weeks ahead. ${MAX_WEEKS_AHEAD} is the furthest you can copy in one go.`);
  }

  const [sourceShifts, targetShifts, employees, leaveByName] = await Promise.all([
    ShiftModel.find({
      userId,
      date: { $gte: fromWeek.start, $lte: fromWeek.end },
      status: { $ne: 'cancelled' }
    }).sort({ date: 1, time: 1 }).lean(),
    ShiftModel.find({
      userId,
      date: { $gte: toWeek.start, $lte: toWeek.end },
      status: { $ne: 'cancelled' }
    }).select('title date time timeEnd isOpen').lean(),
    EmployeeModel.find({ userId, employmentStatus: 'Active' }).select('name').lean(),
    loadApprovedLeave(userId, toWeek.start, toWeek.end)
  ]);

  const { copies, skipped } = planCopy(sourceShifts, targetShifts, {
    activeNames: new Set(employees.map((employee) => employee.name)),
    leaveByName,
    weeks,
    includeOpen: includeOpen === true
  });

  const summary = {
    from: fromWeek,
    to: toWeek,
    weeks,
    source: sourceShifts.length,
    copied: copies.length,
    skipped
  };

  if (preview === true) return { ...summary, preview: true, shifts: [] };

  const shifts = copies.length === 0
    ? []
    : await ShiftModel.insertMany(copies.map((copy) => ({ ...copy, userId })));

  return { ...summary, preview: false, shifts };
}

module.exports = { MAX_WEEKS_AHEAD, weeksBetween, planCopy, copyWeek };
