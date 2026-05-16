const express = require('express');
const mongoose = require('mongoose');
const ShiftModel = require('../models/shift');
const { authenticateToken } = require('../middleware/auth');
const { timeToMinutes } = require('../utils/timeUtils');
const {
  attachUserId,
  checkOwnership,
  getUserScopedData,
  createUserScopedRecord,
  updateUserScopedRecord,
  deleteUserScopedRecord
} = require('../middleware/userScoping');

const router = express.Router();

// Apply authentication to all routes
router.use(authenticateToken);

// Get all shifts for the authenticated user
router.get('/', async (req, res) => {
  try {
    const { date, employee, company, month, year } = req.query;

    let filter = { userId: req.user.id };

    // Apply optional filters
    if (date) filter.date = date;
    if (employee) filter.title = { $regex: new RegExp(employee, 'i') };
    if (company) filter.company = { $regex: new RegExp(company, 'i') };

    // filter by month/year if provided. roll over to january of the next year
    // when month is december, otherwise we end up with a bogus month 13
    if (month && year) {
      const m = parseInt(month, 10);
      const y = parseInt(year, 10);
      const startDate = `${y}-${String(m).padStart(2, '0')}-01`;
      const nextYear = m === 12 ? y + 1 : y;
      const nextMonth = m === 12 ? 1 : m + 1;
      const endDate = `${nextYear}-${String(nextMonth).padStart(2, '0')}-01`;
      filter.date = { $gte: startDate, $lt: endDate };
    }

    const shifts = await ShiftModel.find(filter).sort({ date: 1, time: 1 });
    res.json(shifts);
  } catch (error) {
    console.error('Get shifts error:', error);
    res.status(500).json({ error: 'Failed to fetch shifts' });
  }
});

// Create a new shift
router.post('/', attachUserId, async (req, res) => {
  try {
    const {
      title, time, timeEnd, date, email, company,
      isRecurring, recurringPattern, recurringEndDate,
      templateId, priority, notes
    } = req.body;

    // Validate required fields
    if (!title || !time || !timeEnd || !date || !email || !company) {
      return res.status(400).json({
        error: 'Missing required fields: title, time, timeEnd, date, email, company'
      });
    }

    const shiftData = {
      title,
      time,
      timeEnd,
      date,
      day: new Date(date).valueOf(),
      email,
      company,
      isRecurring: isRecurring || false,
      recurringPattern,
      recurringEndDate,
      templateId,
      priority: priority || 'medium',
      notes: notes || '',
      userId: req.user.id
    };

    // Check for conflicts if not recurring
    if (!isRecurring) {
      const conflicts = await checkShiftConflicts(req.user.id, shiftData);
      if (conflicts.length > 0) {
        return res.status(409).json({
          error: 'Scheduling conflict detected',
          conflicts: conflicts
        });
      }
    }

    // Handle recurring shifts
    if (isRecurring && recurringPattern && recurringEndDate) {
      const recurringShifts = await createRecurringShifts(req.user.id, shiftData);
      res.status(201).json({
        message: `Created ${recurringShifts.length} recurring shifts`,
        shifts: recurringShifts
      });
    } else {
      const shift = await createUserScopedRecord(ShiftModel, req.user.id, shiftData);
      res.status(201).json(shift);
    }
  } catch (error) {
    console.error('Create shift error:', error);
    res.status(500).json({ error: 'Failed to create shift' });
  }
});

// Update a shift
router.put('/:shiftId', checkOwnership('shift', 'shiftId'), async (req, res) => {
  try {
    const { shiftId } = req.params;
    const updateData = req.body;

    // Remove userId from update data to prevent tampering
    delete updateData.userId;

    // Check for conflicts if time/date is being changed
    if (updateData.time || updateData.timeEnd || updateData.date) {
      const updatedShiftData = { ...req.resource.toObject(), ...updateData };
      const conflicts = await checkShiftConflicts(req.user.id, updatedShiftData, shiftId);
      if (conflicts.length > 0) {
        return res.status(409).json({
          error: 'Scheduling conflict detected',
          conflicts: conflicts
        });
      }
    }

    // Update day value if date is changed
    if (updateData.date) {
      updateData.day = new Date(updateData.date).valueOf();
    }

    const updatedShift = await updateUserScopedRecord(
      ShiftModel,
      req.user.id,
      shiftId,
      updateData
    );

    res.json(updatedShift);
  } catch (error) {
    console.error('Update shift error:', error);
    res.status(500).json({ error: 'Failed to update shift' });
  }
});

// Delete a shift
router.delete('/:shiftId', checkOwnership('shift', 'shiftId'), async (req, res) => {
  try {
    const { shiftId } = req.params;
    await deleteUserScopedRecord(ShiftModel, req.user.id, shiftId);
    res.json({ message: 'Shift deleted successfully' });
  } catch (error) {
    console.error('Delete shift error:', error);
    res.status(500).json({ error: 'Failed to delete shift' });
  }
});

// Get shift statistics
router.get('/stats', async (req, res) => {
  try {
    const userId = req.user.id;
    const { period = 'month' } = req.query;

    let dateFilter = {};
    const now = new Date();

    switch (period) {
      case 'week': {
        // clone before mutating so later code still has a valid `now`
        const weekStart = new Date(now);
        weekStart.setDate(now.getDate() - now.getDay());
        const weekEnd = new Date(weekStart);
        weekEnd.setDate(weekStart.getDate() + 6);
        dateFilter = {
          date: {
            $gte: weekStart.toISOString().split('T')[0],
            $lte: weekEnd.toISOString().split('T')[0]
          }
        };
        break;
      }
      case 'year':
        dateFilter = {
          date: {
            $gte: `${now.getFullYear()}-01-01`,
            $lt: `${now.getFullYear() + 1}-01-01`
          }
        };
        break;
      default: { // month
        const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
        const monthEnd = new Date(now.getFullYear(), now.getMonth() + 1, 0);
        dateFilter = {
          date: {
            $gte: monthStart.toISOString().split('T')[0],
            $lte: monthEnd.toISOString().split('T')[0]
          }
        };
      }
    }

    const pipeline = [
      { $match: { userId: req.user.id, ...dateFilter } },
      {
        $group: {
          _id: null,
          totalShifts: { $sum: 1 },
          uniqueEmployees: { $addToSet: '$title' },
          uniqueCompanies: { $addToSet: '$company' },
          shifts: { $push: '$$ROOT' }
        }
      },
      {
        $project: {
          totalShifts: 1,
          uniqueEmployeeCount: { $size: '$uniqueEmployees' },
          uniqueCompanyCount: { $size: '$uniqueCompanies' },
          uniqueEmployees: 1,
          uniqueCompanies: 1
        }
      }
    ];

    const result = await ShiftModel.aggregate(pipeline);
    const stats = result[0] || {
      totalShifts: 0,
      uniqueEmployeeCount: 0,
      uniqueCompanyCount: 0,
      uniqueEmployees: [],
      uniqueCompanies: []
    };

    res.json(stats);
  } catch (error) {
    console.error('Get shift stats error:', error);
    res.status(500).json({ error: 'Failed to get shift statistics' });
  }
});

// Get employee hours summary
router.get('/employee-hours', async (req, res) => {
  try {
    const { period = 'month', employee } = req.query;

    let filter = { userId: req.user.id };

    const now = new Date();
    switch (period) {
      case 'week': {
        const weekStart = new Date(now);
        weekStart.setDate(now.getDate() - now.getDay());
        const weekEnd = new Date(weekStart);
        weekEnd.setDate(weekStart.getDate() + 6);
        filter.date = {
          $gte: weekStart.toISOString().split('T')[0],
          $lte: weekEnd.toISOString().split('T')[0]
        };
        break;
      }
      case 'year':
        filter.date = {
          $gte: `${now.getFullYear()}-01-01`,
          $lt: `${now.getFullYear() + 1}-01-01`
        };
        break;
      default: { // month
        const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
        const monthEnd = new Date(now.getFullYear(), now.getMonth() + 1, 0);
        filter.date = {
          $gte: monthStart.toISOString().split('T')[0],
          $lte: monthEnd.toISOString().split('T')[0]
        };
      }
    }

    if (employee) {
      filter.title = { $regex: new RegExp(employee, 'i') };
    }

    const pipeline = [
      { $match: filter },
      {
        $group: {
          _id: '$title',
          totalHours: {
            $sum: {
              $divide: [
                {
                  $subtract: [
                    { $dateFromString: { dateString: { $concat: ['1970-01-01T', '$timeEnd', ':00Z'] } } },
                    { $dateFromString: { dateString: { $concat: ['1970-01-01T', '$time', ':00Z'] } } }
                  ]
                },
                1000 * 60 * 60 // Convert milliseconds to hours
              ]
            }
          },
          shiftCount: { $sum: 1 },
          shifts: { $push: '$$ROOT' }
        }
      },
      { $sort: { totalHours: -1 } }
    ];

    const employeeHours = await ShiftModel.aggregate(pipeline);
    res.json(employeeHours);
  } catch (error) {
    console.error('Get employee hours error:', error);
    res.status(500).json({ error: 'Failed to get employee hours' });
  }
});

// check for shift conflicts. match titles case-insensitively and trimmed so
// "John Smith" and " john smith " are treated as the same employee
async function checkShiftConflicts(userId, newShift, excludeShiftId = null) {
  const normalizedTitle = String(newShift.title || '').trim();
  const titleRegex = new RegExp(`^${normalizedTitle.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i');

  const filter = {
    userId,
    title: titleRegex,
    date: newShift.date
  };

  if (excludeShiftId) {
    filter._id = { $ne: excludeShiftId };
  }

  const existingShifts = await ShiftModel.find(filter);

  return existingShifts.filter(existingShift => {
    // Convert times to comparable values
    const existingStart = timeToMinutes(existingShift.time);
    const existingEnd = timeToMinutes(existingShift.timeEnd);
    const newStart = timeToMinutes(newShift.time);
    const newEnd = timeToMinutes(newShift.timeEnd);

    // Check for time overlap
    return (
      (newStart < existingEnd && newEnd > existingStart) ||
      (existingStart < newEnd && existingEnd > newStart)
    );
  });
}

// Create recurring shifts
async function createRecurringShifts(userId, baseShift) {
  const shifts = [];
  const startDate = new Date(baseShift.date);
  const endDate = new Date(baseShift.recurringEndDate);
  let currentDate = new Date(startDate);

  // ObjectId is unique per call, unlike Date.now() which can collide
  const parentRecurringId = new mongoose.Types.ObjectId().toString();

  while (currentDate <= endDate) {
    const shiftData = {
      ...baseShift,
      date: currentDate.toISOString().split('T')[0],
      day: currentDate.valueOf(),
      parentRecurringId,
      isRecurring: false // Individual instances are not recurring
    };

    try {
      const shift = await createUserScopedRecord(ShiftModel, userId, shiftData);
      shifts.push(shift);
    } catch (error) {
      console.error(`Failed to create shift for ${shiftData.date}:`, error);
    }

    // Increment date based on pattern
    switch (baseShift.recurringPattern) {
      case 'daily':
        currentDate.setDate(currentDate.getDate() + 1);
        break;
      case 'weekly':
        currentDate.setDate(currentDate.getDate() + 7);
        break;
      case 'monthly':
        currentDate.setMonth(currentDate.getMonth() + 1);
        break;
      default:
        return shifts;
    }
  }

  return shifts;
}

module.exports = router;