const { parseSmsMessage } = require('./smsParser');
const { interpretMessage } = require('./smsNlp');
const { sendTwimlResponse } = require('../utils/twiml');
const { findEmployeeByPhone, logSmsBooking } = require('./smsBookingLog');
const {
  handleStatus,
  handleCancel,
  handleConfirmation
} = require('./smsShiftCommands');
const { handleAvailability } = require('./smsAvailabilityCommands');
const {
  handleSwap,
  handleOpenSwaps,
  handleTakeSwap
} = require('./smsSwapCommands');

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

  let parsed = parseSmsMessage(Body);

  // if the fixed parser couldn't read it, try the llm for casual phrasing.
  // null means it's stuck too, so we keep the UNKNOWN reply.
  if (parsed.command === 'UNKNOWN') {
    const interpreted = await interpretMessage(Body);
    if (interpreted) parsed = interpreted;
  }

  switch (parsed.command) {
    // texting in no longer books a shift. it raises an availability request
    // that a manager has to approve. SHIFT/BOOK are parsed into AVAIL too, so
    // there's only one door in.
    case 'AVAIL':
      return handleAvailability(res, From, Body, employee, parsed);
    case 'STATUS':
      return handleStatus(res, From, Body, employee);
    case 'CANCEL':
      return handleCancel(res, From, Body, employee, parsed);
    case 'SWAP':
      return handleSwap(res, From, Body, employee, parsed);
    case 'OPEN':
      return handleOpenSwaps(res, From, Body, employee);
    case 'TAKE':
      return handleTakeSwap(res, From, Body, employee, parsed);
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

async function handleHelp(res, phoneNumber, messageBody, employee) {
  const helpMsg =
    `SMS Commands:\n\n` +
    `AVAIL 2026-03-15 09:00 17:00\n` +
    `  Tell your manager you're free that day\n\n` +
    `AVAIL mon,tue,wed 09:00 17:00\n` +
    `  Several days, same hours\n\n` +
    `AVAIL tomorrow 09:00-17:00\n` +
    `  "today"/"tomorrow" and dash times work\n\n` +
    `Your manager approves it and you get a text back.\n` +
    `Nothing is booked until they do.\n\n` +
    `STATUS\n` +
    `  See your upcoming shifts\n\n` +
    `CANCEL 2026-03-15\n` +
    `  Cancel shift on that date\n\n` +
    `SWAP 2026-03-15\n` +
    `  Put that shift up for someone to cover\n\n` +
    `OPEN / TAKE 2026-03-15\n` +
    `  See open shifts / claim one\n\n` +
    `YES / NO\n` +
    `  Confirm or decline a reminded shift\n\n` +
    `You can also just text in plain English, like "can I work friday morning".\n\n` +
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
