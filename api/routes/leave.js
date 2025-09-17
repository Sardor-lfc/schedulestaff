const express = require('express');
const LeaveModel = require('../models/leave');
const EmployeeModel = require('../models/employee');

const router = express.Router();

// Get all leave records
router.get('/', async (req, res) => {
  try {
    const leaves = await LeaveModel.find();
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
    });
    res.json(leave);
  } catch (error) {
    res.status(500).json({ error: 'Failed to create leave request' });
  }
});

// Update leave allowance for employee
router.put('/allowance/:employeeId', async (req, res) => {
  try {
    const { employeeId } = req.params;
    const { annualAllowance } = req.body;

    let leave = await LeaveModel.findOne({ employeeId });

    if (leave) {
      leave.annualAllowance = annualAllowance;
      await leave.save();
    } else {
      leave = await LeaveModel.create({
        employeeId,
        annualAllowance,
        usedDays: 0
      });
    }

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