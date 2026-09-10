const ShiftModel = require('../models/shift');
const { sendTwimlResponse } = require('../utils/twiml');
const { logSmsBooking } = require('./smsBookingLog');
const { publishBoardUpdate } = require('./boardEvents');
const { invalidateShifts } = require('./scheduleCache');
const { PUBLISHED_ONLY } = require('./schedulePublishing');

// handlers for an employee's own shifts they already have: view, cancel, confirm.
// the dispatcher in smsCommands.js routes here.
//
// booking used to live here too. it doesn't any more - texting in raises an
// availability request a manager approves, see smsAvailabilityCommands.js.

async function handleStatus(res, phoneNumber, messageBody, employee) {
  const today = new Date().toISOString().split('T')[0];

  const shifts = await ShiftModel.find({
    userId: employee.userId,
    title: employee.name,
    date: { $gte: today },
    status: { $ne: 'cancelled' },
    ...PUBLISHED_ONLY
  })
    .sort({ date: 1, time: 1 })
    .limit(5);

  let replyMsg;

  if (shifts.length === 0) {
    replyMsg = `Hi ${employee.name}, you have no upcoming shifts scheduled.`;
  } else {
    const shiftLines = shifts.map(s => `${s.date} ${s.time}-${s.timeEnd}`).join('\n');
    replyMsg = `Hi ${employee.name}, your upcoming shifts:\n\n${shiftLines}`;
  }

  await logSmsBooking({
    phoneNumber,
    messageBody,
    parsedCommand: 'STATUS',
    employeeId: employee._id,
    employeeName: employee.name,
    userId: employee.userId,
    status: 'info',
    responseMessage: replyMsg
  });

  return sendTwimlResponse(res, replyMsg);
}

async function handleCancel(res, phoneNumber, messageBody, employee, parsed) {
  if (parsed.error) {
    await logSmsBooking({
      phoneNumber,
      messageBody,
      parsedCommand: 'CANCEL',
      employeeId: employee._id,
      employeeName: employee.name,
      userId: employee.userId,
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
    const noShiftMsg = `No active shift found on ${parsed.date}.`;

    await logSmsBooking({
      phoneNumber,
      messageBody,
      parsedCommand: 'CANCEL',
      parsedDate: parsed.date,
      employeeId: employee._id,
      employeeName: employee.name,
      userId: employee.userId,
      status: 'failed',
      responseMessage: noShiftMsg
    });

    return sendTwimlResponse(res, noShiftMsg);
  }

  // keep the record around for the audit trail, just flag it cancelled
  shift.status = 'cancelled';
  shift.notes = (shift.notes ? shift.notes + ' | ' : '') + `Cancelled via SMS from ${phoneNumber}`;
  await shift.save();

  await invalidateShifts(employee.userId);
  publishBoardUpdate(employee.userId);

  const cancelMsg = `Shift cancelled:\n${parsed.date} ${shift.time}-${shift.timeEnd}\n\nText STATUS to see your remaining shifts.`;

  await logSmsBooking({
    phoneNumber,
    messageBody,
    parsedCommand: 'CANCEL',
    parsedDate: parsed.date,
    employeeId: employee._id,
    employeeName: employee.name,
    shiftId: shift._id,
    userId: employee.userId,
    status: 'success',
    responseMessage: cancelMsg
  });

  return sendTwimlResponse(res, cancelMsg);
}

// employee texted YES/NO after a reminder. apply it to the soonest upcoming
// shift we asked about and haven't heard back on.
async function handleConfirmation(res, phoneNumber, messageBody, employee, decision) {
  const today = new Date().toISOString().split('T')[0];
  const command = decision === 'confirmed' ? 'CONFIRM' : 'DECLINE';

  const shift = await ShiftModel.findOne({
    userId: employee.userId,
    title: employee.name,
    date: { $gte: today },
    status: { $ne: 'cancelled' },
    reminderSentAt: { $exists: true },
    confirmation: { $nin: ['confirmed', 'declined'] }
  }).sort({ date: 1, time: 1 });

  if (!shift) {
    const noneMsg = "We don't have a shift waiting on your reply right now. Text STATUS to see your shifts.";

    await logSmsBooking({
      phoneNumber,
      messageBody,
      parsedCommand: command,
      employeeId: employee._id,
      employeeName: employee.name,
      userId: employee.userId,
      status: 'failed',
      responseMessage: noneMsg
    });

    return sendTwimlResponse(res, noneMsg);
  }

  shift.confirmation = decision;
  if (decision === 'declined') {
    shift.notes = (shift.notes ? shift.notes + ' | ' : '') + `Declined via SMS from ${phoneNumber}`;
  }
  await shift.save();

  await invalidateShifts(employee.userId);
  publishBoardUpdate(employee.userId);

  const reply = decision === 'confirmed'
    ? `Thanks! Your shift on ${shift.date} ${shift.time}-${shift.timeEnd} is confirmed.`
    : `Got it. We've marked you as unable to work ${shift.date} ${shift.time}-${shift.timeEnd}. Your manager will be notified.`;

  await logSmsBooking({
    phoneNumber,
    messageBody,
    parsedCommand: command,
    parsedDate: shift.date,
    employeeId: employee._id,
    employeeName: employee.name,
    shiftId: shift._id,
    userId: employee.userId,
    status: 'success',
    responseMessage: reply
  });

  return sendTwimlResponse(res, reply);
}

module.exports = { handleStatus, handleCancel, handleConfirmation };
