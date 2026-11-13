const EmployeeModel = require('../models/employee');
const ShiftModel = require('../models/shift');
const LeaveModel = require('../models/leave');
const EmployeeAvailabilityModel = require('../models/employeeAvailability');
const SwapRequestModel = require('../models/swapRequest');
const { timeToMinutes } = require('../utils/timeUtils');
const { buildWeekRangeForDate, dayOfWeek } = require('../utils/dateRange');
const { WEEKLY_CAPS } = require('./hoursGuard');
const { checkShiftConflicts } = require('./shiftScheduling');
const { invalidateShifts } = require('./scheduleCache');
const { markPublished } = require('./schedulePublishing');
const { HttpError } = require('../utils/httpError');

// like the autofill scorer, but for one slot. kept separate so autofill stays untouched.

function slotHours(time, timeEnd) {
  const mins = timeToMinutes(timeEnd) - timeToMinutes(time);
  return mins > 0 ? mins / 60 : 0;
}

function overlaps(aStart, aEnd, bStart, bEnd) {
  return aStart < bEnd && aEnd > bStart;
}

// leave gives Date objects, shifts give YYYY-MM-DD strings
function toDay(value) {
  if (!value) return null;
  if (typeof value === 'string') return value.slice(0, 10);
  return new Date(value).toISOString().split('T')[0];
}

// ranks who could cover a slot, best first. excludeName is the person dropping it.
async function findReplacements(userId, slot, excludeName) {
  const { start: weekStart, end: weekEnd } = buildWeekRangeForDate(slot.date);

  const [employees, availability, weekShifts, leaves] = await Promise.all([
    EmployeeModel.find({ userId, employmentStatus: 'Active' }),
    EmployeeAvailabilityModel.find({ userId, isAvailable: true }),
    ShiftModel.find({
      userId,
      status: { $ne: 'cancelled' },
      date: { $gte: weekStart, $lte: weekEnd }
    }),
    LeaveModel.find({ userId, status: 'approved' })
  ]);

  const nameById = new Map();
  employees.forEach(e => nameById.set(e._id.toString(), e.name));

  const availByName = new Map();
  availability.forEach(row => {
    if (!availByName.has(row.employeeName)) availByName.set(row.employeeName, []);
    availByName.get(row.employeeName).push(row);
  });

  const leaveByName = new Map();
  leaves.forEach(lv => {
    const name = nameById.get(String(lv.employeeId));
    if (!name) return;
    if (!leaveByName.has(name)) leaveByName.set(name, []);
    leaveByName.get(name).push({ start: toDay(lv.startDate), end: toDay(lv.endDate) });
  });

  // hours booked this week, plus shifts per person/day for conflict checks
  const hoursByName = new Map();
  const shiftsByNameDate = new Map();
  weekShifts.forEach(s => {
    hoursByName.set(s.title, (hoursByName.get(s.title) || 0) + slotHours(s.time, s.timeEnd));
    const key = `${s.title}|${s.date}`;
    if (!shiftsByNameDate.has(key)) shiftsByNameDate.set(key, []);
    shiftsByNameDate.get(key).push(s);
  });

  const start = timeToMinutes(slot.time);
  const end = timeToMinutes(slot.timeEnd);
  const dow = dayOfWeek(slot.date);

  const ranked = [];

  for (const emp of employees) {
    if (excludeName && emp.name === excludeName) continue;
    if (!emp.email || !emp.company) continue;

    const rows = availByName.get(emp.name) || [];
    const available = rows.some(r =>
      r.dayOfWeek === dow &&
      timeToMinutes(r.startTime) <= start &&
      timeToMinutes(r.endTime) >= end
    );
    if (!available) continue;

    const onLeave = (leaveByName.get(emp.name) || []).some(r =>
      r.start && r.end && slot.date >= r.start && slot.date <= r.end);
    if (onLeave) continue;

    const sameDay = shiftsByNameDate.get(`${emp.name}|${slot.date}`) || [];
    const conflict = sameDay.some(s =>
      overlaps(start, end, timeToMinutes(s.time), timeToMinutes(s.timeEnd)));
    if (conflict) continue;

    ranked.push(scoreCandidate(emp, slot, hoursByName));
  }

  ranked.sort((a, b) => b.score - a.score || a.name.localeCompare(b.name));
  return ranked;
}

function scoreCandidate(emp, slot, hoursByName) {
  const reasons = [];
  let score = 0;

  const cap = WEEKLY_CAPS[emp.workType];
  const current = hoursByName.get(emp.name) || 0;
  const projected = current + slotHours(slot.time, slot.timeEnd);

  if (cap) {
    // further below their target = better fit, keeps hours even across the team
    score += cap - current;
    if (projected > cap) {
      score -= 100;
      reasons.push(`would pass ${cap}h target`);
    } else {
      reasons.push(`under hours (${Math.round(current)}/${cap}h)`);
    }
  } else {
    score += 10;
    reasons.push('no weekly cap');
  }

  if (slot.position && emp.position &&
    emp.position.toLowerCase() === slot.position.toLowerCase()) {
    score += 15;
    reasons.push('position match');
  }

  return { employeeId: emp._id, name: emp.name, score, reasons };
}

// opens a swap. the shift stays assigned and flagged until a manager fills it.
async function openSwap(userId, shift, reason = '') {
  const candidates = await findReplacements(userId, {
    date: shift.date,
    time: shift.time,
    timeEnd: shift.timeEnd,
    position: shift.position
  }, shift.title);

  const request = await SwapRequestModel.create({
    shiftId: shift._id,
    requestedByName: shift.title,
    date: shift.date,
    time: shift.time,
    timeEnd: shift.timeEnd,
    reason,
    candidates: candidates.slice(0, 5),
    userId
  });

  shift.swapRequested = true;
  await shift.save();
  await invalidateShifts(userId);

  return request;
}

// moves the shift to the chosen employee, with a conflict check. returns
// { shift } or { error }.
async function assignReplacement(userId, request, employee) {
  const shift = await ShiftModel.findOne({ _id: request.shiftId, userId });
  if (!shift) return { error: 'The shift for this swap no longer exists.' };

  const conflicts = await checkShiftConflicts(userId, {
    title: employee.name,
    employeeId: employee._id,
    date: shift.date,
    time: shift.time,
    timeEnd: shift.timeEnd
  }, shift._id);

  if (conflicts.length > 0) {
    return { error: `${employee.name} already has an overlapping shift on ${shift.date}.` };
  }

  shift.title = employee.name;
  shift.employeeId = employee._id;
  shift.email = employee.email;
  shift.company = employee.company || shift.company;
  // different person now, so reset the old confirmation and reminder
  shift.confirmation = 'pending';
  shift.reminderSentAt = undefined;
  shift.swapRequested = false;
  // an open shift now has someone on it, so it stops being open
  shift.isOpen = false;
  shift.notes = (shift.notes ? shift.notes + ' | ' : '') +
    (request.kind === 'open'
      ? `Open shift filled by ${employee.name}`
      : `Reassigned from ${request.requestedByName} to ${employee.name} via swap`);
  markPublished(shift);
  await shift.save();

  request.status = 'filled';
  request.filledByName = employee.name;
  await request.save();
  await invalidateShifts(userId);

  return { shift };
}

function listSwaps(userId, { status, kind }) {
  const filter = { userId };
  if (status) filter.status = status;
  if (kind) filter.kind = kind;
  return SwapRequestModel.find(filter).sort({ createdAt: -1 });
}

async function swapStats(userId) {
  const [open, claimed, filled, openShifts] = await Promise.all([
    SwapRequestModel.countDocuments({ userId, status: 'open' }),
    SwapRequestModel.countDocuments({ userId, status: 'claimed' }),
    SwapRequestModel.countDocuments({ userId, status: 'filled' }),
    SwapRequestModel.countDocuments({ userId, kind: 'open', status: 'open' })
  ]);
  return { open, claimed, filled, openShifts };
}

async function findSwapRequest(userId, requestId, notFoundMessage) {
  const request = await SwapRequestModel.findOne({ _id: requestId, userId });
  if (!request) throw new HttpError(404, notFoundMessage);
  return request;
}

async function findTeamMember(userId, employeeId) {
  const employee = await EmployeeModel.findOne({ _id: employeeId, userId });
  if (!employee) throw new HttpError(404, 'Employee not found');
  return employee;
}

async function requestSwap(userId, shiftId, reason) {
  const shift = await ShiftModel.findOne({ _id: shiftId, userId });
  if (!shift) throw new HttpError(404, 'Shift not found');
  if (!shift.publishedAt) {
    throw new HttpError(409, 'This shift is still a draft. Publish the schedule before putting it up for cover.');
  }

  const existing = await SwapRequestModel.findOne({
    shiftId,
    userId,
    status: { $in: ['open', 'claimed'] }
  });
  if (existing) {
    throw new HttpError(409, 'This shift already has an open swap request.');
  }

  return openSwap(userId, shift, reason);
}

async function refreshCandidates(userId, request) {
  const candidates = await findReplacements(userId, {
    date: request.date,
    time: request.time,
    timeEnd: request.timeEnd,
    position: request.position
  }, request.requestedByName);

  request.candidates = candidates.slice(0, 5);
  await request.save();
  await invalidateShifts(userId);

  return request;
}

async function cancelSwap(userId, request) {
  request.status = 'cancelled';
  await request.save();

  await ShiftModel.updateOne({ _id: request.shiftId, userId }, { swapRequested: false });
  await invalidateShifts(userId);

  return request;
}

module.exports = {
  findReplacements,
  openSwap,
  assignReplacement,
  listSwaps,
  swapStats,
  findSwapRequest,
  findTeamMember,
  requestSwap,
  refreshCandidates,
  cancelSwap
};
