const ShiftModel = require('../models/shift');
const SwapRequestModel = require('../models/swapRequest');
const { openSwap } = require('./swaps');
const { startOffers } = require('./shiftOffers');
const { timeToMinutes } = require('../utils/timeUtils');
const { sendTwimlResponse } = require('../utils/twiml');
const { logSmsBooking } = require('./smsBookingLog');
const { PUBLISHED_ONLY } = require('./schedulePublishing');

// handlers for the swap marketplace: drop a shift, list open ones, claim one.
// the dispatcher in smsCommands.js routes here.

// SWAP <date>. puts their shift up for cover, but keeps it theirs until a
// manager fills it.
async function handleSwap(res, phoneNumber, messageBody, employee, parsed) {
  if (parsed.error) {
    await logSwap(employee, phoneNumber, messageBody, {
      status: 'parse_error',
      errorDetails: parsed.error,
      responseMessage: parsed.error
    });
    return sendTwimlResponse(res, parsed.error);
  }

  const shift = await ShiftModel.findOne({
    userId: employee.userId,
    title: employee.name,
    date: parsed.date,
    status: { $ne: 'cancelled' },
    ...PUBLISHED_ONLY
  });

  if (!shift) {
    const msg = `No active shift found on ${parsed.date} to swap. Text STATUS to see your shifts.`;
    await logSwap(employee, phoneNumber, messageBody, { status: 'failed', parsedDate: parsed.date, responseMessage: msg });
    return sendTwimlResponse(res, msg);
  }

  const existing = await SwapRequestModel.findOne({
    shiftId: shift._id,
    userId: employee.userId,
    status: { $in: ['open', 'claimed'] }
  });

  if (existing) {
    const msg = `Your shift on ${parsed.date} is already up for swap. Hang tight, your manager is on it.`;
    await logSwap(employee, phoneNumber, messageBody, { status: 'info', parsedDate: parsed.date, responseMessage: msg });
    return sendTwimlResponse(res, msg);
  }

  const request = await openSwap(employee.userId, shift, `Requested via SMS from ${phoneNumber}`);
  await startOffers(employee.userId, request);

  const found = request.candidates.length;
  const msg = found > 0
    ? `Your shift on ${shift.date} ${shift.time}-${shift.timeEnd} is up for swap. We found ${found} ${found === 1 ? 'person' : 'people'} who could cover it. Your manager will confirm a replacement.`
    : `Your shift on ${shift.date} ${shift.time}-${shift.timeEnd} is up for swap. Nobody looks free right now, so your manager will sort out cover.`;

  await logSwap(employee, phoneNumber, messageBody, {
    status: 'success',
    parsedDate: parsed.date,
    shiftId: shift._id,
    responseMessage: msg
  });
  return sendTwimlResponse(res, msg);
}

// OPEN - list swaps this employee could pick up
async function handleOpenSwaps(res, phoneNumber, messageBody, employee) {
  const today = new Date().toISOString().split('T')[0];

  const open = await SwapRequestModel.find({
    userId: employee.userId,
    status: 'open',
    date: { $gte: today }
  }).sort({ date: 1, time: 1 }).limit(5);

  // don't offer someone their own dropped shift
  const pickable = open.filter(r => r.requestedByName !== employee.name);

  let msg;
  if (pickable.length === 0) {
    msg = 'No open shifts to pick up right now. Text STATUS to see your own shifts.';
  } else {
    const lines = pickable.map(r => `${r.date} ${r.time}-${r.timeEnd} (was ${r.requestedByName})`).join('\n');
    msg = `Shifts up for grabs:\n\n${lines}\n\nText TAKE <date> to claim one.`;
  }

  await logSwap(employee, phoneNumber, messageBody, { status: 'info', responseMessage: msg });
  return sendTwimlResponse(res, msg);
}

// TAKE <date>. marks an open swap claimed; the manager confirms to move the shift.
async function handleTakeSwap(res, phoneNumber, messageBody, employee, parsed) {
  if (parsed.error) {
    await logSwap(employee, phoneNumber, messageBody, {
      status: 'parse_error',
      errorDetails: parsed.error,
      responseMessage: parsed.error
    });
    return sendTwimlResponse(res, parsed.error);
  }

  const request = await SwapRequestModel.findOne({
    userId: employee.userId,
    status: 'open',
    date: parsed.date,
    requestedByName: { $ne: employee.name }
  }).sort({ time: 1 });

  if (!request) {
    const msg = `No open shift to take on ${parsed.date}. Text OPEN to see what's available.`;
    await logSwap(employee, phoneNumber, messageBody, { status: 'failed', parsedDate: parsed.date, responseMessage: msg });
    return sendTwimlResponse(res, msg);
  }

  // don't let someone claim a shift that overlaps one they already have
  const sameDay = await ShiftModel.find({
    userId: employee.userId,
    title: employee.name,
    date: parsed.date,
    status: { $ne: 'cancelled' }
  });

  const reqStart = timeToMinutes(request.time);
  const reqEnd = timeToMinutes(request.timeEnd);
  const clash = sameDay.some(s => reqStart < timeToMinutes(s.timeEnd) && reqEnd > timeToMinutes(s.time));

  if (clash) {
    const msg = `You already have a shift on ${parsed.date} that overlaps ${request.time}-${request.timeEnd}, so you can't take this one.`;
    await logSwap(employee, phoneNumber, messageBody, { status: 'conflict', parsedDate: parsed.date, responseMessage: msg });
    return sendTwimlResponse(res, msg);
  }

  request.status = 'claimed';
  request.claimedById = employee._id;
  request.claimedByName = employee.name;
  await request.save();

  const msg = `Thanks! You're down to cover ${request.date} ${request.time}-${request.timeEnd}, pending your manager's confirmation.`;
  await logSwap(employee, phoneNumber, messageBody, {
    status: 'success',
    parsedDate: parsed.date,
    shiftId: request.shiftId,
    responseMessage: msg
  });
  return sendTwimlResponse(res, msg);
}

// shared logging for the swap handlers. caller passes the bits that change.
function logSwap(employee, phoneNumber, messageBody, fields) {
  return logSmsBooking({
    phoneNumber,
    messageBody,
    parsedCommand: 'SWAP',
    employeeId: employee?._id,
    employeeName: employee?.name,
    userId: employee?.userId,
    ...fields
  });
}

module.exports = { handleSwap, handleOpenSwaps, handleTakeSwap };
