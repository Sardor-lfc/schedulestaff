
// thin callers on top of this. that matters for the AWS move later: swapping
// Twilio for AWS End User Messaging rewrites the webhook layer, not this file.

const crypto = require('crypto');
const AvailabilityRequestModel = require('../models/availabilityRequest');
const EmployeeModel = require('../models/employee');
const ShiftModel = require('../models/shift');
const NotificationModel = require('../models/notification');
const SmsBookingModel = require('../models/SmsBooking');
const { timeToMinutes } = require('../utils/timeUtils');
const { sendSms } = require('./twilioClient');
const { publishBoardUpdate } = require('./boardEvents');
const { invalidateShifts, invalidateAvailability } = require('./scheduleCache');

// the routes turn a tagged error straight into that status. untagged ones are
// bugs and become a 500.
function conflict(message) {
  const error = new Error(message);
  error.status = 409;
  return error;
}

function overlaps(aStart, aEnd, bStart, bEnd) {
  return timeToMinutes(aStart) < timeToMinutes(bEnd) &&
         timeToMinutes(aEnd) > timeToMinutes(bStart);
}

// takes the slots parsed out of a message and turns them into pending requests.
// slots look like [{ date, startTime, endTime }].
//


// us when they're free, and the schedule can change before a manager decides.
// the conflict check happens at approval time, which is when it actually matters.
async function createRequests({ employee, slots, source = 'sms', sourcePhone = '', rawMessage = '' }) {
  const batchId = crypto.randomUUID();
  const accepted = [];
  const duplicates = [];

  for (const slot of slots) {
    // already asked about this day and nobody has decided yet. don't stack up
    // duplicates in the manager's queue, just tell them it's already in.
    const pending = await AvailabilityRequestModel.findOne({
      userId: employee.userId,
      employeeId: employee._id,
      date: slot.date,
      status: 'pending'
    });

    if (pending) {
      duplicates.push(slot);
      continue;
    }

    const request = await AvailabilityRequestModel.create({
      employeeId: employee._id,
      employeeName: employee.name,
      employeeEmail: employee.email || '',
      company: employee.company || '',
      userId: employee.userId,
      date: slot.date,
      startTime: slot.startTime,
      endTime: slot.endTime,
      batchId,
      source,
      sourcePhone,
      rawMessage
    });

    accepted.push(request);
  }

  if (accepted.length > 0) {
    await notifyManager(employee, accepted);
  }

  return { batchId, accepted, duplicates };
}

// drop a note in the manager's bell so they know something is waiting.
// one note per message, not one per day, or a 5-day text spams them 5 times.
async function notifyManager(employee, requests) {
  const days = requests.map(r => r.date).join(', ');

  try {
    await NotificationModel.create({
      userId: employee.userId,
      type: 'availability_request',
      title: `New availability from ${employee.name}`,
      message: `${employee.name} is available on ${days}. Open Availability to approve or decline.`,
      relatedType: 'availabilityRequest',
      relatedId: requests[0]._id
    });
  } catch (error) {
    // a failed bell notification should never lose the request itself
    console.error('[availability] failed to notify manager:', error.message);
  }
}

// pending requests for one account, soonest first. past dates are dropped -
// no point asking a manager to approve availability for last tuesday.
async function getPendingRequests(userId) {
  const today = new Date().toISOString().split('T')[0];

  return AvailabilityRequestModel.find({
    userId,
    status: 'pending',
    date: { $gte: today }
  }).sort({ date: 1, startTime: 1 });
}

// manager said yes. this is the only place a Shift gets created from a request.
async function approveRequest(request, reviewer) {
  if (request.status !== 'pending') {
    throw conflict('This request has already been decided.');
  }

  // now the conflict check matters. between the employee texting and the manager
  // clicking approve, someone may have already put them on a shift that overlaps.
  const sameDay = await ShiftModel.find({
    userId: request.userId,
    title: request.employeeName,
    date: request.date,
    status: { $ne: 'cancelled' }
  });

  const clash = sameDay.find(s => overlaps(request.startTime, request.endTime, s.time, s.timeEnd));

  if (clash) {
    throw conflict(
      `${request.employeeName} already has a shift on ${request.date} ` +
      `(${clash.time}-${clash.timeEnd}) that overlaps this one.`
    );
  }

  const shift = await ShiftModel.create({
    title: request.employeeName,
    time: request.startTime,
    timeEnd: request.endTime,
    date: request.date,
    day: new Date(request.date).valueOf(),
    email: request.employeeEmail,
    company: request.company,
    userId: request.userId,
    priority: 'medium',
    notes: `Approved from availability request (${request.source})`,
    status: 'scheduled'
  });

  request.status = 'approved';
  request.reviewedBy = reviewer;
  request.reviewedAt = new Date();
  request.shiftId = shift._id;
  await request.save();

  await invalidateShifts(request.userId);
  await invalidateAvailability(request.userId);
  publishBoardUpdate(request.userId);

  await tellEmployee(request, 'APPROVED', shift._id,
    `Your shift is confirmed!\n` +
    `${request.date}\n` +
    `${request.startTime} - ${request.endTime}\n\n` +
    `Approved by ${reviewer}. Text STATUS to see all your shifts.`
  );

  await NotificationModel.create({
    userId: request.userId,
    type: 'availability_request',
    title: 'Availability approved',
    message: `Your ${request.date} availability (${request.startTime}-${request.endTime}) was approved by ${reviewer}. You're scheduled.`,
    relatedType: 'shift',
    relatedId: shift._id
  });

  return { request, shift };
}

async function rejectRequest(request, reviewer, note = '') {
  if (request.status !== 'pending') {
    throw conflict('This request has already been decided.');
  }

  request.status = 'rejected';
  request.reviewedBy = reviewer;
  request.reviewedAt = new Date();
  request.reviewNote = note;
  await request.save();

  await tellEmployee(request, 'DECLINED', null,
    `Thanks for letting us know. We can't schedule you for ` +
    `${request.date} ${request.startTime}-${request.endTime}.` +
    (note ? `\n\nReason: ${note}` : '') +
    `\n\nText AVAIL with other days if you're free another time.`
  );

  await NotificationModel.create({
    userId: request.userId,
    type: 'availability_request',
    title: 'Availability declined',
    message: `Your ${request.date} availability (${request.startTime}-${request.endTime}) was declined by ${reviewer}.${note ? ` Reason: ${note}` : ''}`,
    relatedType: 'availabilityRequest',
    relatedId: request._id
  });

  return request;
}

// text the employee the outcome.
//
// note this is a plain async sendSms, not a TwiML reply. we're reacting to a
// manager clicking a button, not to an incoming webhook, so there's no HTTP
// response to piggyback on. this is already the shape AWS needs.
async function tellEmployee(request, tag, shiftId, message) {
  // web-sourced requests have no sourcePhone, so fall back to the employee record
  let phone = request.sourcePhone;
  if (!phone) {
    const employee = await EmployeeModel.findById(request.employeeId);
    phone = employee && employee.phone;
  }
  if (!phone) return;

  try {
    await sendSms(phone, message);
  } catch (error) {
    // the decision is already saved. a failed text shouldn't roll that back,
    // the employee still sees it in the app.
    console.error('[availability] failed to text employee:', error.message);
    return;
  }

  try {
    await SmsBookingModel.create({
      phoneNumber: phone,
      messageBody: message,
      direction: 'outbound',
      parsedCommand: tag,
      parsedDate: request.date,
      parsedTimeStart: request.startTime,
      parsedTimeEnd: request.endTime,
      employeeId: request.employeeId,
      employeeName: request.employeeName,
      shiftId,
      userId: request.userId,
      status: 'info',
      responseMessage: message
    });
  } catch (error) {
    console.error('[availability] failed to log outbound sms:', error.message);
  }
}

module.exports = {
  createRequests,
  getPendingRequests,
  approveRequest,
  rejectRequest
};
