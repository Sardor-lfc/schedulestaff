const { getSettings } = require('./settings');
const { nowParts } = require('../utils/timeUtils');

// the clock page has to agree with the wall clock where the shop is, not where
// the server runs. the org timezone lives in settings and is empty by default,
// which falls back to the server's own time.
async function orgTimezone(ownerId) {
  const settings = await getSettings(ownerId);
  return (settings && settings.org && settings.org.timezone) || '';
}

async function orgNow(ownerId) {
  return nowParts(await orgTimezone(ownerId));
}

module.exports = { orgTimezone, orgNow };
