const mongoose = require('mongoose');
const ShiftModel = require('../models/shift');
const { shiftSpan } = require('../utils/timeUtils');
const { addDays } = require('../utils/dateRange');
const { escapeRegex } = require('../utils/escapeRegex');
const { createUserScopedRecord } = require('../middleware/userScoping');
const { assigneeFilter } = require('./shiftAssignee');
const { PUBLISHED_ONLY } = require('./schedulePublishing');


async function checkShiftConflicts(userId, newShift, excludeShiftId = null) {
  const name = escapeRegex(String(newShift.title || '').trim());

  // match on the id when we have one, the name covers rows from before ids
  const samePerson = newShift.employeeId
    ? { $or: [{ employeeId: newShift.employeeId }, { employeeId: null, title: new RegExp(`^${name}$`, 'i') }] }
    : { title: new RegExp(`^${name}$`, 'i') };

  const filter = {
    userId,
    ...samePerson,
    date: { $in: [addDays(newShift.date, -1), newShift.date, addDays(newShift.date, 1)] }
  };

  if (excludeShiftId) {
    filter._id = { $ne: excludeShiftId };
  }

  const existing = await ShiftModel.find(filter);
  const wanted = shiftSpan(newShift);

  return existing.filter((shift) => {
    const other = shiftSpan(shift);
    return wanted.start < other.end && wanted.end > other.start;
  });
}


function nextDate(dateString, pattern) {
  if (pattern === 'daily') return addDays(dateString, 1);
  if (pattern === 'weekly') return addDays(dateString, 7);
  if (pattern !== 'monthly') return null;

  const [year, month, day] = dateString.split('-').map(Number);
  const nextYear = month === 12 ? year + 1 : year;
  const nextMonth = month === 12 ? 1 : month + 1;
  const lastDayOfMonth = new Date(Date.UTC(nextYear, nextMonth, 0)).getUTCDate();

  const pad = (n) => String(n).padStart(2, '0');
  return `${nextYear}-${pad(nextMonth)}-${pad(Math.min(day, lastDayOfMonth))}`;
}

const MAX_SERIES_LENGTH = 366;

async function createRecurringShifts(userId, baseShift) {
  const created = [];
  const skipped = [];

  // ObjectId is unique per call, unlike Date.now() which can collide
  const parentRecurringId = new mongoose.Types.ObjectId().toString();

  let date = baseShift.date;
  let steps = 0;

  while (date && date <= baseShift.recurringEndDate && steps < MAX_SERIES_LENGTH) {
    steps += 1;

    const shiftData = {
      ...baseShift,
      date,
      day: new Date(`${date}T00:00:00Z`).valueOf(),
      parentRecurringId,
      isRecurring: false // the individual instances are not themselves recurring
    };

    const conflicts = await checkShiftConflicts(userId, shiftData);

    if (conflicts.length > 0) {
      skipped.push(date);
    } else {
      try {
        created.push(await createUserScopedRecord(ShiftModel, userId, shiftData));
      } catch (error) {
        console.error(`Failed to create shift for ${date}:`, error);
      }
    }

    date = nextDate(date, baseShift.recurringPattern);
  }

  return { created, skipped };
}

function publishedShiftsFor(ownerId, employee, from, to) {
  return ShiftModel.find({
    userId: ownerId,
    ...assigneeFilter(employee),
    date: { $gte: from, $lte: to },
    ...PUBLISHED_ONLY
  }).sort({ date: 1, time: 1 }).lean();
}

// everyone's published shifts in a range, trimmed to what a coworker needs to
// see. notes and pay never leave the manager's side.
async function teamScheduleFor(ownerId, from, to) {
  const shifts = await ShiftModel.find({
    userId: ownerId,
    date: { $gte: from, $lte: to },
    status: { $ne: 'cancelled' },
    ...PUBLISHED_ONLY
  })
    .select('title date time timeEnd company position locationName isOpen employeeId')
    .sort({ date: 1, time: 1 })
    .lean();

  return shifts.map((shift) => ({
    _id: shift._id,
    employeeId: shift.employeeId,
    name: shift.isOpen ? 'Open shift' : shift.title,
    isOpen: shift.isOpen === true,
    date: shift.date,
    time: shift.time,
    timeEnd: shift.timeEnd,
    company: shift.company,
    position: shift.position || '',
    locationName: shift.locationName || ''
  }));
}

module.exports = { checkShiftConflicts, createRecurringShifts, nextDate, publishedShiftsFor, teamScheduleFor };
