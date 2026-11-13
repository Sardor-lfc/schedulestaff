// a manager posts a slot with nobody on it and the team claims it. same pool as
// swaps, so the ranking, the claim and the assign step all come from swaps.js.
// difference is nobody gave this shift up, so there's no one to hand it back to.

const ShiftModel = require('../models/shift');
const SwapRequestModel = require('../models/swapRequest');
const { findReplacements } = require('./swaps');
const { dayOfWeek } = require('../utils/dateRange');
const { invalidateShifts } = require('./scheduleCache');
const { snapshotOf } = require('./schedulePublishing');

// the unassigned shift, plus the request that puts it in front of people
async function createOpenShift(userId, { date, time, timeEnd, company, position, notes, locationId, locationName }) {
  // the calendar renders title, so give it something readable instead of a blank
  // chip. code always checks isOpen, never the title.
  const draft = {
    userId,
    isOpen: true,
    title: 'Open shift',
    email: '',
    company,
    position: position || '',
    locationId: locationId || null,
    locationName: locationName || '',
    date,
    time,
    timeEnd,
    day: dayOfWeek(date),
    notes: notes || '',
    swapRequested: true // it's in the pool, so the calendar flags it like a swap
  };

  const shift = await ShiftModel.create({
    ...draft,
    publishedAt: new Date(),
    publishedVersion: snapshotOf(draft)
  });

  // no one to exclude, since nobody had this shift
  const candidates = await findReplacements(userId, { date, time, timeEnd, position }, null);

  const request = await SwapRequestModel.create({
    userId,
    kind: 'open',
    shiftId: shift._id,
    requestedByName: '',
    date,
    time,
    timeEnd,
    position: position || '',
    reason: notes || '',
    candidates: candidates.slice(0, 5)
  });

  await invalidateShifts(userId);
  return { shift, request };
}

// hand up, not shift taken. a manager still has to confirm, otherwise one person
// grabs every open shift the second it's posted.
async function claim(request, employee) {
  if (request.status !== 'open') {
    return { error: `This shift is already ${request.status}.` };
  }

  request.status = 'claimed';
  request.claimedById = employee._id;
  request.claimedByName = employee.name;
  await request.save();

  return { request };
}

// the shift goes too. an open shift nobody took is only a hole in the schedule.
async function cancelOpenShift(userId, request) {
  await ShiftModel.deleteOne({ _id: request.shiftId, userId, isOpen: true });
  request.status = 'cancelled';
  await request.save();
  await invalidateShifts(userId);
  return request;
}

module.exports = { createOpenShift, claim, cancelOpenShift };
