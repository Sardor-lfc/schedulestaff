function toDateString(date) {
  return date.toISOString().split('T')[0];
}

function today() {
  return toDateString(new Date());
}

function addDays(dateString, days) {
  const [y, m, d] = dateString.split('-').map(Number);
  const date = new Date(Date.UTC(y, m - 1, d));
  date.setUTCDate(date.getUTCDate() + days);
  return toDateString(date);
}

function dayOfWeek(dateString) {
  const [y, m, d] = dateString.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d)).getUTCDay();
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

// Given a YYYY-MM-DD date, returns the Sunday-to-Saturday week it falls in as
// { start, end } date strings. Worked out in UTC so it doesn't drift across
// timezones. Used by the weekly hours check.
function buildWeekRangeForDate(dateString) {
  const [year, month, day] = dateString.split('-').map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));

  const start = new Date(date);
  start.setUTCDate(date.getUTCDate() - date.getUTCDay());

  const end = new Date(start);
  end.setUTCDate(start.getUTCDate() + 6);

  const fmt = (d) => d.toISOString().split('T')[0];
  return { start: fmt(start), end: fmt(end) };
}

module.exports = {
  today,
  addDays,
  dayOfWeek,
  buildPeriodDateFilter,
  buildWeekRangeForDate
};
