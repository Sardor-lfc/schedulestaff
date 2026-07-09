const express = require('express');
const SalaryChangeModel = require('../models/salaryChange');
const { authenticateToken } = require('../middleware/auth');
const { requireCapability } = require('../middleware/rbac');
const { checkOwnership } = require('../middleware/userScoping');
const { applySalaryChange } = require('../services/salaryHistory');

const router = express.Router();

router.use(authenticateToken);
router.use(requireCapability('hr.access'));

// full pay history for one employee, newest first
router.get('/:employeeId', checkOwnership('employee', 'employeeId'), async (req, res) => {
  try {
    const history = await SalaryChangeModel.find({
      userId: req.user.id,
      employeeId: req.params.employeeId
    }).sort({ effectiveDate: -1, createdAt: -1 });

    res.json(history);
  } catch (error) {
    console.error('Get salary history error:', error);
    res.status(500).json({ error: 'Failed to fetch salary history' });
  }
});

// set a new salary / hourly rate; updates the employee and logs it
router.put('/:employeeId', checkOwnership('employee', 'employeeId'), async (req, res) => {
  try {
    const { salary, hourlyRate, reason, effectiveDate } = req.body;
    const employee = req.resource;

    const rows = await applySalaryChange(req, employee, {
      salary,
      hourlyRate,
      reason,
      effectiveDate,
      source: 'manual'
    });

    if (rows.length === 0) {
      return res.status(400).json({ error: 'No change - the values match what is already on file' });
    }

    res.json({ employee, history: rows });
  } catch (error) {
    console.error('Update salary error:', error);
    res.status(500).json({ error: 'Failed to update salary' });
  }
});

module.exports = router;
