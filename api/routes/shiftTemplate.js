const express = require('express');
const ShiftTemplateModel = require('../models/shiftTemplate');
const { authenticateToken } = require('../middleware/auth');
const { requireCapability } = require('../middleware/rbac');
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

// anyone can view templates; only managers change them
router.use((req, res, next) => {
  if (req.method === 'GET') return next();
  return requireCapability('schedule.manage')(req, res, next);
});

// Get all shift templates for the authenticated user
router.get('/', async (req, res) => {
  try {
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
  } catch (error) {
    console.error('Get shift templates error:', error);
    res.status(500).json({ error: 'Failed to fetch shift templates' });
  }
});

// Create a new shift template
router.post('/', attachUserId, async (req, res) => {
  try {
    const {
      name, time, timeEnd, defaultEmployee, defaultCompany,
      description, tags, category
    } = req.body;

    // Validate required fields
    if (!name || !time || !timeEnd) {
      return res.status(400).json({
        error: 'Missing required fields: name, time, timeEnd'
      });
    }

    const templateData = {
      name,
      time,
      timeEnd,
      defaultEmployee: defaultEmployee || '',
      defaultCompany: defaultCompany || '',
      description: description || '',
      tags: tags || [],
      category: category || 'general',
      userId: req.user.id
    };

    const template = await createUserScopedRecord(ShiftTemplateModel, req.user.id, templateData);
    res.status(201).json(template);
  } catch (error) {
    console.error('Create shift template error:', error);
    if (error.code === 11000) {
      res.status(400).json({ error: 'Template name already exists' });
    } else {
      res.status(500).json({ error: 'Failed to create shift template' });
    }
  }
});

// Update a shift template
router.put('/:templateId', checkOwnership('shiftTemplate', 'templateId'), async (req, res) => {
  try {
    const { templateId } = req.params;
    const updateData = req.body;

    // Remove userId from update data to prevent tampering
    delete updateData.userId;

    const updatedTemplate = await updateUserScopedRecord(
      ShiftTemplateModel,
      req.user.id,
      templateId,
      updateData
    );

    res.json(updatedTemplate);
  } catch (error) {
    console.error('Update shift template error:', error);
    res.status(500).json({ error: 'Failed to update shift template' });
  }
});

// Delete a shift template
router.delete('/:templateId', checkOwnership('shiftTemplate', 'templateId'), async (req, res) => {
  try {
    const { templateId } = req.params;
    await deleteUserScopedRecord(ShiftTemplateModel, req.user.id, templateId);
    res.json({ message: 'Shift template deleted successfully' });
  } catch (error) {
    console.error('Delete shift template error:', error);
    res.status(500).json({ error: 'Failed to delete shift template' });
  }
});

// Get a specific shift template
router.get('/:templateId', checkOwnership('shiftTemplate', 'templateId'), async (req, res) => {
  try {
    res.json(req.resource);
  } catch (error) {
    console.error('Get shift template error:', error);
    res.status(500).json({ error: 'Failed to get shift template' });
  }
});

// Toggle template active status
router.patch('/:templateId/toggle', checkOwnership('shiftTemplate', 'templateId'), async (req, res) => {
  try {
    const { templateId } = req.params;
    const currentStatus = req.resource.isActive;

    const updatedTemplate = await updateUserScopedRecord(
      ShiftTemplateModel,
      req.user.id,
      templateId,
      { isActive: !currentStatus }
    );

    res.json(updatedTemplate);
  } catch (error) {
    console.error('Toggle template status error:', error);
    res.status(500).json({ error: 'Failed to toggle template status' });
  }
});

// Duplicate a shift template
router.post('/:templateId/duplicate', checkOwnership('shiftTemplate', 'templateId'), async (req, res) => {
  try {
    const { name } = req.body;

    if (!name) {
      return res.status(400).json({ error: 'New template name is required' });
    }

    const originalTemplate = req.resource.toObject();
    delete originalTemplate._id;
    delete originalTemplate.createdAt;
    delete originalTemplate.updatedAt;

    const duplicatedTemplate = {
      ...originalTemplate,
      name,
      userId: req.user.id
    };

    const newTemplate = await createUserScopedRecord(ShiftTemplateModel, req.user.id, duplicatedTemplate);
    res.status(201).json(newTemplate);
  } catch (error) {
    console.error('Duplicate shift template error:', error);
    if (error.code === 11000) {
      res.status(400).json({ error: 'Template name already exists' });
    } else {
      res.status(500).json({ error: 'Failed to duplicate shift template' });
    }
  }
});

module.exports = router;