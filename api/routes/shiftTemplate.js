const createRouter = require('../utils/createRouter');
const { z } = require('zod');
const ShiftTemplateModel = require('../models/shiftTemplate');
const { authenticateToken } = require('../middleware/auth');
const { requireCapability } = require('../middleware/rbac');
const {
  checkOwnership,
  getUserScopedData,
  createUserScopedRecord,
  updateUserScopedRecord,
  deleteUserScopedRecord
} = require('../middleware/userScoping');
const validate = require('../middleware/validate');
const schemas = require('../utils/schemas');

const router = createRouter();

const templateFields = {
  name: z.string().trim().min(1, 'is required').max(100),
  time: schemas.time,
  timeEnd: schemas.time,
  defaultEmployee: z.string().optional().default(''),
  defaultCompany: z.string().optional().default(''),
  description: z.string().max(1000).optional().default(''),
  tags: z.array(z.string().max(50)).max(20).optional().default([]),
  category: z.string().max(50).optional().default('general')
};

const createTemplateSchema = z.object(templateFields);

const updateTemplateSchema = z.object({
  ...templateFields,
  isActive: z.boolean()
}).partial();

const duplicateTemplateSchema = z.object({
  name: templateFields.name
});

// Apply authentication to all routes
router.use(authenticateToken);

// anyone can view templates; only managers change them
router.use((req, res, next) => {
  if (req.method === 'GET') return next();
  return requireCapability('schedule.manage')(req, res, next);
});

// Get all shift templates for the authenticated user
router.get('/', async (req, res) => {
  const { active, category } = req.query;

  let filter = { userId: req.user.id };

  if (active !== undefined) {
    filter.isActive = active === 'true';
  }

  if (category) {
    filter.category = category;
  }

  const templates = await getUserScopedData(ShiftTemplateModel, req.user.id, filter);
  res.json(templates);
});

router.post('/', validate(createTemplateSchema), async (req, res) => {
  const templateData = { ...req.body, userId: req.user.id };
  const template = await createUserScopedRecord(ShiftTemplateModel, req.user.id, templateData);
  res.status(201).json(template);
});

// Update a shift template
router.put('/:templateId', checkOwnership('shiftTemplate', 'templateId'), validate(updateTemplateSchema), async (req, res) => {
  const updatedTemplate = await updateUserScopedRecord(
    ShiftTemplateModel,
    req.user.id,
    req.params.templateId,
    req.body
  );

  res.json(updatedTemplate);
});

// Delete a shift template
router.delete('/:templateId', checkOwnership('shiftTemplate', 'templateId'), async (req, res) => {
  const { templateId } = req.params;
  await deleteUserScopedRecord(ShiftTemplateModel, req.user.id, templateId);
  res.json({ message: 'Shift template deleted successfully' });
});

// Get a specific shift template
router.get('/:templateId', checkOwnership('shiftTemplate', 'templateId'), async (req, res) => {
  res.json(req.resource);
});

// Toggle template active status
router.patch('/:templateId/toggle', checkOwnership('shiftTemplate', 'templateId'), async (req, res) => {
  const { templateId } = req.params;
  const currentStatus = req.resource.isActive;

  const updatedTemplate = await updateUserScopedRecord(
    ShiftTemplateModel,
    req.user.id,
    templateId,
    { isActive: !currentStatus }
  );

  res.json(updatedTemplate);
});

// Duplicate a shift template
router.post('/:templateId/duplicate', checkOwnership('shiftTemplate', 'templateId'), validate(duplicateTemplateSchema), async (req, res) => {
  const originalTemplate = req.resource.toObject();
  delete originalTemplate._id;
  delete originalTemplate.createdAt;
  delete originalTemplate.updatedAt;

  const duplicatedTemplate = {
    ...originalTemplate,
    name: req.body.name,
    userId: req.user.id
  };

  const newTemplate = await createUserScopedRecord(ShiftTemplateModel, req.user.id, duplicatedTemplate);
  res.status(201).json(newTemplate);
});

module.exports = router;
