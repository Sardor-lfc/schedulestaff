// how many people next week needs, hour by hour. we send python what people
// actually worked in the past and it hands back a headcount per hour, which
// turns into slots the autofill can fill.

const EmployeeModel = require('../models/employee');
const ShiftModel = require('../models/shift');
const TimeLogModel = require('../models/timeLog');
const DashboardSettingsModel = require('../models/dashboardSettings');
const { timeToMinutes } = require('../utils/timeUtils');
const { request } = require('./analyticsClient');

const DEFAULT_WEEKS = 8;
const MIN_TIME_LOGS = 20;
const MAX_SLOTS = 500;

function today() {
  return new Date().toISOString().split('T')[0];
}

function addDays(dateString, days) {
  const [y, m, d] = dateString.split('-').map(Number);
  const date = new Date(Date.UTC(y, m - 1, d));
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().split('T')[0];
}

function round1(n) {
  return Math.round(n * 10) / 10;
}

function round2(n) {
  return Math.round(n * 100) / 100;
}

// shifts into headcount per hour. someone on 09:30-10:00 adds half a person to
// hour 9, not a whole one.
function spread(entries, openFrom, openTo) {
  const cells = new Map();

  for (const entry of entries) {
    const start = timeToMinutes(entry.start);
    const end = timeToMinutes(entry.end);
    if (!(end > start)) continue;

    const firstHour = Math.max(openFrom, Math.floor(start / 60));
    const lastHour = Math.min(openTo - 1, Math.ceil(end / 60) - 1);

    for (let hour = firstHour; hour <= lastHour; hour += 1) {
      const overlap = Math.min(end, (hour + 1) * 60) - Math.max(start, hour * 60);
      if (overlap <= 0) continue;

      const key = `${entry.date}|${hour}`;
      cells.set(key, (cells.get(key) || 0) + overlap / 60);
    }
  }

  return [...cells.entries()].map(([key, headcount]) => {
    const [date, hour] = key.split('|');
    return { date, hour: Number(hour), headcount: round2(headcount) };
  });
}

// clocked hours are what really happened, so prefer them. an account barely using
// the clock page falls back to the published schedule instead.
async function buildObservations(userId, weeks, openFrom, openTo) {
  const to = today();
  const from = addDays(to, -(weeks * 7));

  const logs = await TimeLogModel.find({
    userId,
    date: { $gte: from, $lte: to },
    clockOut: { $ne: null }
  }).select('date clockIn clockOut');

  if (logs.length >= MIN_TIME_LOGS) {
    const entries = logs.map(log => ({ date: log.date, start: log.clockIn, end: log.clockOut }));
    return { source: 'clocked hours', observations: spread(entries, openFrom, openTo) };
  }

  const shifts = await ShiftModel.find({
    userId,
    date: { $gte: from, $lte: to },
    status: { $ne: 'cancelled' }
  }).select('date time timeEnd');

  const entries = shifts.map(shift => ({ date: shift.date, start: shift.time, end: shift.timeEnd }));
  return { source: 'past schedule', observations: spread(entries, openFrom, openTo) };
}

async function averageRate(userId) {
  const employees = await EmployeeModel.find({
    userId,
    employmentStatus: 'Active'
  }).select('hourlyRate');

  // skip anyone with no rate on file. counting them as 0 drags the average down
  // and makes the forecast look cheaper than it is.
  const rates = employees.map(e => e.hourlyRate).filter(rate => rate > 0);
  if (rates.length === 0) return 0;

  return rates.reduce((sum, rate) => sum + rate, 0) / rates.length;
}

async function costEstimate(userId, days) {
  const settings = await DashboardSettingsModel.findOne({ userId }).select('budget');
  const weeklyAmount = settings?.budget?.weeklyAmount || 0;
  const rate = await averageRate(userId);

  const staffHours = days.reduce((sum, day) => sum + day.staffHours, 0);
  const estimatedCost = round2(staffHours * rate);

  return {
    weeklyAmount,
    averageRate: round2(rate),
    staffHours: round1(staffHours),
    estimatedCost,
    horizonDays: days.length,
    over: weeklyAmount > 0 && days.length === 7
      ? Math.max(0, round2(estimatedCost - weeklyAmount))
      : 0
  };
}

// the week starting a week out, which is what a manager means by next week
function defaultRange() {
  const start = addDays(today(), 7);
  return { start, end: addDays(start, 6) };
}

async function getForecast(userId, options = {}) {
  const range = options.start && options.end
    ? { start: options.start, end: options.end }
    : defaultRange();
  const openFrom = Number.isInteger(options.openFrom) ? options.openFrom : 0;
  const openTo = Number.isInteger(options.openTo) ? options.openTo : 24;
  const weeks = options.weeks || DEFAULT_WEEKS;

  const { source, observations } = await buildObservations(userId, weeks, openFrom, openTo);

  const result = await request('POST', '/forecast', {
    observations,
    start: range.start,
    end: range.end,
    openFrom,
    openTo,
    weeks,
    country: options.country || null,
    safetyMargin: options.safetyMargin || 0,
    minHeadcount: options.minHeadcount || 0
  });

  const budget = await costEstimate(userId, result.days);

  return { range, source, ...result, budget };
}

// a block needing 3 people becomes 3 identical slots, the shape autofill reads
function toSlots(days, position = '') {
  const slots = [];

  for (const day of days) {
    for (const block of day.blocks) {
      for (let i = 0; i < block.headcount; i += 1) {
        if (slots.length >= MAX_SLOTS) return slots;
        slots.push({ date: day.date, time: block.start, timeEnd: block.end, position });
      }
    }
  }

  return slots;
}

module.exports = { getForecast, toSlots, defaultRange };
