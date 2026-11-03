const createRouter = require('../utils/createRouter');
const OnboardingModel = require('../models/onboarding');
const EmployeeModel = require('../models/employee');
const { authenticateToken } = require('../middleware/auth');
const { requireCapability } = require('../middleware/rbac');
const { HttpError } = require('../utils/httpError');

const router = createRouter();

router.use(authenticateToken);
router.use(requireCapability('hr.access'));

// what a new hire's checklist starts with. grouped by category for the UI.
const DEFAULT_ITEMS = [
  { title: 'Sign employment contract', category: 'Paperwork' },
  { title: 'Collect ID and tax documents', category: 'Paperwork' },
  { title: 'Add emergency contact details', category: 'Paperwork' },
  { title: 'Set up work email and accounts', category: 'IT & Access' },
  { title: 'Issue building access / keys', category: 'IT & Access' },
  { title: 'Assign equipment (laptop, uniform, etc.)', category: 'IT & Access' },
  { title: 'Intro meeting with the team', category: 'People' },
  { title: 'Assign an onboarding buddy', category: 'People' },
  { title: 'Walk through the schedule and shift tools', category: 'Training' },
  { title: 'Health & safety briefing', category: 'Training' }
];

function withProgress(doc) {
  const items = doc.items || [];
  const done = items.filter(i => i.done).length;
  return {
    ...doc.toObject(),
    progress: { done, total: items.length, percent: items.length ? Math.round((done / items.length) * 100) : 0 }
  };
}

// all checklists for this account, with progress rolled up
router.get('/', async (req, res) => {
  const lists = await OnboardingModel.find({ userId: req.user.id }).sort({ updatedAt: -1 });
  res.json(lists.map(withProgress));
});

// start a checklist from the default items. returns the existing one if there
// already is one, so the button is safe to press twice.
router.post('/', async (req, res) => {
  const { employeeId } = req.body;
  const employee = await EmployeeModel.findOne({ _id: employeeId, userId: req.user.id });
  if (!employee) {
    throw new HttpError(403, 'Employee not found or does not belong to you');
  }

  const existing = await OnboardingModel.findOne({ userId: req.user.id, employeeId });
  if (existing) return res.json(withProgress(existing));

  const list = await OnboardingModel.create({
    userId: req.user.id,
    employeeId,
    employeeName: employee.name,
    items: DEFAULT_ITEMS.map(i => ({ ...i, done: false, completedAt: null }))
  });

  res.status(201).json(withProgress(list));
});

// tick a single item on or off by its position in the list
router.put('/:id/item/:index', async (req, res) => {
  const list = await OnboardingModel.findOne({ _id: req.params.id, userId: req.user.id });
  if (!list) throw new HttpError(404, 'Checklist not found');

  const index = Number(req.params.index);
  if (!list.items[index]) throw new HttpError(400, 'Item not found');

  const done = !!req.body.done;
  list.items[index].done = done;
  list.items[index].completedAt = done ? new Date() : null;
  await list.save();

  res.json(withProgress(list));
});

// add a custom task to an existing checklist
router.post('/:id/item', async (req, res) => {
  const { title, category } = req.body;
  if (!title) throw new HttpError(400, 'A task title is required');

  const list = await OnboardingModel.findOne({ _id: req.params.id, userId: req.user.id });
  if (!list) throw new HttpError(404, 'Checklist not found');

  list.items.push({ title, category: category || 'General', done: false, completedAt: null });
  await list.save();

  res.status(201).json(withProgress(list));
});

router.delete('/:id', async (req, res) => {
  const removed = await OnboardingModel.findOneAndDelete({ _id: req.params.id, userId: req.user.id });
  if (!removed) throw new HttpError(404, 'Checklist not found');
  res.json({ message: 'Checklist removed' });
});

module.exports = router;
