// applies a pay change and records it: a history row per field plus an audit
// entry. shared by the manual editor and the promotion flow.

const SalaryChangeModel = require('../models/salaryChange');
const { recordAudit } = require('./audit');

// employee is a mongoose doc the caller already loaded. only writes fields
// that actually changed; returns the history rows.
async function applySalaryChange(req, employee, { salary, hourlyRate, reason = '', source = 'manual', effectiveDate } = {}) {
  const rows = [];
  const auditChanges = [];
  const when = effectiveDate ? new Date(effectiveDate) : new Date();

  if (salary !== undefined && salary !== null && salary !== '' && Number(salary) !== Number(employee.salary || 0)) {
    rows.push({ field: 'salary', oldValue: Number(employee.salary || 0), newValue: Number(salary) });
    auditChanges.push({ field: 'salary', from: Number(employee.salary || 0), to: Number(salary) });
    employee.salary = Number(salary);
  }

  if (hourlyRate !== undefined && hourlyRate !== null && hourlyRate !== '' && Number(hourlyRate) !== Number(employee.hourlyRate || 0)) {
    rows.push({ field: 'hourlyRate', oldValue: Number(employee.hourlyRate || 0), newValue: Number(hourlyRate) });
    auditChanges.push({ field: 'hourlyRate', from: Number(employee.hourlyRate || 0), to: Number(hourlyRate) });
    employee.hourlyRate = Number(hourlyRate);
  }

  if (rows.length === 0) return [];

  await employee.save();

  const created = await SalaryChangeModel.insertMany(rows.map(r => ({
    userId: req.user.id,
    employeeId: employee._id,
    employeeName: employee.name,
    field: r.field,
    oldValue: r.oldValue,
    newValue: r.newValue,
    reason,
    source,
    effectiveDate: when,
    changedByName: req.user.fullName || req.user.username || 'Unknown'
  })));

  const summary = auditChanges.map(c => `${c.field} ${c.from} → ${c.to}`).join(', ');
  await recordAudit(req, {
    action: source === 'promotion' ? 'salary.promotion' : 'salary.update',
    entityType: 'employee',
    entityId: employee._id,
    entityName: employee.name,
    changes: auditChanges,
    summary: `Pay updated: ${summary}`
  });

  return created;
}

module.exports = { applySalaryChange };
