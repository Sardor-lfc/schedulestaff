const EmployeeModel = require('../models/employee');
const cache = require('./cache');

const SECRET_FIELDS = '-inviteTokenHash -inviteExpires -calendarToken';
const ALLOWED_FILTERS = ['company', 'gender', 'position', 'department', 'employmentStatus'];

const REPORTS_BUILT_FROM_EMPLOYEES = [
  'employees',
  'leave',
  'laborcost',
  'timesheet',
  'weeklysummary',
  'attendance'
];

function readAllowedFilters(query = {}) {
  const filters = {};

  for (const field of ALLOWED_FILTERS) {
    const value = query[field];
    const isUsable = typeof value === 'string' && value !== '' && value !== 'All';

    if (isUsable) filters[field] = value;
  }

  return filters;
}

async function listEmployees(userId, query = {}) {
  const filters = readAllowedFilters(query);

  return cache.getOrSet(
    cache.key('employees', userId, 'list', filters),
    { ttl: cache.TTL.employees, tags: cache.tagsFor('employees', userId) },
    () => EmployeeModel.find({ userId, ...filters }).select(SECRET_FIELDS).lean()
  );
}

async function listEmployeePage(userId, query, { page, limit, skip }) {
  const filters = readAllowedFilters(query);
  const filter = { userId, ...filters };

  return cache.getOrSet(
    cache.key('employees', userId, 'page', { ...filters, page, limit }),
    { ttl: cache.TTL.employees, tags: cache.tagsFor('employees', userId) },
    async () => {
      const [items, total] = await Promise.all([
        EmployeeModel.find(filter).select(SECRET_FIELDS).sort({ name: 1, _id: 1 }).skip(skip).limit(limit).lean(),
        EmployeeModel.countDocuments(filter)
      ]);
      return { items, total };
    }
  );
}

async function getDirectory(userId) {
  return cache.getOrSet(
    cache.key('employees', userId, 'summary'),
    { ttl: cache.TTL.employees, tags: cache.tagsFor('employees', userId) },
    () => EmployeeModel.find({ userId }).select('name hourlyRate workType').lean()
  );
}

async function getRateMap(userId) {
  const employees = await getDirectory(userId);
  return new Map(employees.map((employee) => [employee.name, employee.hourlyRate || 0]));
}

async function getWorkTypeMap(userId) {
  const employees = await getDirectory(userId);
  return new Map(employees.map((employee) => [employee.name, employee.workType]));
}

function invalidateEmployees(userId) {
  return cache.invalidate(REPORTS_BUILT_FROM_EMPLOYEES, userId);
}

module.exports = {
  SECRET_FIELDS,
  ALLOWED_FILTERS,
  listEmployees,
  listEmployeePage,
  getDirectory,
  getRateMap,
  getWorkTypeMap,
  invalidateEmployees
};
