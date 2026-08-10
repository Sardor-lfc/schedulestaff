const express = require('express');
const { authenticateToken } = require('../middleware/auth');
const { requireCapability } = require('../middleware/rbac');
const { score, train, getModelInfo } = require('../services/riskClient');

const router = express.Router();

router.use(authenticateToken);
router.use(requireCapability('schedule.manage'));

// switched off and broken are different problems, so different codes
function fail(res, error, label) {
  if (error.message.includes('ANALYTICS_URL')) {
    return res.status(503).json({ error: 'Risk scoring is not switched on for this deployment' });
  }
  console.error(`${label}:`, error);
  return res.status(500).json({ error: 'Could not work out the risk scores' });
}

router.get('/upcoming', async (req, res) => {
  const days = Number(req.query.days || 7);
  if (!Number.isInteger(days) || days < 1 || days > 31) {
    return res.status(400).json({ error: 'days must be a whole number between 1 and 31' });
  }

  try {
    const result = await score(req.user.id, days);
    res.json(result);
  } catch (error) {
    fail(res, error, 'Risk scoring error');
  }
});

router.get('/model', async (req, res) => {
  try {
    const result = await getModelInfo(req.user.id);
    res.json(result);
  } catch (error) {
    fail(res, error, 'Risk model lookup error');
  }
});

// the 3am cron normally does this. the button is for after a big import.
router.post('/train', async (req, res) => {
  try {
    const result = await train(req.user.id);
    res.json(result);
  } catch (error) {
    fail(res, error, 'Risk training error');
  }
});

module.exports = router;
