const createRouter = require('../utils/createRouter');
const AuditLogModel = require('../models/auditLog');
const { authenticateToken } = require('../middleware/auth');
const { requireCapability } = require('../middleware/rbac');

const router = createRouter();

router.use(authenticateToken);
router.use(requireCapability('hr.access'));

// list audit entries for the logged-in account, newest first.
// optional filters: entityType, entityId, action, and a limit (default 100).
router.get('/', async (req, res) => {
  const { entityType, entityId, action, limit } = req.query;

  const query = { userId: req.user.id };
  if (entityType) query.entityType = entityType;
  if (entityId) query.entityId = entityId;
  if (action) query.action = action;

  const logs = await AuditLogModel.find(query)
    .sort({ createdAt: -1 })
    .limit(Math.min(Number(limit) || 100, 500));

  res.json(logs);
});

module.exports = router;
