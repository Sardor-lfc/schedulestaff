const createRouter = require('../utils/createRouter');
const { authenticateToken } = require('../middleware/auth');
const { requireCapability } = require('../middleware/rbac');
const { getCoverageAlerts } = require('../services/coverageAlerts');

const router = createRouter();

router.use(authenticateToken, requireCapability('schedule.manage'));

router.get('/alerts', async (req, res) => {
  const { from, days } = req.query;

  const result = await getCoverageAlerts(req.user.id, {
    from: typeof from === 'string' && from ? from : undefined,
    days
  });

  res.json(result);
});

module.exports = router;
