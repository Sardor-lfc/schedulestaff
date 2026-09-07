const DashboardSettingsModel = require('../models/dashboardSettings');
const { resolvePayRules } = require('../config/payRules');
const cache = require('./cache');

function settingsKey(userId) {
  return cache.key('settings', userId);
}

async function getSettings(userId) {
  return cache.getOrSet(
    settingsKey(userId),
    { ttl: cache.TTL.settings, tags: cache.tagsFor('settings', userId) },
    () => DashboardSettingsModel.findOne({ userId }).lean()
  );
}

async function getPayRules(userId) {
  return resolvePayRules(await getSettings(userId));
}

async function getWeeklyBudget(userId) {
  const settings = await getSettings(userId);
  return settings?.budget?.weeklyAmount || 0;
}

function invalidateSettings(userId) {
  return cache.invalidate(['settings', 'laborcost', 'timesheet', 'weeklysummary'], userId);
}

module.exports = { getSettings, getPayRules, getWeeklyBudget, invalidateSettings };
