const express = require('express');
const DashboardSettingsModel = require('../models/dashboardSettings');
const EmployeeAvailabilityModel = require('../models/employeeAvailability');
const { authenticateToken } = require('../middleware/auth');
const {
  attachUserId,
  getUserScopedRecord,
  createUserScopedRecord,
  updateUserScopedRecord
} = require('../middleware/userScoping');

const router = express.Router();

// Apply authentication to all routes
router.use(authenticateToken);

// Get dashboard settings for the authenticated user
router.get('/settings', async (req, res) => {
  try {
    let settings = await DashboardSettingsModel.findOne({ userId: req.user.id });

    // Create default settings if none exist
    if (!settings) {
      const defaultSettings = {
        userId: req.user.id,
        calendarView: 'month',
        preferences: {
          defaultStartTime: '09:00',
          defaultEndTime: '17:00',
          timeFormat: '12h',
          weekStartsOn: 0,
          showWeekends: true,
          autoSaveShifts: true
        },
        labels: [],
        notifications: {
          shiftReminders: true,
          conflictAlerts: true,
          dailyDigest: false,
          emailNotifications: false
        },
        layout: {
          sidebarCollapsed: false,
          showMiniCalendar: true,
          showUpcomingShifts: true,
          showEmployeeHours: true
        }
      };

      settings = await DashboardSettingsModel.create(defaultSettings);
    }

    res.json(settings);
  } catch (error) {
    console.error('Get dashboard settings error:', error);
    res.status(500).json({ error: 'Failed to fetch dashboard settings' });
  }
});

// Update dashboard settings
router.put('/settings', async (req, res) => {
  try {
    const updateData = req.body;
    delete updateData.userId; // Prevent userId tampering

    let settings = await DashboardSettingsModel.findOneAndUpdate(
      { userId: req.user.id },
      updateData,
      { new: true, upsert: true }
    );

    res.json(settings);
  } catch (error) {
    console.error('Update dashboard settings error:', error);
    res.status(500).json({ error: 'Failed to update dashboard settings' });
  }
});

// Update specific setting
router.patch('/settings/:settingKey', async (req, res) => {
  try {
    const { settingKey } = req.params;
    const { value } = req.body;

    const validKeys = [
      'calendarView', 'preferences.defaultStartTime', 'preferences.defaultEndTime',
      'preferences.timeFormat', 'preferences.weekStartsOn', 'preferences.showWeekends',
      'preferences.autoSaveShifts', 'notifications.shiftReminders',
      'notifications.conflictAlerts', 'notifications.dailyDigest',
      'notifications.emailNotifications', 'layout.sidebarCollapsed',
      'layout.showMiniCalendar', 'layout.showUpcomingShifts', 'layout.showEmployeeHours'
    ];

    if (!validKeys.includes(settingKey)) {
      return res.status(400).json({ error: 'Invalid setting key' });
    }

    const updateObj = {};
    updateObj[settingKey] = value;

    const settings = await DashboardSettingsModel.findOneAndUpdate(
      { userId: req.user.id },
      { $set: updateObj },
      { new: true, upsert: true }
    );

    res.json(settings);
  } catch (error) {
    console.error('Update setting error:', error);
    res.status(500).json({ error: 'Failed to update setting' });
  }
});

// Manage labels
router.get('/labels', async (req, res) => {
  try {
    const settings = await DashboardSettingsModel.findOne({ userId: req.user.id });
    const labels = settings?.labels || [];
    res.json(labels);
  } catch (error) {
    console.error('Get labels error:', error);
    res.status(500).json({ error: 'Failed to fetch labels' });
  }
});

router.post('/labels', async (req, res) => {
  try {
    const { label, checked = true, color = '#3b82f6' } = req.body;

    if (!label) {
      return res.status(400).json({ error: 'Label is required' });
    }

    const settings = await DashboardSettingsModel.findOneAndUpdate(
      { userId: req.user.id },
      { $push: { labels: { label, checked, color } } },
      { new: true, upsert: true }
    );

    res.status(201).json(settings.labels);
  } catch (error) {
    console.error('Create label error:', error);
    res.status(500).json({ error: 'Failed to create label' });
  }
});

router.put('/labels/:labelIndex', async (req, res) => {
  try {
    const { labelIndex } = req.params;
    const { label, checked, color } = req.body;

    const updateObj = {};
    if (label !== undefined) updateObj[`labels.${labelIndex}.label`] = label;
    if (checked !== undefined) updateObj[`labels.${labelIndex}.checked`] = checked;
    if (color !== undefined) updateObj[`labels.${labelIndex}.color`] = color;

    const settings = await DashboardSettingsModel.findOneAndUpdate(
      { userId: req.user.id },
      { $set: updateObj },
      { new: true }
    );

    if (!settings) {
      return res.status(404).json({ error: 'Settings not found' });
    }

    res.json(settings.labels);
  } catch (error) {
    console.error('Update label error:', error);
    res.status(500).json({ error: 'Failed to update label' });
  }
});

router.delete('/labels/:labelIndex', async (req, res) => {
  try {
    const { labelIndex } = req.params;

    const settings = await DashboardSettingsModel.findOne({ userId: req.user.id });
    if (!settings) {
      return res.status(404).json({ error: 'Settings not found' });
    }

    settings.labels.splice(parseInt(labelIndex), 1);
    await settings.save();

    res.json(settings.labels);
  } catch (error) {
    console.error('Delete label error:', error);
    res.status(500).json({ error: 'Failed to delete label' });
  }
});

// Employee availability management
router.get('/availability', async (req, res) => {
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
});

router.post('/availability', attachUserId, async (req, res) => {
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
});

router.put('/availability/:availabilityId', async (req, res) => {
  try {
    const { availabilityId } = req.params;
    const updateData = req.body;

    delete updateData.userId; // Prevent userId tampering

    const availability = await EmployeeAvailabilityModel.findOneAndUpdate(
      { _id: availabilityId, userId: req.user.id },
      updateData,
      { new: true }
    );

    if (!availability) {
      return res.status(404).json({ error: 'Availability record not found' });
    }

    res.json(availability);
  } catch (error) {
    console.error('Update employee availability error:', error);
    res.status(500).json({ error: 'Failed to update employee availability' });
  }
});

router.delete('/availability/:availabilityId', async (req, res) => {
  try {
    const { availabilityId } = req.params;

    const availability = await EmployeeAvailabilityModel.findOneAndDelete({
      _id: availabilityId,
      userId: req.user.id
    });

    if (!availability) {
      return res.status(404).json({ error: 'Availability record not found' });
    }

    res.json({ message: 'Employee availability deleted successfully' });
  } catch (error) {
    console.error('Delete employee availability error:', error);
    res.status(500).json({ error: 'Failed to delete employee availability' });
  }
});

// Bulk update availability for an employee
router.put('/availability/employee/:employeeId', async (req, res) => {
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

    // remove any records for days that arent in the new schedule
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

    res.json(updated);
  } catch (error) {
    console.error('Bulk update employee availability error:', error);
    res.status(500).json({ error: 'Failed to update employee availability' });
  }
});

module.exports = router;