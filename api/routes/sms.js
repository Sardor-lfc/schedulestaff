const express = require('express');
const EmployeeModel = require('../models/employee');
const ShiftModel = require('../models/shift');
const SmsBookingModel = require('../models/SmsBooking');
const { parseSmsMessage } = require('../services/smsParser');
const { isTwilioConfigured } = require('../services/twilioClient');
const { authenticateToken } = require('../middleware/auth');
const { timeToMinutes } = require('../utils/timeUtils');

const router = express.Router();

// ============================================================
// PUBLIC ENDPOINT - Twilio hits this when an SMS comes in
// no auth needed here because Twilio is the one calling it
// ============================================================
router.post('/webhook', async (req, res) => {
  const { Body, From } = req.body; // Twilio sends these fields

  if (!Body || !From) {
    return res.status(400).send('<Response><Message>Bad request</Message></Response>');
  }

  console.log(`[SMS] Incoming from ${From}: ${Body}`);

  try {
    // step 1: find the employee by phone number
    const employee = await findEmployeeByPhone(From);

    if (!employee) {
      // we dont know this number - log it and reply
      await logSmsBooking({
        phoneNumber: From,
        messageBody: Body,
        status: 'unknown_number',
        responseMessage: 'Your phone number is not registered in the system. Ask your manager to add your phone number to your employee profile.'
      });

      return sendTwimlResponse(res,
        'Your phone number is not registered in the system. Ask your manager to add your phone number to your employee profile.'
      );
    }

    // step 2: parse the message
    const parsed = parseSmsMessage(Body);

    // step 3: handle the command
    switch (parsed.command) {
      case 'SHIFT':
        await handleShiftBooking(res, From, Body, employee, parsed);
        break;

      case 'STATUS':
        await handleStatus(res, From, Body, employee);
        break;

      case 'CANCEL':
        await handleCancel(res, From, Body, employee, parsed);
        break;

      case 'HELP':
        await handleHelp(res, From, Body, employee);
        break;

      default:
        await handleUnknown(res, From, Body, employee, parsed);
        break;
    }
  } catch (error) {
    console.error('[SMS] Error processing message:', error);
    return sendTwimlResponse(res,
      'Something went wrong processing your message. Please try again or contact your manager.'
    );
  }
});

// ============================================================
// PROTECTED ENDPOINTS - for the admin dashboard
// ============================================================

// get SMS booking logs for the logged-in user
router.get('/logs', authenticateToken, async (req, res) => {
  try {
    const { page = 1, limit = 50 } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);

    const [logs, total] = await Promise.all([
      SmsBookingModel.find({ userId: req.user.id })
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(parseInt(limit)),
      SmsBookingModel.countDocuments({ userId: req.user.id })
    ]);

    res.json({ logs, total, page: parseInt(page), totalPages: Math.ceil(total / parseInt(limit)) });
  } catch (error) {
    console.error('Get SMS logs error:', error);
    res.status(500).json({ error: 'Failed to fetch SMS logs' });
  }
});

// get SMS stats (how many bookings, success rate, etc)
router.get('/stats', authenticateToken, async (req, res) => {
  try {
    const userId = req.user.id;

    // unknown_number messages have no userId since the sender wasnt matched
    // to any employee. counting them per-user would cross tenants, so we
    // just return 0. surface this elsewhere if you need a system-wide count
    const [total, successful, failed] = await Promise.all([
      SmsBookingModel.countDocuments({ userId }),
      SmsBookingModel.countDocuments({ userId, status: 'success' }),
      SmsBookingModel.countDocuments({ userId, status: { $in: ['failed', 'parse_error'] } }),
    ]);
    const unknownNumber = 0;

    res.json({ total, successful, failed, unknownNumber });
  } catch (error) {
    console.error('Get SMS stats error:', error);
    res.status(500).json({ error: 'Failed to fetch SMS stats' });
  }
});

// check if twilio is set up
router.get('/config-status', authenticateToken, async (req, res) => {
  res.json({ configured: isTwilioConfigured() });
});

// ============================================================
// HANDLER FUNCTIONS - each one handles a specific command
// ============================================================

async function handleShiftBooking(res, phoneNumber, messageBody, employee, parsed) {
  // if parsing failed, tell them what went wrong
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

  // check for conflicts before booking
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

  // all good - create the shift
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

  // get next 5 upcoming shifts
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

  // find the shift on that date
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

  // mark it as cancelled (dont delete - keep the record)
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

// ============================================================
// HELPER FUNCTIONS
// ============================================================

// find an employee by their phone number
// we normalize the number to handle different formats (+1234567890 vs 1234567890 etc)
async function findEmployeeByPhone(phoneNumber) {
  // strip everything thats not a digit
  const digitsOnly = phoneNumber.replace(/\D/g, '');

  // try a few variations to match what might be in the database
  const variations = [
    phoneNumber,                    // exact match: +15551234567
    digitsOnly,                     // just digits: 15551234567
    digitsOnly.slice(-10),          // last 10 digits: 5551234567
    '+' + digitsOnly,              // with plus: +15551234567
    '+1' + digitsOnly.slice(-10),  // US format: +15551234567
  ];

  // search for any of these variations
  const employee = await EmployeeModel.findOne({
    phone: { $in: variations },
    employmentStatus: { $in: ['Active', null, undefined] } // only active employees
  });

  return employee;
}

function sendTwimlResponse(res, message) {
  res.type('text/xml');
  res.send(`<?xml version="1.0" encoding="UTF-8"?><Response><Message>${escapeXml(message)}</Message></Response>`);
}

// escape special chars for XML
function escapeXml(str) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

// save a record of what happened
async function logSmsBooking(data) {
  try {
    await SmsBookingModel.create({
      ...data,
      direction: 'inbound'
    });
  } catch (error) {
    // dont let logging failures break the SMS flow
    console.error('[SMS] Failed to log booking:', error.message);
  }
}

module.exports = router;
