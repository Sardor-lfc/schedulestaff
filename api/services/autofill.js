const EmployeeModel = require('../models/employee');
const ShiftModel = require('../models/shift');
const LeaveModel = require('../models/leave');
const EmployeeAvailabilityModel = require('../models/employeeAvailability');
const { timeToMinutes } = require('../utils/timeUtils');
const { buildWeekRangeForDate } = require('../utils/dateRange');
const { WEEKLY_CAPS } = require('./hoursGuard');

function slotHours(time, timeEnd) {
  const mins = timeToMinutes(timeEnd) - timeToMinutes(time);
  return mins > 0 ? mins / 60 : 0;
}

function overlaps(aStart, aEnd, bStart, bEnd) {
  return aStart < bEnd && aEnd > bStart;
}

// accepts a Date (from the leave model) or a YYYY-MM-DD string (from shifts)
// and gives back just the day part
function toDay(value) {
  if (!value) return null;
  if (typeof value === 'string') return value.slice(0, 10);
  return new Date(value).toISOString().split('T')[0];
}

function dayOfWeek(dateString) {
  const [y, m, d] = dateString.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d)).getUTCDay();
}

// builds the draft schedule. nothing is written to the db here - the manager
// reviews this and the front end saves the rows it keeps through POST /shifts.
async function generateDraft(userId, slots, options = {}) {
  const assumeAvailableIfUnset = options.assumeAvailableIfUnset === true;

  const dates = slots.map(s => s.date).sort();
  // pull existing shifts for the whole week each slot touches, not just the
  // slot dates, otherwise hours earlier in the week wouldn't be counted
  const loadStart = buildWeekRangeForDate(dates[0]).start;
  const loadEnd = buildWeekRangeForDate(dates[dates.length - 1]).end;

  const [employees, availability, existingShifts, leaves] = await Promise.all([
    EmployeeModel.find({ userId, employmentStatus: 'Active' }),
    EmployeeAvailabilityModel.find({ userId, isAvailable: true }),
    ShiftModel.find({
      userId,
      status: { $ne: 'cancelled' },
      date: { $gte: loadStart, $lte: loadEnd }
    }),
    LeaveModel.find({ userId, status: 'approved' })
  ]);

  const nameById = new Map();
  employees.forEach(emp => nameById.set(emp._id.toString(), emp.name));

  const availByName = new Map();
  availability.forEach(row => {
    if (!availByName.has(row.employeeName)) availByName.set(row.employeeName, []);
    availByName.get(row.employeeName).push(row);
  });

  // approved leave keyed by employee name -> list of day ranges
  const leaveByName = new Map();
  leaves.forEach(lv => {
    const name = nameById.get(String(lv.employeeId));
    if (!name) return;
    if (!leaveByName.has(name)) leaveByName.set(name, []);
    leaveByName.get(name).push({ start: toDay(lv.startDate), end: toDay(lv.endDate) });
  });

  // running tally of hours per employee per week, seeded from what's already
  // booked. key is "name|weekStart". updated as we assign.
  const hoursByWeek = new Map();
  // dates an employee is already busy, so we can spot conflicts and spread work
  const busyByName = new Map();

  function weekKey(name, date) {
    return `${name}|${buildWeekRangeForDate(date).start}`;
  }

  function markBusy(name, date, start, end) {
    if (!busyByName.has(name)) busyByName.set(name, []);
    busyByName.get(name).push({ date, start, end });
  }

  function addHours(name, date, hours) {
    const key = weekKey(name, date);
    hoursByWeek.set(key, (hoursByWeek.get(key) || 0) + hours);
  }

  existingShifts.forEach(s => {
    addHours(s.title, s.date, slotHours(s.time, s.timeEnd));
    markBusy(s.title, s.date, timeToMinutes(s.time), timeToMinutes(s.timeEnd));
  });

  function isAvailable(name, dow, start, end) {
    const rows = availByName.get(name) || [];
    if (rows.length === 0) return assumeAvailableIfUnset;
    return rows.some(r =>
      r.dayOfWeek === dow &&
      timeToMinutes(r.startTime) <= start &&
      timeToMinutes(r.endTime) >= end
    );
  }

  function onLeave(name, date) {
    const ranges = leaveByName.get(name) || [];
    return ranges.some(r => r.start && r.end && date >= r.start && date <= r.end);
  }

  function hasConflict(name, date, start, end) {
    const entries = busyByName.get(name) || [];
    return entries.some(e => e.date === date && overlaps(start, end, e.start, e.end));
  }

  function daysWorkedThatWeek(name, date) {
    const { start, end } = buildWeekRangeForDate(date);
    const entries = busyByName.get(name) || [];
    const days = new Set(entries.filter(e => e.date >= start && e.date <= end).map(e => e.date));
    return days.size;
  }

  function scoreCandidate(emp, slot) {
    const reasons = [];
    let score = 0;

    const cap = WEEKLY_CAPS[emp.workType];
    const current = hoursByWeek.get(weekKey(emp.name, slot.date)) || 0;
    const projected = current + slotHours(slot.time, slot.timeEnd);

    if (cap) {
      // the further below their target, the better the fit. this is what keeps
      // hours even across the team instead of piling onto one person.
      score += cap - current;
      if (projected > cap) {
        score -= 100;
        reasons.push(`would pass ${cap}h target`);
      } else {
        reasons.push(`under hours (${Math.round(current)}/${cap}h)`);
      }
    } else {
      // contract and anyone uncapped sits at a neutral baseline so they can
      // still fill a slot but don't outrank a clearly under-hours full-timer
      score += 10;
      reasons.push('no weekly cap');
    }

    if (slot.position && emp.position &&
      emp.position.toLowerCase() === slot.position.toLowerCase()) {
      score += 15;
      reasons.push('position match');
    }

    const worked = daysWorkedThatWeek(emp.name, slot.date);
    if (worked > 0) score -= worked * 2;

    return { score, reasons };
  }

  const assignments = [];
  const unfilled = [];

  const ordered = [...slots].sort((a, b) =>
    a.date === b.date ? a.time.localeCompare(b.time) : a.date.localeCompare(b.date)
  );

  for (const slot of ordered) {
    const start = timeToMinutes(slot.time);
    const end = timeToMinutes(slot.timeEnd);
    const dow = dayOfWeek(slot.date);

    const skipped = { unavailable: 0, onLeave: 0, conflict: 0, noContact: 0 };
    const candidates = [];

    for (const emp of employees) {
      if (!emp.email || !emp.company) { skipped.noContact += 1; continue; }
      if (!isAvailable(emp.name, dow, start, end)) { skipped.unavailable += 1; continue; }
      if (onLeave(emp.name, slot.date)) { skipped.onLeave += 1; continue; }
      if (hasConflict(emp.name, slot.date, start, end)) { skipped.conflict += 1; continue; }
      candidates.push(emp);
    }

    if (candidates.length === 0) {
      unfilled.push({
        date: slot.date,
        time: slot.time,
        timeEnd: slot.timeEnd,
        position: slot.position || undefined,
        reason: describeNobody(employees.length, skipped)
      });
      continue;
    }

    let best = null;
    for (const emp of candidates) {
      const scored = scoreCandidate(emp, slot);
      // higher score wins, name breaks ties so the result is stable
      if (!best || scored.score > best.score ||
        (scored.score === best.score && emp.name < best.emp.name)) {
        best = { emp, ...scored };
      }
    }

    const { emp } = best;
    assignments.push({
      date: slot.date,
      time: slot.time,
      timeEnd: slot.timeEnd,
      position: slot.position || undefined,
      employee: emp.name,
      email: emp.email,
      company: emp.company,
      score: best.score,
      reasons: best.reasons
    });

    // book the pick so later slots see the updated hours and can't double-book
    addHours(emp.name, slot.date, slotHours(slot.time, slot.timeEnd));
    markBusy(emp.name, slot.date, start, end);
  }

  return {
    summary: {
      slots: slots.length,
      filled: assignments.length,
      unfilled: unfilled.length
    },
    assignments,
    unfilled
  };
}

function describeNobody(activeCount, skipped) {
  const parts = [];
  if (skipped.unavailable) parts.push(`${skipped.unavailable} not available this time`);
  if (skipped.onLeave) parts.push(`${skipped.onLeave} on leave`);
  if (skipped.conflict) parts.push(`${skipped.conflict} already booked`);
  if (skipped.noContact) parts.push(`${skipped.noContact} missing email or company`);
  if (parts.length === 0) return 'No active employees to assign.';
  return `${activeCount} active staff: ${parts.join(', ')}.`;
}

module.exports = { generateDraft };
