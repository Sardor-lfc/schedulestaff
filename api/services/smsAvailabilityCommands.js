const { sendTwimlResponse } = require('../utils/twiml');
const { logSmsBooking } = require('./smsBookingLog');
const { createRequests } = require('./availabilityRequests');

// employee texted in when they're free. this used to create the shift outright.
// now it raises a request and a manager decides. the dispatcher in
// smsCommands.js routes both AVAIL and the old SHIFT keyword here.
//
// keep this thin. the real work is in services/availabilityRequests.js so that
// swapping Twilio for AWS later only rewrites the reply mechanism, not the logic.

async function handleAvailability(res, phoneNumber, messageBody, employee, parsed) {
  if (parsed.error) {
    await logSmsBooking({
      phoneNumber,
      messageBody,
      parsedCommand: 'AVAIL',
      employeeId: employee._id,
      employeeName: employee.name,
      userId: employee.userId,
      status: 'parse_error',
      errorDetails: parsed.error,
      responseMessage: parsed.error
    });

    return sendTwimlResponse(res, parsed.error);
  }

  const { accepted, duplicates } = await createRequests({
    employee,
    slots: parsed.slots,
    source: 'sms',
    sourcePhone: phoneNumber,
    rawMessage: messageBody
  });

  const reply = buildReply(employee, parsed, accepted, duplicates);
  const first = accepted[0];

  // one log line per message, not per day, or a 5-day text floods the admin log.
  // the individual days live on the AvailabilityRequest records.
  await logSmsBooking({
    phoneNumber,
    messageBody,
    parsedCommand: 'AVAIL',
    parsedDate: first && first.date,
    parsedTimeStart: first && first.startTime,
    parsedTimeEnd: first && first.endTime,
    employeeId: employee._id,
    employeeName: employee.name,
    userId: employee.userId,
    status: accepted.length > 0 ? 'success' : 'failed',
    responseMessage: reply
  });

  return sendTwimlResponse(res, reply);
}

function buildReply(employee, parsed, accepted, duplicates) {
  const parts = [];

  if (accepted.length > 0) {
    const days = accepted.map(r => `${r.date} ${r.startTime}-${r.endTime}`).join('\n');
    parts.push(`Thanks ${employee.name}! Sent to your manager:\n${days}`);
    parts.push("You'll get a text as soon as they approve it. Nothing is booked until then.");
  }

  // already in the queue and undecided. not an error, just tell them.
  if (duplicates.length > 0) {
    const days = duplicates.map(d => d.date).join(', ');
    parts.push(`Already waiting on your manager: ${days}`);
  }

  // dates in the message we couldn't read. we still took the ones we could.
  if (parsed.ignoredDates && parsed.ignoredDates.length > 0) {
    parts.push(`Couldn't read: ${parsed.ignoredDates.join(', ')}`);
  }

  if (parts.length === 0) {
    return "We couldn't add any of those days. Text HELP for the format.";
  }

  return parts.join('\n\n');
}

module.exports = { handleAvailability };
