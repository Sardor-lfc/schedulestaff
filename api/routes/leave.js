const createRouter = require('../utils/createRouter');
const { z } = require('zod');
const LeaveModel = require('../models/leave');
const EmployeeModel = require('../models/employee');
const { createNotification } = require('../services/notificationFeed');
const { invalidateLeave } = require('../services/scheduleCache');
const cache = require('../services/cache');
const { authenticateToken } = require('../middleware/auth');
const { HttpError } = require('../utils/httpError');
const { readPage, sendPage } = require('../utils/pagination');
const validate = require('../middleware/validate');
const schemas = require('../utils/schemas');
const {
  checkOwnership,
  getUserScopedData,
  createUserScopedRecord,
  updateUserScopedRecord,
  deleteUserScopedRecord
} = require('../middleware/userScoping');

const router = createRouter();

const createLeaveSchema = z.object({
  employeeId: schemas.objectId,
  startDate: z.coerce.date(),
  endDate: z.coerce.date(),
  type: z.string().max(50).optional(),
  description: z.string().max(1000).optional()
}).refine((leave) => leave.endDate >= leave.startDate, {
  message: 'must be on or after startDate',
  path: ['endDate']
});

const rejectLeaveSchema = z.object({
  approvedBy: schemas.objectId.optional(),
  rejectionReason: z.string().max(500).optional()
});

// Apply authentication to all routes
router.use(authenticateToken);

router.get('/', async (req, res) => {
  const { page, limit, skip } = readPage(req.query);

  const employeeIds = await EmployeeModel.find({ userId: req.user.id }).distinct('_id');
  const filter = { userId: req.user.id, employeeId: { $in: employeeIds } };

  const [leaves, total] = await Promise.all([
    LeaveModel.find(filter)
      .sort({ startDate: -1, _id: -1 })
      .skip(skip)
      .limit(limit)
      .populate({ path: 'employeeId', select: 'name email position' })
      .lean(),
    LeaveModel.countDocuments(filter)
  ]);

  sendPage(res, leaves, { page, limit, total });
});

// Create leave request
router.post('/', validate(createLeaveSchema), async (req, res) => {
  const { employeeId, startDate, endDate, type, description } = req.body;

  // Verify that the employee belongs to the user
  const employee = await EmployeeModel.findOne({ _id: employeeId, userId: req.user.id });
  if (!employee) {
    throw new HttpError(403, 'Employee not found or does not belong to you');
  }

  const leaveData = {
    employeeId,
    startDate,
    endDate,
    type,
    description,
    status: 'pending',
    userId: req.user.id
  };

  const leave = await createUserScopedRecord(LeaveModel, req.user.id, leaveData);
  await invalidateLeave(req.user.id);

  // ping the manager's feed. a feed failure shouldn't block the request.
  createNotification({
    userId: req.user.id,
    type: 'leave_request',
    title: 'New leave request',
    message: `${employee.name} requested ${type || 'leave'}${startDate ? ` from ${new Date(startDate).toISOString().split('T')[0]}` : ''}.`,
    relatedType: 'leave',
    relatedId: leave._id
  }).catch(err => console.error('[notify] leave request notification failed:', err.message));

  // Populate the employee data before returning
  const populatedLeave = await LeaveModel.findById(leave._id)
    .populate({
      path: 'employeeId',
      select: 'name email position',
      match: { userId: req.user.id }
    });
  res.status(201).json(populatedLeave);
});

// Update leave allowance for employee
router.put('/allowance/:employeeId', async (req, res) => {
  const { employeeId } = req.params;
  const { annualAllowance } = req.body;

  // Verify that the employee belongs to the user
  const employee = await EmployeeModel.findOne({ _id: employeeId, userId: req.user.id });
  if (!employee) {
    throw new HttpError(403, 'Employee not found or does not belong to you');
  }

  // Update all leave records for this employee to have the same allowance
  await LeaveModel.updateMany(
    { employeeId, userId: req.user.id },
    { annualAllowance }
  );

  // If no leave records exist, create one with just the allowance
  const existingLeave = await LeaveModel.findOne({ employeeId, userId: req.user.id });
  if (!existingLeave) {
    await createUserScopedRecord(LeaveModel, req.user.id, {
      employeeId,
      annualAllowance,
      usedDays: 0
    });
  }

  // Return updated allowance info
  await invalidateLeave(req.user.id);

  const leave = await LeaveModel.findOne({ employeeId, userId: req.user.id })
    .populate({
      path: 'employeeId',
      select: 'name email position',
      match: { userId: req.user.id }
    });
  res.json(leave);
});

// Delete leave record
router.delete('/:leaveId', checkOwnership('leave', 'leaveId'), async (req, res) => {
  const { leaveId } = req.params;
  await deleteUserScopedRecord(LeaveModel, req.user.id, leaveId);
  await invalidateLeave(req.user.id);
  res.json({ message: 'Leave record deleted successfully' });
});

// Approve leave request
router.put('/:leaveId/approve', checkOwnership('leave', 'leaveId'), async (req, res) => {
  const { leaveId } = req.params;
  const { approvedBy } = req.body;

  // Build update object
  const updateData = {
    status: 'approved',
    approvedAt: new Date()
  };

  // Only verify and add approvedBy if it's provided
  if (approvedBy) {
    const approver = await EmployeeModel.findOne({ _id: approvedBy, userId: req.user.id });
    if (!approver) {
      throw new HttpError(403, 'Approver employee not found or does not belong to you');
    }
    updateData.approvedBy = approvedBy;
  }

  const leave = await updateUserScopedRecord(
    LeaveModel,
    req.user.id,
    leaveId,
    updateData
  );

  await invalidateLeave(req.user.id);

  // Populate employee data
  const populatedLeave = await LeaveModel.findById(leave._id)
    .populate({
      path: 'employeeId',
      select: 'name email position',
      match: { userId: req.user.id }
    });

  res.json(populatedLeave);
});

// Reject leave request
router.put('/:leaveId/reject', checkOwnership('leave', 'leaveId'), validate(rejectLeaveSchema), async (req, res) => {
  const { leaveId } = req.params;
  const { approvedBy, rejectionReason } = req.body;

  // Build update object
  const updateData = {
    status: 'rejected',
    approvedAt: new Date(),
    rejectionReason
  };

  // Only verify and add approvedBy if it's provided
  if (approvedBy) {
    const approver = await EmployeeModel.findOne({ _id: approvedBy, userId: req.user.id });
    if (!approver) {
      throw new HttpError(403, 'Approver employee not found or does not belong to you');
    }
    updateData.approvedBy = approvedBy;
  }

  const leave = await updateUserScopedRecord(
    LeaveModel,
    req.user.id,
    leaveId,
    updateData
  );

  await invalidateLeave(req.user.id);

  // Populate employee data
  const populatedLeave = await LeaveModel.findById(leave._id)
    .populate({
      path: 'employeeId',
      select: 'name email position',
      match: { userId: req.user.id }
    });

  res.json(populatedLeave);
});

// Get pending leave requests (user-scoped)
router.get('/pending', async (req, res) => {
  const pendingLeaves = await LeaveModel.find({ status: 'pending', userId: req.user.id })
    .populate({
      path: 'employeeId',
      select: 'name email position',
      match: { userId: req.user.id }
    })
    .lean();
  res.json(pendingLeaves.filter(leave => leave.employeeId !== null));
});

// Get employee allowances and usage summary (user-scoped)
router.get('/summary', async (req, res) => {
  const summary = await cache.getOrSet(
    cache.key('leave', req.user.id, 'summary'),
    { ttl: cache.TTL.leave, tags: cache.tagsFor('leave', req.user.id) },
    () => buildLeaveSummary(req.user.id)
  );
  res.json(summary);
});

async function buildLeaveSummary(userId) {
  const employees = await EmployeeModel.find(
    { userId },
    '_id name position email'
  ).lean();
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

  return employees.map(employee => {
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

module.exports = router;