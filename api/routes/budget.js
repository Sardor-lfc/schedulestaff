const createRouter = require('../utils/createRouter');
const { z } = require('zod');
const DepartmentBudgetModel = require('../models/departmentBudget');
const { authenticateToken } = require('../middleware/auth');
const { requireCapability } = require('../middleware/rbac');
const { departmentSpend } = require('../services/departmentBudget');
const { HttpError } = require('../utils/httpError');
const validate = require('../middleware/validate');

const router = createRouter();

const budgetSchema = z.object({
  department: z.string().trim().min(1, 'is required'),
  period: z.string().regex(/^\d{4}-\d{2}$/, 'must be a month like 2026-01'),
  budgetAmount: z.coerce.number().min(0, 'cannot be negative').optional().default(0),
  notes: z.string().max(500).optional().default('')
});

router.use(authenticateToken);
router.use(requireCapability('hr.access'));

// budgets vs actual for a month. merges set budgets with every department that
// has staff, so a department with no budget still shows up (spend, budget 0).
router.get('/', async (req, res) => {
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
});

// set a department's budget for a month. upsert keeps it to one row per
// department/month, so the client doesn't need to know if it exists.
router.post('/', validate(budgetSchema), async (req, res) => {
  const { department, period, budgetAmount, notes } = req.body;

  const budget = await DepartmentBudgetModel.findOneAndUpdate(
    { userId: req.user.id, department, period },
    { budgetAmount, notes },
    { new: true, upsert: true, setDefaultsOnInsert: true }
  );

  res.json(budget);
});

router.delete('/:id', async (req, res) => {
  const removed = await DepartmentBudgetModel.findOneAndDelete({
    _id: req.params.id,
    userId: req.user.id
  });
  if (!removed) throw new HttpError(404, 'Budget not found');
  res.json({ message: 'Budget removed' });
});

module.exports = router;
