// talks to the spring boot / timefold optimizer. we gather the same data the
// greedy autofill uses, send it over to solve, then map the answer back into the
// draft shape the front end expects. if the optimizer is off or down,
// draftSchedule falls back to generateDraft so autofill never breaks.

const EmployeeModel = require('../models/employee');
const ShiftModel = require('../models/shift');
const LeaveModel = require('../models/leave');
const EmployeeAvailabilityModel = require('../models/employeeAvailability');
const { timeToMinutes } = require('../utils/timeUtils');
const { buildWeekRangeForDate } = require('../utils/dateRange');
const { WEEKLY_CAPS } = require('./hoursGuard');
const { getPayRules } = require('./laborCost');
const { generateDraft } = require('./autofill');

function dayOfWeek(dateString) {
  const [y, m, d] = dateString.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d)).getUTCDay();
}

function toDay(value) {
  if (!value) return null;
  if (typeof value === 'string') return value.slice(0, 10);
  return new Date(value).toISOString().split('T')[0];
}

function slotMinutes(time, timeEnd) {
  const mins = timeToMinutes(timeEnd) - timeToMinutes(time);
  return mins > 0 ? mins : 0;
}

// gathers what the solver needs and shapes it into the json java reads. also
// returns lookups to rebuild the draft from the answer.
//
// excludeShiftIds is for replans - shifts we're sending as slots have to come out
// of busy and minutesByWeek or the solver counts the same hours twice.
async function buildPayload(userId, slots, options = {}) {
  const assumeAvailableIfUnset = options.assumeAvailableIfUnset === true;
  const excludeShiftIds = new Set((options.excludeShiftIds || []).map(String));

  const dates = slots.map(s => s.date).sort();
  const loadStart = buildWeekRangeForDate(dates[0]).start;
  const loadEnd = buildWeekRangeForDate(dates[dates.length - 1]).end;

  const [employees, availability, allExistingShifts, leaves, payRules] = await Promise.all([
    EmployeeModel.find({ userId, employmentStatus: 'Active' }),
    EmployeeAvailabilityModel.find({ userId, isAvailable: true }),
    ShiftModel.find({
      userId,
      status: { $ne: 'cancelled' },
      date: { $gte: loadStart, $lte: loadEnd }
    }),
    LeaveModel.find({ userId, status: 'approved' }),
    getPayRules(userId)
  ]);

  const existingShifts = allExistingShifts.filter(s => !excludeShiftIds.has(String(s._id)));

  // pay rules are per company but the solver reads them off each employe
  const overtimeAfterMinutes = payRules.weeklyOvertimeAfter > 0
    ? Math.round(payRules.weeklyOvertimeAfter * 60)
    : null;
  const minRestMinutes = payRules.minRestHours > 0
    ? Math.round(payRules.minRestHours * 60)
    : 0;

  const nameById = new Map();
  employees.forEach(emp => nameById.set(emp._id.toString(), emp.name));

  const availByName = new Map();
  availability.forEach(row => {
    if (!availByName.has(row.employeeName)) availByName.set(row.employeeName, []);
    availByName.get(row.employeeName).push({
      dayOfWeek: row.dayOfWeek,
      startMin: timeToMinutes(row.startTime),
      endMin: timeToMinutes(row.endTime)
    });
  });

  const leaveByName = new Map();
  leaves.forEach(lv => {
    const name = nameById.get(String(lv.employeeId));
    if (!name) return;
    if (!leaveByName.has(name)) leaveByName.set(name, []);
    leaveByName.get(name).push({ start: toDay(lv.startDate), end: toDay(lv.endDate) });
  });

  // existing shifts -> busy intervals plus minutes booked per week. keyed by
  // name, since shifts store the employee in shift.title.
  const busyByName = new Map();
  const minutesByWeekByName = new Map();
  existingShifts.forEach(s => {
    if (!busyByName.has(s.title)) busyByName.set(s.title, []);
    busyByName.get(s.title).push({
      date: s.date,
      startMin: timeToMinutes(s.time),
      endMin: timeToMinutes(s.timeEnd)
    });

    const week = buildWeekRangeForDate(s.date).start;
    if (!minutesByWeekByName.has(s.title)) minutesByWeekByName.set(s.title, {});
    const bucket = minutesByWeekByName.get(s.title);
    bucket[week] = (bucket[week] || 0) + slotMinutes(s.time, s.timeEnd);
  });

  const empById = new Map();
  const payloadEmployees = [];
  for (const emp of employees) {
    // no email or company means we can't place them, so skip. same as greedy.
    if (!emp.email || !emp.company) continue;

    const cap = WEEKLY_CAPS[emp.workType];
    const id = emp._id.toString();
    empById.set(id, emp);

    payloadEmployees.push({
      id,
      name: emp.name,
      email: emp.email,
      company: emp.company,
      position: emp.position || '',
      workType: emp.workType,
      weeklyCapMinutes: cap ? cap * 60 : null,
      assumeAvailableIfUnset,

      // no rate on file and the cost rule sits them out instead of pricing at 0
      hourlyRate: emp.hourlyRate || 0,
      weeklyOvertimeAfterMinutes: overtimeAfterMinutes,
      overtimeMultiplier: payRules.overtimeMultiplier,
      minRestMinutes,

      availability: availByName.get(emp.name) || [],
      leave: leaveByName.get(emp.name) || [],
      busy: busyByName.get(emp.name) || [],
      minutesByWeek: minutesByWeekByName.get(emp.name) || {}
    });
  }

  const slotById = new Map();
  const payloadSlots = slots.map((slot, index) => {
    // prefix so a shift id and an index can't collide. a replan gets poked at
    // minutes later and "shift:abc123" still means somehting, "slot:4" doesn't.
    const id = slot.shiftId ? `shift:${slot.shiftId}` : `slot:${index}`;
    slotById.set(id, slot);
    return {
      id,
      date: slot.date,
      weekStart: buildWeekRangeForDate(slot.date).start,
      dayOfWeek: dayOfWeek(slot.date),
      startMin: timeToMinutes(slot.time),
      endMin: timeToMinutes(slot.timeEnd),
      position: slot.position || '',

      // replan only. autofill leaves these off so every slot is free.
      pinned: slot.pinned === true,
      originalEmployeeId: slot.employeeId ? String(slot.employeeId) : null,
      notified: slot.notified === true
    };
  });

  return {
    payload: { slots: payloadSlots, employees: payloadEmployees },
    empById,
    slotById
  };
}

async function solve(url, payload) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 15000);
  try {
    const headers = { 'Content-Type': 'application/json' };

    // the optimizer checks this if it has a token configured. see TokenFilter
    // on the java side - /solve is otherwise open to anything on the network.
    if (process.env.OPTIMIZER_TOKEN) {
      headers['X-Optimizer-Token'] = process.env.OPTIMIZER_TOKEN;
    }

    const res = await fetch(`${url.replace(/\/$/, '')}/solve`, {
      method: 'POST',
      headers,
      body: JSON.stringify(payload),
      signal: controller.signal
    });
    if (!res.ok) {
      throw new Error(`optimizer returned ${res.status}`);
    }
    return res.json();
  } finally {
    clearTimeout(timer);
  }
}

// map the solver's slotId -> employeeId answer back into generateDraft's shape,
// so the route and front end don't care which engine ran.
function mapResult(result, slotById, empById) {
  const assignments = [];
  for (const a of result.assignments || []) {
    const slot = slotById.get(a.slotId);
    const emp = empById.get(a.employeeId);
    if (!slot || !emp) continue;
    assignments.push({
      date: slot.date,
      time: slot.time,
      timeEnd: slot.timeEnd,
      position: slot.position || undefined,
      employee: emp.name,
      email: emp.email,
      company: emp.company,
      reasons: ['optimized schedule']
    });
  }

  const unfilled = [];
  for (const slotId of result.unassignedSlotIds || []) {
    const slot = slotById.get(slotId);
    if (!slot) continue;
    unfilled.push({
      date: slot.date,
      time: slot.time,
      timeEnd: slot.timeEnd,
      position: slot.position || undefined,
      reason: 'No one could take this slot without breaking availability, leave or a booking.'
    });
  }

  return {
    summary: {
      slots: assignments.length + unfilled.length,
      filled: assignments.length,
      unfilled: unfilled.length
    },
    assignments,
    unfilled
  };
}

// route entry point. use the optimizer when configured, else fall back to greedy.
async function draftSchedule(userId, slots, options = {}) {
  const url = process.env.OPTIMIZER_URL;
  if (url) {
    try {
      const { payload, empById, slotById } = await buildPayload(userId, slots, options);
      const result = await solve(url, payload);
      return mapResult(result, slotById, empById);
    } catch (err) {
      console.warn('[autofill] optimizer unavailable, using greedy fallback:', err.message);
    }
  }
  return generateDraft(userId, slots, options);
}

module.exports = { draftSchedule, buildPayload, mapResult };
