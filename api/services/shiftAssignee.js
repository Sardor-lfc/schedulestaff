const EmployeeModel = require('../models/employee');
const ShiftModel = require('../models/shift');
const { escapeRegex } = require('../utils/escapeRegex');



function assigneeFilter(employeeOrName) {
  if (!employeeOrName) return { title: '' };
  if (typeof employeeOrName === 'string') return { title: employeeOrName };

  return {
    $or: [
      { employeeId: employeeOrName._id },
      { employeeId: null, title: employeeOrName.name }
    ]
  };
}

// takes whatever the client sent and returns the fields a shift stores about
// its person. id wins, then an exact name match. null when nobody matches.
async function resolveAssignee(userId, { employeeId, title, email }) {
  let employee = null;

  if (employeeId) {
    employee = await EmployeeModel.findOne({ _id: employeeId, userId }).select('name email company').lean();
  }

  if (!employee && title) {
    employee = await EmployeeModel.findOne({
      userId,
      name: new RegExp(`^${escapeRegex(String(title).trim())}$`, 'i')
    }).select('name email company').lean();
  }

  if (!employee) return null;

  return {
    employeeId: employee._id,
    title: employee.name,
    email: employee.email || email || '',
    company: employee.company || ''
  };
}

// a rename rewrites the copies on every shift, including the published
// snapshot, so the calendar doesn't flag all of them as changed.
async function syncShiftsToEmployee(userId, employee, before) {
  const changedName = before.name !== employee.name;
  const changedEmail = (before.email || '') !== (employee.email || '');
  if (!changedName && !changedEmail) return 0;

  const set = { title: employee.name, email: employee.email || '' };
  if (changedName) set['publishedVersion.title'] = employee.name;

  const linked = await ShiftModel.updateMany({ userId, employeeId: employee._id }, { $set: set });

  // rows the migration never reached are still keyed on the old name
  const legacy = await ShiftModel.updateMany(
    { userId, employeeId: null, title: before.name },
    { $set: { ...set, employeeId: employee._id } }
  );

  return linked.modifiedCount + legacy.modifiedCount;
}

module.exports = { assigneeFilter, resolveAssignee, syncShiftsToEmployee };
