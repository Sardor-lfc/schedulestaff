function toDateString(date) {
  return date.toISOString().split('T')[0];
}

// Builds the { $gte, $lte } date filter for a reporting period. Used by the
// shift stats and employee-hours endpoints so they stay in sync.
function buildPeriodDateFilter(period, now = new Date()) {
  switch (period) {
    case 'week': {
      // clone before mutating so the caller's `now` stays intact
      const weekStart = new Date(now);
      weekStart.setDate(now.getDate() - now.getDay());
      const weekEnd = new Date(weekStart);
      weekEnd.setDate(weekStart.getDate() + 6);
      return { $gte: toDateString(weekStart), $lte: toDateString(weekEnd) };
    }
    case 'year':
      return {
        $gte: `${now.getFullYear()}-01-01`,
        $lt: `${now.getFullYear() + 1}-01-01`
      };
    default: { // month
      const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
      const monthEnd = new Date(now.getFullYear(), now.getMonth() + 1, 0);
      return { $gte: toDateString(monthStart), $lte: toDateString(monthEnd) };
    }
  }
}

module.exports = { buildPeriodDateFilter };
