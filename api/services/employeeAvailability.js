const EmployeeAvailabilityModel = require('../models/employeeAvailability');
const { invalidateAvailability } = require('./scheduleCache');
const { timeToMinutes } = require('../utils/timeUtils');
const { HttpError } = require('../utils/httpError');

const TIME_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/;

function readAvailabilityDays(value) {
  if (!Array.isArray(value) || value.length > 7) {
    throw new HttpError(400, 'days must be an array with at most one row per weekday');
  }

  const seen = new Set();

  return value.map((row) => {
    const dayOfWeek = Number(row && row.dayOfWeek);

    if (!Number.isInteger(dayOfWeek) || dayOfWeek < 0 || dayOfWeek > 6) {
      throw new HttpError(400, 'dayOfWeek must be a whole number between 0 and 6');
    }
    if (seen.has(dayOfWeek)) {
      throw new HttpError(400, 'Each day can only appear once');
    }
    seen.add(dayOfWeek);

    const startTime = String(row.startTime || '');
    const endTime = String(row.endTime || '');
    const isAvailable = row.isAvailable !== false;

    if (!TIME_PATTERN.test(startTime) || !TIME_PATTERN.test(endTime)) {
      throw new HttpError(400, 'startTime and endTime must both be times in HH:MM form');
    }
    if (isAvailable && timeToMinutes(endTime) <= timeToMinutes(startTime)) {
      throw new HttpError(400, 'On a day you can work, the end time has to come after the start time');
    }

    return { dayOfWeek, startTime, endTime, isAvailable };
  });
}

function getMyAvailability(ownerId, employee) {
  return EmployeeAvailabilityModel.find({
    userId: ownerId,
    employeeId: String(employee._id)
  }).sort({ dayOfWeek: 1 }).select('dayOfWeek startTime endTime isAvailable').lean();
}

async function saveMyAvailability(ownerId, employee, rawDays) {
  const days = readAvailabilityDays(rawDays);
  const employeeId = String(employee._id);

  if (days.length > 0) {
    await EmployeeAvailabilityModel.bulkWrite(days.map((day) => ({
      updateOne: {
        filter: { userId: ownerId, employeeId, dayOfWeek: day.dayOfWeek },
        update: {
          $set: { ...day, employeeId, employeeName: employee.name, userId: ownerId }
        },
        upsert: true
      }
    })));
  }

  await EmployeeAvailabilityModel.deleteMany({
    userId: ownerId,
    employeeId,
    dayOfWeek: { $nin: days.map((day) => day.dayOfWeek) }
  });

  await invalidateAvailability(ownerId);

  return getMyAvailability(ownerId, employee);
}

module.exports = { getMyAvailability, saveMyAvailability };
