const express = require('express');
const { authenticateToken } = require('../middleware/auth');
const { requireCapability } = require('../middleware/rbac');
const { getCoverageAlerts } = require('../services/coverageAlerts');

const router = express.Router();

router.use(authenticateToken, requireCapability('schedule.manage'));

router.get('/alerts', async (req, res) => {
  try {
    const { from, days } = req.query;

    const result = await getCoverageAlerts(req.user.id, {
      from: typeof from === 'string' && from ? from : undefined,
      days
    });

    res.json(result);
  } catch (error) {
    console.error('Coverage alerts error:', error);
    res.status(500).json({ error: 'Failed to check the schedule for problems' });
  }
});

module.exports = router;
