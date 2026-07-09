const express = require('express');
const OnboardingModel = require('../models/onboarding');
const EmployeeModel = require('../models/employee');
const { authenticateToken } = require('../middleware/auth');
const { requireCapability } = require('../middleware/rbac');

const router = express.Router();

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
  try {
    const lists = await OnboardingModel.find({ userId: req.user.id }).sort({ updatedAt: -1 });
    res.json(lists.map(withProgress));
  } catch (error) {
    console.error('Get onboarding lists error:', error);
    res.status(500).json({ error: 'Failed to fetch onboarding checklists' });
  }
});

// start a checklist from the default items. returns the existing one if there
// already is one, so the button is safe to press twice.
router.post('/', async (req, res) => {
  try {
    const { employeeId } = req.body;
    const employee = await EmployeeModel.findOne({ _id: employeeId, userId: req.user.id });
    if (!employee) {
      return res.status(403).json({ error: 'Employee not found or does not belong to you' });
    }

    const existing = await OnboardingModel.findOne({ userId: req.user.id, employeeId });
    if (existing) return res.json(withProgress(existing));

    const list = await OnboardingModel.create({
      userId: req.user.id,
      employeeId,
      employeeName: employee.name,
      items: DEFAULT_ITEMS.map(i => ({ ...i, done: false, completedAt: null }))
    });

    res.json(withProgress(list));
  } catch (error) {
    console.error('Create onboarding error:', error);
    res.status(500).json({ error: 'Failed to start onboarding checklist' });
  }
});

// tick a single item on or off by its position in the list
router.put('/:id/item/:index', async (req, res) => {
  try {
    const list = await OnboardingModel.findOne({ _id: req.params.id, userId: req.user.id });
    if (!list) return res.status(404).json({ error: 'Checklist not found' });

    const index = Number(req.params.index);
    if (!list.items[index]) return res.status(400).json({ error: 'Item not found' });

    const done = !!req.body.done;
    list.items[index].done = done;
    list.items[index].completedAt = done ? new Date() : null;
    await list.save();

    res.json(withProgress(list));
  } catch (error) {
    console.error('Toggle onboarding item error:', error);
    res.status(500).json({ error: 'Failed to update checklist item' });
  }
});

// add a custom task to an existing checklist
router.post('/:id/item', async (req, res) => {
  try {
    const { title, category } = req.body;
    if (!title) return res.status(400).json({ error: 'A task title is required' });

    const list = await OnboardingModel.findOne({ _id: req.params.id, userId: req.user.id });
    if (!list) return res.status(404).json({ error: 'Checklist not found' });

    list.items.push({ title, category: category || 'General', done: false, completedAt: null });
    await list.save();

    res.json(withProgress(list));
  } catch (error) {
    console.error('Add onboarding item error:', error);
    res.status(500).json({ error: 'Failed to add checklist item' });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    const removed = await OnboardingModel.findOneAndDelete({ _id: req.params.id, userId: req.user.id });
    if (!removed) return res.status(404).json({ error: 'Checklist not found' });
    res.json({ message: 'Checklist removed' });
  } catch (error) {
    console.error('Delete onboarding error:', error);
    res.status(500).json({ error: 'Failed to delete checklist' });
  }
});

module.exports = router;
