// costs a week of shifts and warns when the total goes over budget.
// like the hours guard, it's a heads up, not a hard stop.

const EmployeeModel = require('../models/employee');
const ShiftModel = require('../models/shift');
const DashboardSettingsModel = require('../models/dashboardSettings');
const { timeToMinutes } = require('../utils/timeUtils');
const { buildWeekRangeForDate } = require('../utils/dateRange');
const { resolvePayRules } = require('../config/payRules');

function shiftHours(shift) {
  const minutes = timeToMinutes(shift.timeEnd) - timeToMinutes(shift.time);
  return minutes > 0 ? minutes / 60 : 0;
}

function round1(n) {
  return Math.round(n * 10) / 10;
}

function round2(n) {
  return Math.round(n * 100) / 100;
}

function money(amount) {
  return '$' + Math.round(amount).toLocaleString('en-US');
}

// totals a week of shifts into a cost breakdown. shifts name the employee in
// shift.title, so we look rates up by name like the hours guard does. the
// overtime threshold comes from the same pay rules payroll uses, so the estimate
// here and the real timesheet don't disagree.
async function summariseWeek(userId, weekShifts, budget = 0, rules = null) {
  const employees = await EmployeeModel.find({ userId });
  const employeeByName = new Map(employees.map(e => [e.name, e]));
  const payRules = rules || await getPayRules(userId);

  // total each person's hours first, since overtime depends on the weekly total
  const hoursByName = new Map();
  const costByDate = new Map();

  for (const shift of weekShifts) {
    const hours = shiftHours(shift);
    if (hours <= 0) continue;
    if (shift.isOpen) continue; // nobody on it yet, so there's nobody to pay

    hoursByName.set(shift.title, (hoursByName.get(shift.title) || 0) + hours);

    const rate = employeeByName.get(shift.title)?.hourlyRate || 0;
    // per-day total is straight time only. overtime goes on the week total.
    costByDate.set(shift.date, (costByDate.get(shift.date) || 0) + hours * rate);
  }

  const threshold = payRules.weeklyOvertimeAfter > 0 ? payRules.weeklyOvertimeAfter : Infinity;

  let straightCost = 0;
  let overtimePremium = 0;
  let unratedCount = 0;
  const byEmployee = [];

  for (const [name, hours] of hoursByName) {
    const employee = employeeByName.get(name);
    const rate = employee?.hourlyRate || 0;
    const hasRate = rate > 0;
    if (!hasRate) unratedCount += 1;

    const overtimeHours = Math.max(0, hours - threshold);
    const straight = hours * rate;
    const premium = overtimeHours * rate * (payRules.overtimeMultiplier - 1);

    straightCost += straight;
    overtimePremium += premium;
    byEmployee.push({
      name,
      hours: round1(hours),
      rate,
      hasRate,
      cost: round2(straight + premium)
    });
  }

  byEmployee.sort((a, b) => b.cost - a.cost);

  const byDay = [...costByDate.entries()]
    .map(([date, cost]) => ({ date, cost: round2(cost) }))
    .sort((a, b) => a.date.localeCompare(b.date));

  const totalCost = round2(straightCost + overtimePremium);

  return {
    budget,
    totalCost,
    straightCost: round2(straightCost),
    overtimePremium: round2(overtimePremium),
    overBudget: budget > 0 ? Math.max(0, round2(totalCost - budget)) : 0,
    byDay,
    byEmployee,
    unratedCount
  };
}

async function getWeeklyBudget(userId) {
  const settings = await DashboardSettingsModel.findOne({ userId });
  return settings?.budget?.weeklyAmount || 0;
}

async function getPayRules(userId) {
  const settings = await DashboardSettingsModel.findOne({ userId });
  return resolvePayRules(settings);
}

// feeds the dashboard widget. anchorDate picks the week, defaults to today's.
async function getWeekLaborCost(userId, anchorDate) {
  const anchor = anchorDate || new Date().toISOString().split('T')[0];
  const { start, end } = buildWeekRangeForDate(anchor);

  const weekShifts = await ShiftModel.find({
    userId,
    date: { $gte: start, $lte: end },
    status: { $ne: 'cancelled' }
  });

  const budget = await getWeeklyBudget(userId);
  const summary = await summariseWeek(userId, weekShifts, budget);
  return { week: { start, end }, ...summary };
}

// warns when saving this shift takes the week over budget, else null.
// pass excludeShiftId when editing so the old version isn't double counted.
async function checkBudget(userId, shift, excludeShiftId = null) {
  const budget = await getWeeklyBudget(userId);
  if (!budget) return null;

  const { start, end } = buildWeekRangeForDate(shift.date);
  const filter = {
    userId,
    date: { $gte: start, $lte: end },
    status: { $ne: 'cancelled' }
  };
  if (excludeShiftId) filter._id = { $ne: excludeShiftId };

  const weekShifts = await ShiftModel.find(filter);
  // the saved shift isn't in this result, so add it to get the post-save total
  weekShifts.push(shift);

  const { totalCost } = await summariseWeek(userId, weekShifts, budget);
  if (totalCost <= budget) return null;

  const over = totalCost - budget;
  return {
    totalCost,
    budget,
    over,
    message: `This shift puts the week at ${money(totalCost)}, ${money(over)} over your ${money(budget)} budget.`
  };
}

module.exports = { checkBudget, getWeekLaborCost, summariseWeek, getPayRules };
