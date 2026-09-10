
const { timeToMinutes, minutesBetween, MINUTES_IN_DAY } = require('../utils/timeUtils');
const { buildWeekRangeForDate } = require('../utils/dateRange');
const { round1, round2 } = require('../utils/numbers');
const { entryHours, unpaidBreakMinutes } = require('./timeLogs');

// days since epoch, so a run of consecutive dates is just n, n+1, n+2
function dayNumber(dateString) {
  const [y, m, d] = dateString.split('-').map(Number);
  return Math.floor(Date.UTC(y, m - 1, d) / 86400000);
}

function isWeekend(dateString) {
  const [y, m, d] = dateString.split('-').map(Number);
  const dow = new Date(Date.UTC(y, m - 1, d)).getUTCDay();
  return dow === 0 || dow === 6;
}

// worked days that are the 7th or later in an unbroken run. a gap resets the streak.
function seventhDays(dates) {
  const sorted = [...new Set(dates)].sort();
  const flagged = new Set();
  let streak = 0;
  let previous = null;

  for (const date of sorted) {
    const n = dayNumber(date);
    streak = previous !== null && n - previous === 1 ? streak + 1 : 1;
    if (streak >= 7) flagged.add(date);
    previous = n;
  }
  return flagged;
}

function overlapMinutes(start, end, windowStart, windowEnd) {
  const minutes = Math.min(end, windowEnd) - Math.max(start, windowStart);
  return minutes > 0 ? minutes : 0;
}

// hours in an entry that fall inside the night window
function nightHours(log, rules) {
  if (!log.clockOut || rules.nightPremiumPerHour <= 0) return 0;

  const worked = minutesBetween(log.clockIn, log.clockOut);
  if (worked <= 0) return 0;

  const start = timeToMinutes(log.clockIn);
  const end = start + worked;

  const windowStart = rules.nightStartHour * 60;
  let windowEnd = rules.nightEndHour * 60;
  if (windowEnd < windowStart) windowEnd += MINUTES_IN_DAY;

  // the window comes round once a day, and an overnight shift can touch the
  // one before it and the one after it as well as its own
  let overlap = 0;
  for (const day of [-1, 0, 1]) {
    const offset = day * MINUTES_IN_DAY;
    overlap += overlapMinutes(start, end, windowStart + offset, windowEnd + offset);
  }

  // we don't know when the break was taken, so take it off proportionally
  const breakMinutes = unpaidBreakMinutes(log, rules);
  const paidShare = (worked - breakMinutes) / worked;
  if (paidShare <= 0) return 0;

  return (overlap * paidShare) / 60;
}

// one day's hours split into regular / overtime / double
function splitDay(hours, isSeventhDay, rules) {
  if (hours <= 0) return { regular: 0, overtime: 0, double: 0 };

  // none of a seventh day is regular time
  if (isSeventhDay && rules.seventhDayRule) {
    const doubleAfter = rules.dailyOvertimeAfter || 8;
    return {
      regular: 0,
      overtime: Math.min(hours, doubleAfter),
      double: Math.max(0, hours - doubleAfter)
    };
  }

  const otAfter = rules.dailyOvertimeAfter > 0 ? rules.dailyOvertimeAfter : Infinity;
  const dblAfter = rules.dailyDoubleAfter > 0 ? rules.dailyDoubleAfter : Infinity;

  const double = Math.max(0, hours - dblAfter);
  const overtime = Math.max(0, Math.min(hours, dblAfter) - otAfter);
  const regular = Math.min(hours, otAfter);

  return { regular, overtime, double };
}

// one person's pay for a period. entries are their time logs.
function computeEmployeePay(entries, rate, rules) {
  // still on the clock, so there's nothing to pay yet
  const closed = entries.filter(e => e.clockOut);

  const hoursByDate = new Map();
  let premiumPay = 0;
  let nightTotal = 0;
  let weekendTotal = 0;
  let breakMinutes = 0;

  for (const log of closed) {
    const hours = entryHours(log, rules);
    hoursByDate.set(log.date, (hoursByDate.get(log.date) || 0) + hours);
    breakMinutes += unpaidBreakMinutes(log, rules);

    const night = nightHours(log, rules);
    nightTotal += night;
    premiumPay += night * rules.nightPremiumPerHour;

    if (isWeekend(log.date) && rules.weekendPremiumPerHour > 0) {
      weekendTotal += hours;
      premiumPay += hours * rules.weekendPremiumPerHour;
    }
  }

  const sevenths = seventhDays([...hoursByDate.keys()]);

  // the weekly cap is per week, so bucket the days by week before applying it.
  // over a whole month it would read as 40 regular hours and the rest overtime.
  const byWeek = new Map();

  for (const [date, hours] of hoursByDate) {
    const week = buildWeekRangeForDate(date).start;
    if (!byWeek.has(week)) byWeek.set(week, { regular: 0, overtime: 0, double: 0 });

    const split = splitDay(hours, sevenths.has(date), rules);
    const row = byWeek.get(week);
    row.regular += split.regular;
    row.overtime += split.overtime;
    row.double += split.double;
  }

  const weeklyCap = rules.weeklyOvertimeAfter;

  let regular = 0;
  let overtime = 0;
  let doubleTime = 0;

  for (const week of byWeek.values()) {
    if (weeklyCap > 0 && week.regular > weeklyCap) {
      week.overtime += week.regular - weeklyCap;
      week.regular = weeklyCap;
    }

    regular += week.regular;
    overtime += week.overtime;
    doubleTime += week.double;
  }

  const gross =
    regular * rate +
    overtime * rate * rules.overtimeMultiplier +
    doubleTime * rate * rules.doubleMultiplier +
    premiumPay;

  return {
    rate,
    hasRate: rate > 0,
    regularHours: round1(regular),
    overtimeHours: round1(overtime),
    doubleHours: round1(doubleTime),
    totalHours: round1(regular + overtime + doubleTime),
    breakHours: round1(breakMinutes / 60),
    nightHours: round1(nightTotal),
    weekendHours: round1(weekendTotal),
    premiumPay: round2(premiumPay),
    gross: round2(gross)
  };
}

module.exports = { computeEmployeePay, splitDay, seventhDays, nightHours, isWeekend };
