// monthly attendance, from time logs matched against shifts by name + date
// (the same way the rest of the app links the two).

const ShiftModel = require('../models/shift');
const TimeLogModel = require('../models/timeLog');
const { startsWithRegex } = require('../utils/escapeRegex');

// minutes past the scheduled start that still count as on time
const GRACE_MINUTES = 5;

function toMinutes(hhmm) {
  if (!hhmm || !hhmm.includes(':')) return null;
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
}

function durationHours(log) {
  const start = toMinutes(log.clockIn);
  const end = toMinutes(log.clockOut);
  if (start === null || end === null || end <= start) return 0;
  return (end - start) / 60;
}

// month is 'YYYY-MM'. dates are 'YYYY-MM-DD' strings so a prefix match works.
async function attendanceAnalytics(userId, month) {
  // escaped, month comes straight off a query string
  const monthRegex = startsWithRegex(month);

  const [shifts, logs] = await Promise.all([
    ShiftModel.find({ userId, date: monthRegex, status: { $ne: 'cancelled' } })
      .select('title date time').lean(),
    TimeLogModel.find({ userId, date: monthRegex })
      .select('employeeName date clockIn clockOut').lean()
  ]);

  // clock-ins keyed by "name|date" for quick shift lookups
  const logsByKey = new Map();
  for (const log of logs) {
    const key = `${log.employeeName}|${log.date}`;
    if (!logsByKey.has(key)) logsByKey.set(key, []);
    logsByKey.get(key).push(log);
  }

  // distinct people present per day, for the graph
  const dayMap = new Map();
  for (const log of logs) {
    if (!dayMap.has(log.date)) dayMap.set(log.date, new Set());
    dayMap.get(log.date).add(log.employeeName);
  }
  const daily = [...dayMap.entries()]
    .map(([date, people]) => ({ date, present: people.size }))
    .sort((a, b) => a.date.localeCompare(b.date));

  // average over finished entries only (open ones have no end time)
  const completed = logs.filter(l => l.clockOut);
  const totalHours = completed.reduce((sum, l) => sum + durationHours(l), 0);
  const avgHours = completed.length ? totalHours / completed.length : 0;

  const perEmployee = new Map();
  function bucket(name) {
    if (!perEmployee.has(name)) {
      perEmployee.set(name, { name, scheduled: 0, worked: 0, late: 0, absent: 0, hours: 0 });
    }
    return perEmployee.get(name);
  }

  const lateArrivals = [];
  let absentCount = 0;

  // no matching clock-in = absent; clocking in after start + grace = late
  for (const shift of shifts) {
    const stats = bucket(shift.title);
    stats.scheduled++;

    const matches = logsByKey.get(`${shift.title}|${shift.date}`) || [];
    if (matches.length === 0) {
      stats.absent++;
      absentCount++;
      continue;
    }
    stats.worked++;

    const earliest = matches.reduce((min, l) => {
      const t = toMinutes(l.clockIn);
      return t !== null && t < min ? t : min;
    }, Infinity);
    const scheduledStart = toMinutes(shift.time);

    if (scheduledStart !== null && earliest !== Infinity && earliest > scheduledStart + GRACE_MINUTES) {
      stats.late++;
      lateArrivals.push({
        employeeName: shift.title,
        date: shift.date,
        scheduled: shift.time,
        actual: matches[0].clockIn,
        minutesLate: earliest - scheduledStart
      });
    }
  }

  // worked hours per person for the table
  for (const log of completed) {
    bucket(log.employeeName).hours += durationHours(log);
  }

  const totalScheduled = shifts.length;
  const absenteePercent = totalScheduled ? Math.round((absentCount / totalScheduled) * 100) : 0;

  return {
    month,
    totals: {
      scheduledShifts: totalScheduled,
      lateArrivals: lateArrivals.length,
      avgHours: Math.round(avgHours * 10) / 10,
      absenteePercent,
      absentCount
    },
    daily,
    lateArrivals: lateArrivals.sort((a, b) => b.minutesLate - a.minutesLate).slice(0, 50),
    perEmployee: [...perEmployee.values()]
      .map(s => ({ ...s, hours: Math.round(s.hours * 10) / 10 }))
      .sort((a, b) => b.scheduled - a.scheduled)
  };
}

module.exports = { attendanceAnalytics };
