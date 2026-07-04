const ShiftModel = require('../models/shift');
const { timeToMinutes } = require('../utils/timeUtils');
const { sendTwimlResponse } = require('../utils/twiml');
const { logSmsBooking } = require('./smsBookingLog');
const { publishBoardUpdate } = require('./boardEvents');

// handlers for an employee's own shifts: book, view, cancel, confirm.
// the dispatcher in smsCommands.js routes here.

async function handleShiftBooking(res, phoneNumber, messageBody, employee, parsed) {
  if (parsed.error) {
    await logSmsBooking({
      phoneNumber,
      messageBody,
      parsedCommand: 'SHIFT',
      employeeId: employee._id,
      employeeName: employee.name,
      userId: employee.userId,
      status: 'parse_error',
      errorDetails: parsed.error,
      responseMessage: parsed.error
    });

    return sendTwimlResponse(res, parsed.error);
  }

  const existingShifts = await ShiftModel.find({
    userId: employee.userId,
    title: employee.name,
    date: parsed.date
  });

  const hasConflict = existingShifts.some(shift => {
    const existStart = timeToMinutes(shift.time);
    const existEnd = timeToMinutes(shift.timeEnd);
    const newStart = timeToMinutes(parsed.timeStart);
    const newEnd = timeToMinutes(parsed.timeEnd);
    return newStart < existEnd && newEnd > existStart;
  });

  if (hasConflict) {
    const conflictMsg = `You already have a shift on ${parsed.date} that overlaps with ${parsed.timeStart}-${parsed.timeEnd}. Cancel the existing one first or pick a different time.`;

    await logSmsBooking({
      phoneNumber,
      messageBody,
      parsedCommand: 'SHIFT',
      parsedDate: parsed.date,
      parsedTimeStart: parsed.timeStart,
      parsedTimeEnd: parsed.timeEnd,
      employeeId: employee._id,
      employeeName: employee.name,
      userId: employee.userId,
      status: 'conflict',
      responseMessage: conflictMsg
    });

    return sendTwimlResponse(res, conflictMsg);
  }

  const shift = await ShiftModel.create({
    title: employee.name,
    time: parsed.timeStart,
    timeEnd: parsed.timeEnd,
    date: parsed.date,
    day: new Date(parsed.date).valueOf(),
    email: employee.email,
    company: employee.company || '',
    userId: employee.userId,
    priority: 'medium',
    notes: `Booked via SMS from ${phoneNumber}`,
    status: 'scheduled'
  });

  publishBoardUpdate(employee.userId);

  const confirmMsg = `Shift booked!\n${employee.name}\n${parsed.date}\n${parsed.timeStart} - ${parsed.timeEnd}\n\nText STATUS to see your upcoming shifts.`;

  await logSmsBooking({
    phoneNumber,
    messageBody,
    parsedCommand: 'SHIFT',
    parsedDate: parsed.date,
    parsedTimeStart: parsed.timeStart,
    parsedTimeEnd: parsed.timeEnd,
    employeeId: employee._id,
    employeeName: employee.name,
    shiftId: shift._id,
    userId: employee.userId,
    status: 'success',
    responseMessage: confirmMsg
  });

  return sendTwimlResponse(res, confirmMsg);
}

async function handleStatus(res, phoneNumber, messageBody, employee) {
  const today = new Date().toISOString().split('T')[0];

  const shifts = await ShiftModel.find({
    userId: employee.userId,
    title: employee.name,
    date: { $gte: today },
    status: { $ne: 'cancelled' }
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
    status: { $ne: 'cancelled' }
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

module.exports = { handleShiftBooking, handleStatus, handleCancel, handleConfirmation };
