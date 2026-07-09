const express = require('express');
const AuditLogModel = require('../models/auditLog');
const { authenticateToken } = require('../middleware/auth');
const { requireCapability } = require('../middleware/rbac');

const router = express.Router();

router.use(authenticateToken);
router.use(requireCapability('hr.access'));

// list audit entries for the logged-in account, newest first.
// optional filters: entityType, entityId, action, and a limit (default 100).
router.get('/', async (req, res) => {
  try {
    const { entityType, entityId, action, limit } = req.query;

    const query = { userId: req.user.id };
    if (entityType) query.entityType = entityType;
    if (entityId) query.entityId = entityId;
    if (action) query.action = action;

    const logs = await AuditLogModel.find(query)
      .sort({ createdAt: -1 })
      .limit(Math.min(Number(limit) || 100, 500));

    res.json(logs);
  } catch (error) {
    console.error('Get audit logs error:', error);
    res.status(500).json({ error: 'Failed to fetch audit logs' });
  }
});

module.exports = router;
