const LeaveModel = require('../models/leave');
const EmployeeModel = require('../models/employee');
const { notifyLeaveRequested } = require('./notificationFeed');
const { invalidateLeave } = require('./scheduleCache');
const { HttpError } = require('../utils/httpError');
const {
  createUserScopedRecord,
  updateUserScopedRecord,
  deleteUserScopedRecord
} = require('../middleware/userScoping');

const EMPLOYEE_FIELDS = 'name email position';
const MAX_MY_LEAVE_ROWS = 50;

function withEmployee(query, userId) {
  return query.populate({ path: 'employeeId', select: EMPLOYEE_FIELDS, match: { userId } });
}

async function findOwnEmployee(userId, employeeId, message) {
  const employee = await EmployeeModel.findOne({ _id: employeeId, userId });
  if (!employee) throw new HttpError(403, message);
  return employee;
}

async function listLeaves(userId, { skip, limit }) {
  const employeeIds = await EmployeeModel.find({ userId }).distinct('_id');
  const filter = { userId, employeeId: { $in: employeeIds } };

  const [items, total] = await Promise.all([
    LeaveModel.find(filter)
      .sort({ startDate: -1, _id: -1 })
      .skip(skip)
      .limit(limit)
      .populate({ path: 'employeeId', select: EMPLOYEE_FIELDS })
      .lean(),
    LeaveModel.countDocuments(filter)
  ]);

  return { items, total };
}

async function createLeave(userId, { employeeId, startDate, endDate, type, description }) {
  const employee = await findOwnEmployee(userId, employeeId, 'Employee not found or does not belong to you');

  const leave = await createUserScopedRecord(LeaveModel, userId, {
    employeeId,
    startDate,
    endDate,
    type,
    description,
    status: 'pending',
    userId
  });
  await invalidateLeave(userId);

  const from = startDate ? ` from ${new Date(startDate).toISOString().split('T')[0]}` : '';
  notifyLeaveRequested(userId, leave._id, `${employee.name} requested ${type || 'leave'}${from}.`);

  return withEmployee(LeaveModel.findById(leave._id), userId);
}

async function setAllowance(userId, employeeId, annualAllowance) {
  await findOwnEmployee(userId, employeeId, 'Employee not found or does not belong to you');

  await LeaveModel.updateMany({ employeeId, userId }, { annualAllowance });

  const existing = await LeaveModel.findOne({ employeeId, userId });
  if (!existing) {
    await createUserScopedRecord(LeaveModel, userId, { employeeId, annualAllowance, usedDays: 0 });
  }

  await invalidateLeave(userId);
  return withEmployee(LeaveModel.findOne({ employeeId, userId }), userId);
}

async function deleteLeave(userId, leaveId) {
  await deleteUserScopedRecord(LeaveModel, userId, leaveId);
  await invalidateLeave(userId);
}

async function decideLeave(userId, leaveId, { status, approvedBy, rejectionReason }) {
  const update = { status, approvedAt: new Date() };
  if (status === 'rejected') update.rejectionReason = rejectionReason;

  if (approvedBy) {
    await findOwnEmployee(userId, approvedBy, 'Approver employee not found or does not belong to you');
    update.approvedBy = approvedBy;
  }

  const leave = await updateUserScopedRecord(LeaveModel, userId, leaveId, update);
  await invalidateLeave(userId);

  return withEmployee(LeaveModel.findById(leave._id), userId);
}

async function listPending(userId) {
  const pending = await withEmployee(LeaveModel.find({ status: 'pending', userId }), userId).lean();
  return pending.filter((leave) => leave.employeeId !== null);
}

async function buildLeaveSummary(userId) {
  const employees = await EmployeeModel.find({ userId }, '_id name position email').lean();
  const leaves = await LeaveModel.find({ userId })
    .select('employeeId annualAllowance status startDate endDate')
    .lean();

  const allowanceByEmployee = new Map();
  const usedDaysByEmployee = new Map();

  for (const leave of leaves) {
    const key = String(leave.employeeId);

    if (!allowanceByEmployee.has(key)) {
      allowanceByEmployee.set(key, leave.annualAllowance || 0);
    }

    if (leave.status !== 'approved' || !leave.startDate || !leave.endDate) continue;

    const start = new Date(leave.startDate);
    const end = new Date(leave.endDate);
    const days = Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)) + 1;
    usedDaysByEmployee.set(key, (usedDaysByEmployee.get(key) || 0) + days);
  }

  return employees.map((employee) => {
    const key = String(employee._id);
    const annualAllowance = allowanceByEmployee.get(key) || 0;
    const usedDays = usedDaysByEmployee.get(key) || 0;

    return {
      employeeId: employee._id,
      employeeName: employee.name,
      employeePosition: employee.position,
      employeeEmail: employee.email,
      annualAllowance,
      usedDays,
      remainingDays: annualAllowance - usedDays
    };
  });
}

function listMyLeave(ownerId, employee) {
  return LeaveModel.find({
    userId: ownerId,
    employeeId: employee._id,
    startDate: { $ne: null }
  })
    .sort({ startDate: -1 })
    .limit(MAX_MY_LEAVE_ROWS)
    .select('startDate endDate type description status rejectionReason createdAt')
    .lean();
}

async function requestMyLeave(ownerId, employee, { startDate, endDate, type, description }) {
  const clash = await LeaveModel.findOne({
    userId: ownerId,
    employeeId: employee._id,
    status: { $in: ['pending', 'approved'] },
    startDate: { $lte: new Date(`${endDate}T23:59:59Z`) },
    endDate: { $gte: new Date(`${startDate}T00:00:00Z`) }
  });

  if (clash) {
    throw new HttpError(409, 'You already have time off booked or waiting over those dates');
  }

  const leave = await LeaveModel.create({
    userId: ownerId,
    employeeId: employee._id,
    startDate: new Date(`${startDate}T00:00:00Z`),
    endDate: new Date(`${endDate}T00:00:00Z`),
    type,
    description: String(description || '').slice(0, 500),
    status: 'pending'
  });

  await invalidateLeave(ownerId);
  notifyLeaveRequested(ownerId, leave._id, `${employee.name} requested ${type} from ${startDate} to ${endDate}.`);

  return leave;
}

async function withdrawMyLeave(ownerId, employee, leaveId) {
  const leave = await LeaveModel.findOneAndDelete({
    _id: leaveId,
    userId: ownerId,
    employeeId: employee._id,
    status: 'pending'
  });

  if (!leave) {
    throw new HttpError(404, 'That request is not yours, or your manager has already decided on it');
  }

  await invalidateLeave(ownerId);
}

module.exports = {
  listLeaves,
  createLeave,
  setAllowance,
  deleteLeave,
  decideLeave,
  listPending,
  buildLeaveSummary,
  listMyLeave,
  requestMyLeave,
  withdrawMyLeave
};
