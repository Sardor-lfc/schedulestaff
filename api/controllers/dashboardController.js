const DashboardSettingsModel = require('../models/dashboardSettings');
const { invalidateSettings } = require('../services/settings');

const defaultSettings = (userId) => ({
  userId,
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
  },
  budget: {
    weeklyAmount: 0
  }
});

const VALID_SETTING_KEYS = [
  'calendarView', 'preferences.defaultStartTime', 'preferences.defaultEndTime',
  'preferences.timeFormat', 'preferences.weekStartsOn', 'preferences.showWeekends',
  'preferences.autoSaveShifts', 'notifications.shiftReminders',
  'notifications.conflictAlerts', 'notifications.dailyDigest',
  'notifications.emailNotifications', 'layout.sidebarCollapsed',
  'layout.showMiniCalendar', 'layout.showUpcomingShifts', 'layout.showEmployeeHours',
  'budget.weeklyAmount'
];

async function getSettings(req, res) {
  try {
    let settings = await DashboardSettingsModel.findOne({ userId: req.user.id });

    if (!settings) {
      settings = await DashboardSettingsModel.create(defaultSettings(req.user.id));
      await invalidateSettings(req.user.id);
    }

    res.json(settings);
  } catch (error) {
    console.error('Get dashboard settings error:', error);
    res.status(500).json({ error: 'Failed to fetch dashboard settings' });
  }
}

// the only sections this endpoint writes. handing it req.body let a caller send
// $unset, or edit payroll, which belongs behind timesheets.manage.
const SETTINGS_SECTIONS = ['calendarView', 'preferences', 'labels', 'notifications', 'layout', 'budget'];

async function updateSettings(req, res) {
  try {
    const updateData = {};
    for (const key of SETTINGS_SECTIONS) {
      if (req.body[key] !== undefined) updateData[key] = req.body[key];
    }

    const settings = await DashboardSettingsModel.findOneAndUpdate(
      { userId: req.user.id },
      { $set: updateData },
      { new: true, upsert: true, runValidators: true }
    );

    await invalidateSettings(req.user.id);
    res.json(settings);
  } catch (error) {
    console.error('Update dashboard settings error:', error);
    res.status(500).json({ error: 'Failed to update dashboard settings' });
  }
}

async function patchSetting(req, res) {
  try {
    const { settingKey } = req.params;
    const { value } = req.body;

    if (!VALID_SETTING_KEYS.includes(settingKey)) {
      return res.status(400).json({ error: 'Invalid setting key' });
    }

    const settings = await DashboardSettingsModel.findOneAndUpdate(
      { userId: req.user.id },
      { $set: { [settingKey]: value } },
      { new: true, upsert: true }
    );

    await invalidateSettings(req.user.id);
    res.json(settings);
  } catch (error) {
    console.error('Update setting error:', error);
    res.status(500).json({ error: 'Failed to update setting' });
  }
}

async function getLabels(req, res) {
  try {
    const settings = await DashboardSettingsModel.findOne({ userId: req.user.id });
    res.json(settings?.labels || []);
  } catch (error) {
    console.error('Get labels error:', error);
    res.status(500).json({ error: 'Failed to fetch labels' });
  }
}

async function createLabel(req, res) {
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

    await invalidateSettings(req.user.id);
    res.status(201).json(settings.labels);
  } catch (error) {
    console.error('Create label error:', error);
    res.status(500).json({ error: 'Failed to create label' });
  }
}

async function updateLabel(req, res) {
  try {
    const { labelIndex } = req.params;
    const { label, checked, color } = req.body;

    // this goes into a dotted $set path below, so digits only or the write moves
    if (!/^\d+$/.test(labelIndex)) {
      return res.status(400).json({ error: 'Invalid label index' });
    }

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

    await invalidateSettings(req.user.id);
    res.json(settings.labels);
  } catch (error) {
    console.error('Update label error:', error);
    res.status(500).json({ error: 'Failed to update label' });
  }
}

async function deleteLabel(req, res) {
  try {
    const { labelIndex } = req.params;

    if (!/^\d+$/.test(labelIndex)) {
      return res.status(400).json({ error: 'Invalid label index' });
    }

    const settings = await DashboardSettingsModel.findOne({ userId: req.user.id });
    if (!settings) {
      return res.status(404).json({ error: 'Settings not found' });
    }

    settings.labels.splice(parseInt(labelIndex), 1);
    await settings.save();

    await invalidateSettings(req.user.id);
    res.json(settings.labels);
  } catch (error) {
    console.error('Delete label error:', error);
    res.status(500).json({ error: 'Failed to delete label' });
  }
}

module.exports = {
  getSettings,
  updateSettings,
  patchSetting,
  getLabels,
  createLabel,
  updateLabel,
  deleteLabel
};
