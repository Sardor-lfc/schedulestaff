const express = require('express');
const DepartmentBudgetModel = require('../models/departmentBudget');
const { authenticateToken } = require('../middleware/auth');
const { requireCapability } = require('../middleware/rbac');
const { departmentSpend } = require('../services/departmentBudget');

const router = express.Router();

router.use(authenticateToken);
router.use(requireCapability('hr.access'));

// budgets vs actual for a month. merges set budgets with every department that
// has staff, so a department with no budget still shows up (spend, budget 0).
router.get('/', async (req, res) => {
  try {
    const period = req.query.period || new Date().toISOString().slice(0, 7);

    const [budgets, spend] = await Promise.all([
      DepartmentBudgetModel.find({ userId: req.user.id, period }),
      departmentSpend(req.user.id, period)
    ]);

    const budgetByDept = new Map(budgets.map(b => [b.department, b]));
    const departments = new Set([...budgetByDept.keys(), ...Object.keys(spend)]);

    const rows = [...departments].map(dept => {
      const budget = budgetByDept.get(dept);
      const actual = spend[dept]?.total || 0;
      const budgetAmount = budget?.budgetAmount || 0;
      return {
        _id: budget?._id || null,
        department: dept,
        period,
        budgetAmount,
        notes: budget?.notes || '',
        actual,
        remaining: budgetAmount - actual,
        headcount: spend[dept]?.headcount || 0,
        overBudget: budgetAmount > 0 && actual > budgetAmount,
        usedPercent: budgetAmount > 0 ? Math.round((actual / budgetAmount) * 100) : 0
      };
    }).sort((a, b) => b.actual - a.actual);

    res.json(rows);
  } catch (error) {
    console.error('Get budgets error:', error);
    res.status(500).json({ error: 'Failed to fetch budgets' });
  }
});

// set a department's budget for a month. upsert keeps it to one row per
// department/month, so the client doesn't need to know if it exists.
router.post('/', async (req, res) => {
  try {
    const { department, period, budgetAmount, notes } = req.body;
    if (!department || !period) {
      return res.status(400).json({ error: 'Department and period are required' });
    }

    const budget = await DepartmentBudgetModel.findOneAndUpdate(
      { userId: req.user.id, department, period },
      { budgetAmount: Number(budgetAmount) || 0, notes: notes || '' },
      { new: true, upsert: true, setDefaultsOnInsert: true }
    );

    res.json(budget);
  } catch (error) {
    console.error('Save budget error:', error);
    res.status(500).json({ error: 'Failed to save budget' });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    const removed = await DepartmentBudgetModel.findOneAndDelete({
      _id: req.params.id,
      userId: req.user.id
    });
    if (!removed) return res.status(404).json({ error: 'Budget not found' });
    res.json({ message: 'Budget removed' });
  } catch (error) {
    console.error('Delete budget error:', error);
    res.status(500).json({ error: 'Failed to delete budget' });
  }
});

module.exports = router;
