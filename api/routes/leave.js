const express = require('express');
const LeaveModel = require('../models/leave');
const EmployeeModel = require('../models/employee');
const { createNotification } = require('../services/notificationFeed');
const { invalidateLeave } = require('../services/scheduleCache');
const cache = require('../services/cache');
const { authenticateToken } = require('../middleware/auth');
const {
  attachUserId,
  checkOwnership,
  getUserScopedData,
  createUserScopedRecord,
  updateUserScopedRecord,
  deleteUserScopedRecord
} = require('../middleware/userScoping');

const router = express.Router();

// Apply authentication to all routes
router.use(authenticateToken);

// Get all leave records (user-scoped)
router.get('/', async (req, res) => {
  try {
    const leaves = await LeaveModel.find({ userId: req.user.id })
      .populate({
        path: 'employeeId',
        select: 'name email position',
        match: { userId: req.user.id }
      })
      .lean();
    res.json(leaves.filter(leave => leave.employeeId !== null));
  } catch (error) {
    console.error('Get leaves error:', error);
    res.status(500).json({ error: 'Failed to fetch leave records' });
  }
});

// Create leave request
router.post('/', attachUserId, async (req, res) => {
  try {
    const { employeeId, startDate, endDate, type, description } = req.body;

    // Verify that the employee belongs to the user
    const employee = await EmployeeModel.findOne({ _id: employeeId, userId: req.user.id });
    if (!employee) {
      return res.status(403).json({ error: 'Employee not found or does not belong to you' });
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
    res.json(populatedLeave);
  } catch (error) {
    console.error('Create leave error:', error);
    res.status(500).json({ error: 'Failed to create leave request' });
  }
});

// Update leave allowance for employee
router.put('/allowance/:employeeId', async (req, res) => {
  try {
    const { employeeId } = req.params;
    const { annualAllowance } = req.body;

    // Verify that the employee belongs to the user
    const employee = await EmployeeModel.findOne({ _id: employeeId, userId: req.user.id });
    if (!employee) {
      return res.status(403).json({ error: 'Employee not found or does not belong to you' });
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
  } catch (error) {
    console.error('Update allowance error:', error);
    res.status(500).json({ error: 'Failed to update allowance' });
  }
});

// Delete leave record
router.delete('/:leaveId', checkOwnership('leave', 'leaveId'), async (req, res) => {
  try {
    const { leaveId } = req.params;
    await deleteUserScopedRecord(LeaveModel, req.user.id, leaveId);
    await invalidateLeave(req.user.id);
    res.json({ message: 'Leave record deleted successfully' });
  } catch (error) {
    console.error('Delete leave error:', error);
    res.status(500).json({ error: 'Failed to delete leave record' });
  }
});

// Approve leave request
router.put('/approve/:leaveId', checkOwnership('leave', 'leaveId'), async (req, res) => {
  try {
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
        return res.status(403).json({ error: 'Approver employee not found or does not belong to you' });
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
  } catch (error) {
    console.error('Approve leave error:', error);
    res.status(500).json({ error: 'Failed to approve leave request' });
  }
});

// Reject leave request
router.put('/reject/:leaveId', checkOwnership('leave', 'leaveId'), async (req, res) => {
  try {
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
        return res.status(403).json({ error: 'Approver employee not found or does not belong to you' });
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
  } catch (error) {
    console.error('Reject leave error:', error);
    res.status(500).json({ error: 'Failed to reject leave request' });
  }
});

// Get pending leave requests (user-scoped)
router.get('/pending', async (req, res) => {
  try {
    const pendingLeaves = await LeaveModel.find({ status: 'pending', userId: req.user.id })
      .populate({
        path: 'employeeId',
        select: 'name email position',
        match: { userId: req.user.id }
      })
      .lean();
    res.json(pendingLeaves.filter(leave => leave.employeeId !== null));
  } catch (error) {
    console.error('Get pending leaves error:', error);
    res.status(500).json({ error: 'Failed to fetch pending leave requests' });
  }
});

// Get employee allowances and usage summary (user-scoped)
router.get('/summary', async (req, res) => {
  try {
    const summary = await cache.getOrSet(
      cache.key('leave', req.user.id, 'summary'),
      { ttl: cache.TTL.leave, tags: cache.tagsFor('leave', req.user.id) },
      () => buildLeaveSummary(req.user.id)
    );
    res.json(summary);
  } catch (error) {
    console.error('Get leave summary error:', error);
    res.status(500).json({ error: 'Failed to fetch leave summary' });
  }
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