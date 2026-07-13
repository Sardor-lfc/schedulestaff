// what clocked hours actually cost. laborCost.js estimates off the schedule,
// this works off what people really punched.
//
// order matters: daily overtime, then the seventh day rule, then weekly overtime,
// then premiums. weekly overtime only touches hours still at the regular rate,
// so an hour already paid as daily overtime doesn't get upgraded twice.

const { timeToMinutes } = require('../utils/timeUtils');
const { entryHours, unpaidBreakMinutes } = require('./timeLogs');

function round1(n) {
  return Math.round(n * 10) / 10;
}

function round2(n) {
  return Math.round(n * 100) / 100;
}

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

// hours in an entry that fall inside the night window
function nightHours(log, rules) {
  if (!log.clockOut || rules.nightPremiumPerHour <= 0) return 0;

  const start = timeToMinutes(log.clockIn);
  const end = timeToMinutes(log.clockOut);
  if (end <= start) return 0;

  const nightStart = rules.nightStartHour * 60;
  const nightEnd = rules.nightEndHour * 60;

  // 22:00-06:00 wraps midnight, so treat it as two plain ranges
  const windows = [];
  if (nightStart > nightEnd) {
    windows.push([nightStart, 24 * 60]);
    windows.push([0, nightEnd]);
  } else {
    windows.push([nightStart, nightEnd]);
  }

  let overlap = 0;
  for (const [from, to] of windows) {
    const minutes = Math.min(end, to) - Math.max(start, from);
    if (minutes > 0) overlap += minutes;
  }

  // we don't know when the break was taken, so take it off proportionally
  const worked = end - start;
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

  let regular = 0;
  let overtime = 0;
  let doubleTime = 0;

  for (const [date, hours] of hoursByDate) {
    const split = splitDay(hours, sevenths.has(date), rules);
    regular += split.regular;
    overtime += split.overtime;
    doubleTime += split.double;
  }

  // weekly overtime only upgrades hours still sitting at the regular rate
  const weeklyCap = rules.weeklyOvertimeAfter;
  if (weeklyCap > 0 && regular > weeklyCap) {
    const moved = regular - weeklyCap;
    regular = weeklyCap;
    overtime += moved;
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
