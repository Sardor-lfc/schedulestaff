const express = require('express');
const LeaveModel = require('../models/leave');
const EmployeeModel = require('../models/employee');

const router = express.Router();

// Get all leave records
router.get('/', async (req, res) => {
  try {
    const leaves = await LeaveModel.find().populate('employeeId', 'name email position');
    res.json(leaves);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch leave records' });
  }
});

// Create leave request
router.post('/', async (req, res) => {
  try {
    const { employeeId, startDate, endDate, type, description } = req.body;
    const leave = await LeaveModel.create({
      employeeId,
      startDate,
      endDate,
      type,
      description,
      status: 'pending'
    });

    // Populate the employee data before returning
    const populatedLeave = await LeaveModel.findById(leave._id).populate('employeeId', 'name email position');
    res.json(populatedLeave);
  } catch (error) {
    res.status(500).json({ error: 'Failed to create leave request' });
  }
});

// Update leave allowance for employee
router.put('/allowance/:employeeId', async (req, res) => {
  try {
    const { employeeId } = req.params;
    const { annualAllowance } = req.body;

    // Update all leave records for this employee to have the same allowance
    await LeaveModel.updateMany(
      { employeeId },
      { annualAllowance }
    );

    // If no leave records exist, create one with just the allowance
    const existingLeave = await LeaveModel.findOne({ employeeId });
    if (!existingLeave) {
      await LeaveModel.create({
        employeeId,
        annualAllowance,
        usedDays: 0
      });
    }

    // Return updated allowance info
    const leave = await LeaveModel.findOne({ employeeId }).populate('employeeId', 'name email position');
    res.json(leave);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update allowance' });
  }
});

// Delete leave record
router.delete('/:leaveId', async (req, res) => {
  try {
    const { leaveId } = req.params;
    await LeaveModel.findByIdAndDelete(leaveId);
    res.json({ message: 'Leave record deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete leave record' });
  }
});

// Approve leave request
router.put('/approve/:leaveId', async (req, res) => {
  try {
    const { leaveId } = req.params;
    const { approvedBy } = req.body;

    const leave = await LeaveModel.findByIdAndUpdate(
      leaveId,
      {
        status: 'approved',
        approvedBy,
        approvedAt: new Date()
      },
      { new: true }
    ).populate('employeeId', 'name email position');

    if (!leave) {
      return res.status(404).json({ error: 'Leave request not found' });
    }

    res.json(leave);
  } catch (error) {
    res.status(500).json({ error: 'Failed to approve leave request' });
  }
});

// Reject leave request
router.put('/reject/:leaveId', async (req, res) => {
  try {
    const { leaveId } = req.params;
    const { approvedBy, rejectionReason } = req.body;

    const leave = await LeaveModel.findByIdAndUpdate(
      leaveId,
      {
        status: 'rejected',
        approvedBy,
        approvedAt: new Date(),
        rejectionReason
      },
      { new: true }
    ).populate('employeeId', 'name email position');

    if (!leave) {
      return res.status(404).json({ error: 'Leave request not found' });
    }

    res.json(leave);
  } catch (error) {
    res.status(500).json({ error: 'Failed to reject leave request' });
  }
});

// Get pending leave requests
router.get('/pending', async (req, res) => {
  try {
    const pendingLeaves = await LeaveModel.find({ status: 'pending' })
      .populate('employeeId', 'name email position');
    res.json(pendingLeaves);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch pending leave requests' });
  }
});

// Get employee allowances and usage summary
router.get('/summary', async (req, res) => {
  try {
    const employees = await EmployeeModel.find({}, '_id name position email');
    const summary = [];

    for (const employee of employees) {
      // Get allowance (from any leave record for this employee)
      const allowanceRecord = await LeaveModel.findOne({ employeeId: employee._id });
      const annualAllowance = allowanceRecord?.annualAllowance || 0;

      // Calculate used days from approved leave requests
      const approvedLeaves = await LeaveModel.find({
        employeeId: employee._id,
        status: 'approved',
        startDate: { $exists: true },
        endDate: { $exists: true }
      });

      let usedDays = 0;
      approvedLeaves.forEach(leave => {
        if (leave.startDate && leave.endDate) {
          const start = new Date(leave.startDate);
          const end = new Date(leave.endDate);
          const days = Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)) + 1;
          usedDays += days;
        }
      });

      summary.push({
        employeeId: employee._id,
        employeeName: employee.name,
        employeePosition: employee.position,
        employeeEmail: employee.email,
        annualAllowance,
        usedDays,
        remainingDays: annualAllowance - usedDays
      });
    }

    res.json(summary);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch leave summary' });
  }
});

// Debug route - get leave records with populated employee data
router.get('/debug', async (req, res) => {
  try {
    const leaves = await LeaveModel.find().populate('employeeId');
    res.json(leaves);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch leave records' });
  }
});

module.exports = router;