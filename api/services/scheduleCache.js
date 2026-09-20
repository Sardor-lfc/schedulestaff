const cache = require('./cache');

const SHIFT_DEPENDENTS = ['shifts', 'board', 'laborcost', 'attendance', 'me', 'coverage'];
const TIMELOG_DEPENDENTS = ['timesheet', 'weeklysummary', 'attendance', 'me'];

function invalidateShifts(ownerId) {
  return cache.invalidate(SHIFT_DEPENDENTS, ownerId);
}

function invalidateTimeLogs(ownerId) {
  return cache.invalidate(TIMELOG_DEPENDENTS, ownerId);
}

function invalidateLeave(ownerId) {
  return cache.invalidate(['leave', 'shifts', 'coverage'], ownerId);
}

function invalidateCompanies(ownerId) {
  return cache.invalidate(['companies', 'jobsite', 'shifts'], ownerId);
}

function invalidateAvailability(ownerId) {
  return cache.invalidate(['availability', 'shifts', 'coverage'], ownerId);
}

module.exports = {
  invalidateShifts,
  invalidateTimeLogs,
  invalidateLeave,
  invalidateCompanies,
  invalidateAvailability
};
