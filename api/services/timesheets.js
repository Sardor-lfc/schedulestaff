// the timesheet a manager reviews: everyone's entries for a date range, costed.
// approving, rejecting and locking live here too, along with the payroll CSV.

const TimeLogModel = require('../models/timeLog');
const { minutesBetween } = require('../utils/timeUtils');
const { buildWeekRangeForDate } = require('../utils/dateRange');
const { round1 } = require('../utils/numbers');
const { entryHours, unpaidBreakMinutes, isOnBreak } = require('./timeLogs');
const { getPayRules } = require('./settings');
const { getRateMap } = require('./employeeDirectory');
const { computeEmployeePay } = require('./payroll');
const cache = require('./cache');

// no dates given means the current week
function resolvePeriod(from, to) {
  if (from && to) return { from, to };
  const week = buildWeekRangeForDate(new Date().toISOString().split('T')[0]);
  return { from: week.start, to: week.end };
}

// what the table shows for one entry
function toRow(log, rules) {
  return {
    _id: log._id,
    date: log.date,
    clockIn: log.clockIn,
    clockOut: log.clockOut,
    hours: round1(entryHours(log, rules)),
    breakMinutes: unpaidBreakMinutes(log, rules),
    breaks: (log.breaks || []).map(b => ({
      _id: b._id,
      start: b.start,
      end: b.end,
      paid: b.paid,
      minutes: b.end ? minutesBetween(b.start, b.end) : 0
    })),
    onBreak: isOnBreak(log),
    open: !log.clockOut,
    approvalStatus: log.approvalStatus,
    locked: log.locked,
    reviewedByName: log.reviewedByName,
    reviewNote: log.reviewNote,
    edits: log.edits || [],
    notes: log.notes,
    jobSite: log.jobSite ? log.jobSite.companyName : null
  };
}

// one block per employee, plus totals. onlyApproved is for the payroll export:
// we filter first and cost after, so overtime never lands on hours you aren't paying.
async function buildTimesheet(userId, from, to, onlyApproved = false) {
  const period = resolvePeriod(from, to);

  return cache.getOrSet(
    cache.key('timesheet', userId, period.from, period.to, onlyApproved ? 'approved' : 'all'),
    { ttl: cache.TTL.timesheet, tags: cache.tagsFor('timesheet', userId) },
    () => computeTimesheet(userId, period, onlyApproved)
  );
}

async function computeTimesheet(userId, period, onlyApproved) {
  const filter = { userId, date: { $gte: period.from, $lte: period.to } };
  if (onlyApproved) filter.approvalStatus = 'approved';

  const [logs, rateByName, rules] = await Promise.all([
    TimeLogModel.find(filter).sort({ date: 1, clockIn: 1 }).lean(),
    getRateMap(userId),
    getPayRules(userId)
  ]);

  const byName = new Map();
  for (const log of logs) {
    if (!byName.has(log.employeeName)) byName.set(log.employeeName, []);
    byName.get(log.employeeName).push(log);
  }

  const sheets = [];

  for (const [name, entries] of byName) {
    const pay = computeEmployeePay(entries, rateByName.get(name) || 0, rules);
    const rows = entries.map(log => toRow(log, rules));

    let pending = 0;
    let openEntries = 0;
    let allApproved = true;
    let allLocked = true;

    for (const row of rows) {
      if (row.open) openEntries += 1;
      else if (row.approvalStatus === 'pending') pending += 1;

      if (row.approvalStatus !== 'approved') allApproved = false;
      if (!row.locked) allLocked = false;
    }

    sheets.push({
      name,
      ...pay,
      entries: rows,
      pending,
      openEntries,
      approved: allApproved,
      locked: allLocked
    });
  }

  sheets.sort((a, b) => b.totalHours - a.totalHours);

  let totalHours = 0;
  let totalOvertime = 0;
  let totalGross = 0;
  let totalPending = 0;
  let unratedCount = 0;

  for (const sheet of sheets) {
    totalHours += sheet.totalHours;
    totalOvertime += sheet.overtimeHours + sheet.doubleHours;
    totalGross += sheet.gross;
    totalPending += sheet.pending;
    if (!sheet.hasRate) unratedCount += 1;
  }

  return {
    period,
    rules,
    employees: sheets,
    totals: {
      hours: round1(totalHours),
      overtimeHours: round1(totalOvertime),
      gross: Math.round(totalGross * 100) / 100,
      pending: totalPending,
      unratedCount
    }
  };
}

// approve or reject a range. skips locked entries, and ones nobody has clocked
// out of yet - you can't sign off hours that aren't finished.
async function reviewPeriod(userId, { from, to, employeeName, decision, note, reviewerName }) {
  const filter = {
    userId,
    date: { $gte: from, $lte: to },
    clockOut: { $ne: null },
    locked: false
  };
  if (employeeName) filter.employeeName = employeeName;

  const result = await TimeLogModel.updateMany(filter, {
    $set: {
      approvalStatus: decision,
      reviewedByName: reviewerName,
      reviewedAt: new Date(),
      reviewNote: note || ''
    }
  });

  return result.modifiedCount;
}

// payroll has been run on these, so they never change again
async function lockPeriod(userId, { from, to, employeeName }) {
  const filter = {
    userId,
    date: { $gte: from, $lte: to },
    approvalStatus: 'approved',
    locked: false
  };
  if (employeeName) filter.employeeName = employeeName;

  const result = await TimeLogModel.updateMany(filter, {
    $set: { locked: true, lockedAt: new Date() }
  });

  return result.modifiedCount;
}

// quote anything with a comma, quote or newline, or names like "Lee, Ann" break it.
// excel runs a cell starting with = + - or @, so an apostrophe keeps it as text.
function csvCell(value) {
  if (value === null || value === undefined) return '';

  let text = String(value);
  // only free text needs it, numbers we worked out ourselves are fine
  if (typeof value === 'string' && /^[=+\-@\t\r]/.test(text)) text = `'${text}`;

  if (/[",\n\r]/.test(text)) return `"${text.replace(/"/g, '""')}"`;

  return text;
}

function csvLine(cells) {
  return cells.map(csvCell).join(',');
}

// one row per person, which is what a payroll system wants
function toPayrollCsv(sheet) {
  const header = [
    'Employee', 'Period start', 'Period end', 'Regular hours', 'Overtime hours',
    'Double time hours', 'Unpaid break hours', 'Hourly rate', 'Premium pay', 'Gross pay'
  ];

  const lines = [csvLine(header)];

  for (const employee of sheet.employees) {
    lines.push(csvLine([
      employee.name,
      sheet.period.from,
      sheet.period.to,
      employee.regularHours,
      employee.overtimeHours,
      employee.doubleHours,
      employee.breakHours,
      employee.rate,
      employee.premiumPay,
      employee.gross
    ]));
  }

  return lines.join('\n');
}

// every punch, for checking the summary against
function toEntriesCsv(sheet) {
  const header = [
    'Employee', 'Date', 'Clock in', 'Clock out', 'Unpaid break (min)',
    'Paid hours', 'Status', 'Locked', 'Reviewed by', 'Job site', 'Notes'
  ];

  const lines = [csvLine(header)];

  for (const employee of sheet.employees) {
    for (const entry of employee.entries) {
      lines.push(csvLine([
        employee.name,
        entry.date,
        entry.clockIn,
        entry.clockOut || '',
        entry.breakMinutes,
        entry.hours,
        entry.approvalStatus,
        entry.locked ? 'yes' : 'no',
        entry.reviewedByName || '',
        entry.jobSite || 'manual',
        entry.notes || ''
      ]));
    }
  }

  return lines.join('\n');
}

async function buildMyTimesheet(ownerId, employeeName, start, end) {
  const rules = await getPayRules(ownerId);

  const logs = await TimeLogModel.find({
    userId: ownerId,
    employeeName,
    date: { $gte: start, $lte: end }
  }).sort({ date: 1, clockIn: 1 }).lean();

  const entries = logs.map((l) => ({
    id: l._id,
    date: l.date,
    clockIn: l.clockIn,
    clockOut: l.clockOut,
    approvalStatus: l.approvalStatus,
    locked: l.locked,
    hours: round1(entryHours(l, rules))
  }));

  const totalHours = round1(entries.reduce((sum, e) => sum + e.hours, 0));

  return { week: { start, end }, totalHours, entries };
}

module.exports = {
  buildTimesheet,
  buildMyTimesheet,
  reviewPeriod,
  lockPeriod,
  toPayrollCsv,
  toEntriesCsv,
  resolvePeriod
};
