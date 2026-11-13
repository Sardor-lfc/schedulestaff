const DashboardSettingsModel = require('../models/dashboardSettings');
const { invalidateSettings } = require('../services/settings');
const { HttpError } = require('../utils/httpError');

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
    showEmployeeHours: true,
    showSetupChecklist: true
  },
  budget: {
    weeklyAmount: 0
  },
  org: {
    timezone: '',
    positions: [],
    departments: []
  }
});

const VALID_SETTING_KEYS = [
  'calendarView', 'preferences.defaultStartTime', 'preferences.defaultEndTime',
  'preferences.timeFormat', 'preferences.weekStartsOn', 'preferences.showWeekends',
  'preferences.autoSaveShifts', 'notifications.shiftReminders',
  'notifications.conflictAlerts', 'notifications.dailyDigest',
  'notifications.emailNotifications', 'layout.sidebarCollapsed',
  'layout.showMiniCalendar', 'layout.showUpcomingShifts', 'layout.showEmployeeHours',
  'layout.showSetupChecklist', 'budget.weeklyAmount'
];

async function getSettings(req, res) {
  let settings = await DashboardSettingsModel.findOne({ userId: req.user.id });

  if (!settings) {
    settings = await DashboardSettingsModel.create(defaultSettings(req.user.id));
    await invalidateSettings(req.user.id);
  }

  res.json(settings);
}

// the only sections this endpoint writes. handing it req.body let a caller send
// $unset, or edit payroll, which belongs behind timesheets.manage.
const SETTINGS_SECTIONS = ['calendarView', 'preferences', 'labels', 'notifications', 'layout', 'budget', 'org'];

async function updateSettings(req, res) {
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
}

async function patchSetting(req, res) {
  const { settingKey } = req.params;
  const { value } = req.body;

  if (!VALID_SETTING_KEYS.includes(settingKey)) {
    throw new HttpError(400, 'Invalid setting key');
  }

  const settings = await DashboardSettingsModel.findOneAndUpdate(
    { userId: req.user.id },
    { $set: { [settingKey]: value } },
    { new: true, upsert: true }
  );

  await invalidateSettings(req.user.id);
  res.json(settings);
}

async function getLabels(req, res) {
  const settings = await DashboardSettingsModel.findOne({ userId: req.user.id });
  res.json(settings?.labels || []);
}

async function createLabel(req, res) {
  const { label, checked = true, color = '#3b82f6' } = req.body;

  if (!label) {
    throw new HttpError(400, 'Label is required');
  }

  const settings = await DashboardSettingsModel.findOneAndUpdate(
    { userId: req.user.id },
    { $push: { labels: { label, checked, color } } },
    { new: true, upsert: true }
  );

  await invalidateSettings(req.user.id);
  res.status(201).json(settings.labels);
}

async function updateLabel(req, res) {
  const { labelIndex } = req.params;
  const { label, checked, color } = req.body;

  // this goes into a dotted $set path below, so digits only or the write moves
  if (!/^\d+$/.test(labelIndex)) {
    throw new HttpError(400, 'Invalid label index');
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
    throw new HttpError(404, 'Settings not found');
  }

  await invalidateSettings(req.user.id);
  res.json(settings.labels);
}

async function deleteLabel(req, res) {
  const { labelIndex } = req.params;

  if (!/^\d+$/.test(labelIndex)) {
    throw new HttpError(400, 'Invalid label index');
  }

  const settings = await DashboardSettingsModel.findOne({ userId: req.user.id });
  if (!settings) {
    throw new HttpError(404, 'Settings not found');
  }

  settings.labels.splice(parseInt(labelIndex), 1);
  await settings.save();

  await invalidateSettings(req.user.id);
  res.json(settings.labels);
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
