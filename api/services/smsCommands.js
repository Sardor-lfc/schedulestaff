const ShiftModel = require('../models/shift');
const { parseSmsMessage } = require('./smsParser');
const { timeToMinutes } = require('../utils/timeUtils');
const { sendTwimlResponse } = require('../utils/twiml');
const { findEmployeeByPhone, logSmsBooking } = require('./smsBookingLog');

// Entry point for an inbound text. Figures out who sent it, parses the
// message, then hands off to the matching command handler.
async function handleIncomingSms(res, { Body, From }) {
  console.log(`[SMS] Incoming from ${From}: ${Body}`);

  const employee = await findEmployeeByPhone(From);

  if (!employee) {
    const msg = 'Your phone number is not registered in the system. Ask your manager to add your phone number to your employee profile.';
    await logSmsBooking({
      phoneNumber: From,
      messageBody: Body,
      status: 'unknown_number',
      responseMessage: msg
    });
    return sendTwimlResponse(res, msg);
  }

  const parsed = parseSmsMessage(Body);

  switch (parsed.command) {
    case 'SHIFT':
      return handleShiftBooking(res, From, Body, employee, parsed);
    case 'STATUS':
      return handleStatus(res, From, Body, employee);
    case 'CANCEL':
      return handleCancel(res, From, Body, employee, parsed);
    case 'CONFIRM':
      return handleConfirmation(res, From, Body, employee, 'confirmed');
    case 'DECLINE':
      return handleConfirmation(res, From, Body, employee, 'declined');
    case 'HELP':
      return handleHelp(res, From, Body, employee);
    default:
      return handleUnknown(res, From, Body, employee, parsed);
  }
}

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
// shift we actually asked them about and havent heard back on yet.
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

async function handleHelp(res, phoneNumber, messageBody, employee) {
  const helpMsg =
    `SMS Shift Booking Commands:\n\n` +
    `SHIFT 2026-03-15 09:00 17:00\n` +
    `  Book a shift on that date\n\n` +
    `SHIFT tomorrow 09:00 17:00\n` +
    `  Use "today" or "tomorrow"\n\n` +
    `SHIFT 03/15 09:00-17:00\n` +
    `  Short date + dash times\n\n` +
    `STATUS\n` +
    `  See your upcoming shifts\n\n` +
    `CANCEL 2026-03-15\n` +
    `  Cancel shift on that date\n\n` +
    `YES / NO\n` +
    `  Confirm or decline a reminded shift\n\n` +
    `HELP\n` +
    `  Show this message`;

  await logSmsBooking({
    phoneNumber,
    messageBody,
    parsedCommand: 'HELP',
    employeeId: employee?._id,
    employeeName: employee?.name,
    userId: employee?.userId,
    status: 'info',
    responseMessage: helpMsg
  });

  return sendTwimlResponse(res, helpMsg);
}

async function handleUnknown(res, phoneNumber, messageBody, employee, parsed) {
  const errorMsg = parsed.error || 'Text HELP for a list of commands.';

  await logSmsBooking({
    phoneNumber,
    messageBody,
    parsedCommand: 'UNKNOWN',
    employeeId: employee?._id,
    employeeName: employee?.name,
    userId: employee?.userId,
    status: 'parse_error',
    errorDetails: errorMsg,
    responseMessage: errorMsg
  });

  return sendTwimlResponse(res, errorMsg);
}

module.exports = { handleIncomingSms };
