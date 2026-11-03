const createRouter = require('../utils/createRouter');
const { authenticateToken } = require('../middleware/auth');
const { requireCapability } = require('../middleware/rbac');
const { score, train, getModelInfo } = require('../services/riskClient');
const { HttpError } = require('../utils/httpError');

const router = createRouter();

router.use(authenticateToken);
router.use(requireCapability('schedule.manage'));

function serviceError(error) {
  if (error.message.includes('ANALYTICS_URL')) {
    return new HttpError(503, 'Risk scoring is not switched on for this deployment');
  }
  return error;
}

router.get('/upcoming', async (req, res) => {
  const days = Number(req.query.days || 7);
  if (!Number.isInteger(days) || days < 1 || days > 31) {
    throw new HttpError(400, 'days must be a whole number between 1 and 31');
  }

  const result = await score(req.user.id, days).catch((error) => { throw serviceError(error); });
  res.json(result);
});

router.get('/model', async (req, res) => {
  const result = await getModelInfo(req.user.id).catch((error) => { throw serviceError(error); });
  res.json(result);
});

// the 3am cron normally does this. the button is for after a big import.
router.post('/train', async (req, res) => {
  const result = await train(req.user.id).catch((error) => { throw serviceError(error); });
  res.json(result);
});

module.exports = router;
