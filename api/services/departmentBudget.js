// estimated monthly cost per department: salaried staff at 1/12 of annual
// salary, hourly staff at their rate times the hours they logged.

const EmployeeModel = require('../models/employee');
const TimeLogModel = require('../models/timeLog');
const { startsWithRegex } = require('../utils/escapeRegex');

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

// month is 'YYYY-MM'. returns a { [department]: { total, ... } } map.
async function departmentSpend(userId, month) {
  const employees = await EmployeeModel.find({ userId });
  const logs = await TimeLogModel.find({
    userId,
    date: startsWithRegex(month), // escaped, month comes from ?period=
    clockOut: { $ne: null }
  });

  // total logged hours per employee this month
  const hoursByName = new Map();
  for (const log of logs) {
    const h = durationHours(log);
    if (h > 0) hoursByName.set(log.employeeName, (hoursByName.get(log.employeeName) || 0) + h);
  }

  const byDept = new Map();
  for (const emp of employees) {
    const dept = emp.department || 'Unassigned';
    if (!byDept.has(dept)) {
      byDept.set(dept, { department: dept, headcount: 0, salaried: 0, hourly: 0 });
    }
    const row = byDept.get(dept);
    row.headcount++;
    if (emp.salary) row.salaried += Number(emp.salary) / 12;
    if (emp.hourlyRate) row.hourly += Number(emp.hourlyRate) * (hoursByName.get(emp.name) || 0);
  }

  const result = {};
  for (const [dept, row] of byDept) {
    result[dept] = {
      department: dept,
      headcount: row.headcount,
      salaried: Math.round(row.salaried),
      hourly: Math.round(row.hourly),
      total: Math.round(row.salaried + row.hourly)
    };
  }
  return result;
}

module.exports = { departmentSpend };
