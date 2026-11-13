const ShiftModel = require('../models/shift');
const NotificationModel = require('../models/notification');
const { assigneeFilter } = require('./shiftAssignee');
const { describeShift, PUBLISHED_ONLY } = require('./schedulePublishing');
const { invalidateShifts } = require('./scheduleCache');
const { publishBoardUpdate } = require('./boardEvents');
const { orgNow } = require('./orgClock');
const { HttpError } = require('../utils/httpError');

const DECISIONS = ['confirmed', 'declined'];

 
async function respondToShift(ownerId, employee, shiftId, decision) {
  if (!DECISIONS.includes(decision)) throw new HttpError(400, 'decision must be confirmed or declined');

  const shift = await ShiftModel.findOne({
    _id: shiftId,
    userId: ownerId,
    ...assigneeFilter(employee),
    ...PUBLISHED_ONLY
  });
  if (!shift) throw new HttpError(404, 'That shift is not on your schedule');
  if (shift.status === 'cancelled') throw new HttpError(409, 'That shift was cancelled');

  const { date } = await orgNow(ownerId);
  if (shift.date < date) throw new HttpError(409, 'That shift has already happened');

  shift.confirmation = decision;
  await shift.save();
  await invalidateShifts(ownerId);
  publishBoardUpdate(ownerId);

  if (decision === 'declined') {
    await NotificationModel.create({
      userId: ownerId,
      type: 'shift_confirmation',
      title: `${employee.name} can't make a shift`,
      message: `${employee.name} declined ${describeShift(shift)}. Find cover from the shift on the calendar.`,
      relatedType: 'shift',
      relatedId: shift._id
    });
  }

  return shift;
}

module.exports = { respondToShift, DECISIONS };
