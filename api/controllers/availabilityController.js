const EmployeeAvailabilityModel = require('../models/employeeAvailability');
const { invalidateAvailability } = require('../services/scheduleCache');
const { createUserScopedRecord } = require('../middleware/userScoping');
const { HttpError } = require('../utils/httpError');

async function getAvailability(req, res) {
  const { employeeId, dayOfWeek } = req.query;

  let filter = { userId: req.user.id };
  if (employeeId) filter.employeeId = employeeId;
  if (dayOfWeek !== undefined) filter.dayOfWeek = parseInt(dayOfWeek);

  const availability = await EmployeeAvailabilityModel.find(filter).sort({
    employeeName: 1,
    dayOfWeek: 1
  });

  res.json(availability);
}

async function createAvailability(req, res) {
  const availability = await createUserScopedRecord(
    EmployeeAvailabilityModel,
    req.user.id,
    { ...req.body, userId: req.user.id }
  );

  await invalidateAvailability(req.user.id);
  res.status(201).json(availability);
}

async function updateAvailability(req, res) {
  const { availabilityId } = req.params;

  const availability = await EmployeeAvailabilityModel.findOneAndUpdate(
    { _id: availabilityId, userId: req.user.id },
    req.body,
    { new: true }
  );

  if (!availability) {
    throw new HttpError(404, 'Availability record not found');
  }

  await invalidateAvailability(req.user.id);
  res.json(availability);
}

async function deleteAvailability(req, res) {
  const { availabilityId } = req.params;

  const availability = await EmployeeAvailabilityModel.findOneAndDelete({
    _id: availabilityId,
    userId: req.user.id
  });

  if (!availability) {
    throw new HttpError(404, 'Availability record not found');
  }

  await invalidateAvailability(req.user.id);
  res.json({ message: 'Employee availability deleted successfully' });
}

// Replaces a single employee's whole weekly schedule in one call.
async function bulkUpdateAvailability(req, res) {
  const { employeeId } = req.params;
  const { availabilitySchedule } = req.body;

  // upsert each day-of-week record so we never delete-then-insert. that
  // race used to throw duplicate-key errors when two requests hit at once
  const ops = availabilitySchedule.map((schedule) => ({
    updateOne: {
      filter: {
        userId: req.user.id,
        employeeId,
        dayOfWeek: schedule.dayOfWeek
      },
      update: { $set: { ...schedule, employeeId, userId: req.user.id } },
      upsert: true
    }
  }));

  if (ops.length > 0) {
    await EmployeeAvailabilityModel.bulkWrite(ops);
  }

  // drop any records for days that arent in the new schedule
  const validDays = availabilitySchedule.map((s) => s.dayOfWeek);
  await EmployeeAvailabilityModel.deleteMany({
    userId: req.user.id,
    employeeId,
    dayOfWeek: { $nin: validDays }
  });

  const updated = await EmployeeAvailabilityModel.find({
    userId: req.user.id,
    employeeId
  }).sort({ dayOfWeek: 1 });

  await invalidateAvailability(req.user.id);
  res.json(updated);
}

module.exports = {
  getAvailability,
  createAvailability,
  updateAvailability,
  deleteAvailability,
  bulkUpdateAvailability
};
