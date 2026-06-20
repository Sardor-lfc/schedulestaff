// warns when a shift would put an employee over their weekly hours.
// it's a warning, not a block - the manager can still go ahead.

const EmployeeModel = require('../models/employee');
const ShiftModel = require('../models/shift');
const { timeToMinutes } = require('../utils/timeUtils');
const { buildWeekRangeForDate } = require('../utils/dateRange');

// rough weekly targets per work type. contract hours vary too much to cap.
const WEEKLY_CAPS = {
  'Full-time': 40,
  'Part-time': 20,
  'Intern': 20,
  'Contract': null
};

function shiftHours(shift) {
  const minutes = timeToMinutes(shift.timeEnd) - timeToMinutes(shift.time);
  return minutes > 0 ? minutes / 60 : 0;
}

// returns a warning object when this shift takes the employee over their cap,
// otherwise null. pass excludeShiftId when editing so we don't count the shift
// being changed twice.
async function checkWeeklyHours(userId, shift, excludeShiftId = null) {
  const employee = await EmployeeModel.findOne({ userId, name: shift.title });
  if (!employee) return null;

  const cap = WEEKLY_CAPS[employee.workType];
  if (!cap) return null;

  const { start, end } = buildWeekRangeForDate(shift.date);

  const filter = {
    userId,
    title: shift.title,
    date: { $gte: start, $lte: end },
    status: { $ne: 'cancelled' }
  };
  if (excludeShiftId) filter._id = { $ne: excludeShiftId };

  const weekShifts = await ShiftModel.find(filter);
  const existingHours = weekShifts.reduce((sum, s) => sum + shiftHours(s), 0);
  const projectedHours = Math.round((existingHours + shiftHours(shift)) * 10) / 10;

  if (projectedHours <= cap) return null;

  return {
    employee: employee.name,
    workType: employee.workType,
    cap,
    projectedHours,
    message: `This puts ${employee.name} at ${projectedHours} hours this week, over the ${cap}h target for ${employee.workType}.`
  };
}

module.exports = { checkWeeklyHours, WEEKLY_CAPS };
