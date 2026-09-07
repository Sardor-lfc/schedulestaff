const EmployeeAvailabilityModel = require('../models/employeeAvailability');
const { invalidateAvailability } = require('../services/scheduleCache');
const { createUserScopedRecord } = require('../middleware/userScoping');

async function getAvailability(req, res) {
  try {
    const { employeeId, dayOfWeek } = req.query;

    let filter = { userId: req.user.id };
    if (employeeId) filter.employeeId = employeeId;
    if (dayOfWeek !== undefined) filter.dayOfWeek = parseInt(dayOfWeek);

    const availability = await EmployeeAvailabilityModel.find(filter).sort({
      employeeName: 1,
      dayOfWeek: 1
    });

    res.json(availability);
  } catch (error) {
    console.error('Get employee availability error:', error);
    res.status(500).json({ error: 'Failed to fetch employee availability' });
  }
}

async function createAvailability(req, res) {
  try {
    const {
      employeeId, employeeName, dayOfWeek, startTime, endTime,
      isAvailable, notes, isRecurring
    } = req.body;

    if (!employeeId || !employeeName || dayOfWeek === undefined || !startTime || !endTime) {
      return res.status(400).json({
        error: 'Missing required fields: employeeId, employeeName, dayOfWeek, startTime, endTime'
      });
    }

    const availabilityData = {
      employeeId,
      employeeName,
      dayOfWeek,
      startTime,
      endTime,
      isAvailable: isAvailable !== undefined ? isAvailable : true,
      notes: notes || '',
      isRecurring: isRecurring !== undefined ? isRecurring : true,
      userId: req.user.id
    };

    const availability = await createUserScopedRecord(
      EmployeeAvailabilityModel,
      req.user.id,
      availabilityData
    );

    await invalidateAvailability(req.user.id);
    res.status(201).json(availability);
  } catch (error) {
    console.error('Create employee availability error:', error);
    if (error.code === 11000) {
      res.status(400).json({
        error: 'Availability already exists for this employee on this day'
      });
    } else {
      res.status(500).json({ error: 'Failed to create employee availability' });
    }
  }
}

async function updateAvailability(req, res) {
  try {
    const { availabilityId } = req.params;
    const updateData = req.body;
    delete updateData.userId;

    const availability = await EmployeeAvailabilityModel.findOneAndUpdate(
      { _id: availabilityId, userId: req.user.id },
      updateData,
      { new: true }
    );

    if (!availability) {
      return res.status(404).json({ error: 'Availability record not found' });
    }

    await invalidateAvailability(req.user.id);
    res.json(availability);
  } catch (error) {
    console.error('Update employee availability error:', error);
    res.status(500).json({ error: 'Failed to update employee availability' });
  }
}

async function deleteAvailability(req, res) {
  try {
    const { availabilityId } = req.params;

    const availability = await EmployeeAvailabilityModel.findOneAndDelete({
      _id: availabilityId,
      userId: req.user.id
    });

    if (!availability) {
      return res.status(404).json({ error: 'Availability record not found' });
    }

    await invalidateAvailability(req.user.id);
    res.json({ message: 'Employee availability deleted successfully' });
  } catch (error) {
    console.error('Delete employee availability error:', error);
    res.status(500).json({ error: 'Failed to delete employee availability' });
  }
}

// Replaces a single employee's whole weekly schedule in one call.
async function bulkUpdateAvailability(req, res) {
  try {
    const { employeeId } = req.params;
    const { availabilitySchedule } = req.body;

    if (!Array.isArray(availabilitySchedule)) {
      return res.status(400).json({ error: 'availabilitySchedule must be an array' });
    }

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
  } catch (error) {
    console.error('Bulk update employee availability error:', error);
    res.status(500).json({ error: 'Failed to update employee availability' });
  }
}

module.exports = {
  getAvailability,
  createAvailability,
  updateAvailability,
  deleteAvailability,
  bulkUpdateAvailability
};
