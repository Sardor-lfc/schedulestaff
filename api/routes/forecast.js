const createRouter = require('../utils/createRouter');
const { authenticateToken } = require('../middleware/auth');
const { requireCapability } = require('../middleware/rbac');
const { getForecast, toSlots, defaultRange } = require('../services/forecastClient');
const { draftSchedule } = require('../services/optimizerClient');
const { HttpError } = require('../utils/httpError');
const { DATE_PATTERN } = require('../utils/schemas');

const router = createRouter();

router.use(authenticateToken);
router.use(requireCapability('schedule.manage'));

// python validates all this again, but a 422 from there surfaces here as a 500.
// checking first means the manager gets a sentence they can act on.
function readOptions(source) {
  const options = {};

  if (source.start || source.end) {
    if (!DATE_PATTERN.test(source.start || '') || !DATE_PATTERN.test(source.end || '')) {
      throw new HttpError(400, 'start and end must both be dates in YYYY-MM-DD form');
    }
    options.start = source.start;
    options.end = source.end;
  }

  if (source.weeks !== undefined) {
    const weeks = Number(source.weeks);
    if (!Number.isInteger(weeks) || weeks < 1 || weeks > 52) {
      throw new HttpError(400, 'weeks must be a whole number between 1 and 52');
    }
    options.weeks = weeks;
  }

  if (source.openFrom !== undefined || source.openTo !== undefined) {
    const openFrom = Number(source.openFrom ?? 0);
    const openTo = Number(source.openTo ?? 24);
    const valid = Number.isInteger(openFrom) && Number.isInteger(openTo) &&
      openFrom >= 0 && openTo <= 24 && openTo > openFrom;

    if (!valid) {
      throw new HttpError(400, 'openFrom and openTo must be whole hours between 0 and 24, with openTo later');
    }
    options.openFrom = openFrom;
    options.openTo = openTo;
  }

  if (source.country) options.country = String(source.country).slice(0, 2);

  if (source.safetyMargin !== undefined) {
    const margin = Number(source.safetyMargin);
    if (!(margin >= 0 && margin <= 1)) {
      throw new HttpError(400, 'safetyMargin must be between 0 and 1');
    }
    options.safetyMargin = margin;
  }

  if (source.minHeadcount !== undefined) {
    const min = Number(source.minHeadcount);
    if (!Number.isInteger(min) || min < 0 || min > 50) {
      throw new HttpError(400, 'minHeadcount must be a whole number between 0 and 50');
    }
    options.minHeadcount = min;
  }

  return options;
}

function serviceError(error) {
  if (error.message.includes('ANALYTICS_URL')) {
    return new HttpError(503, 'Forecasting is not switched on for this deployment');
  }
  return error;
}

router.get('/coverage', async (req, res) => {
  const options = readOptions(req.query);
  const forecast = await getForecast(req.user.id, options).catch((error) => { throw serviceError(error); });
  res.json(forecast);
});

router.post('/slots', async (req, res) => {
  const options = readOptions(req.body || {});
  const forecast = await getForecast(req.user.id, options).catch((error) => { throw serviceError(error); });
  const slots = toSlots(forecast.days, req.body?.position || '');

  res.json({
    range: forecast.range,
    source: forecast.source,
    warnings: forecast.warnings,
    budget: forecast.budget,
    slots
  });
});

// forecast, make slots, then hand them to the same autofill the bulk scheduler
// uses. nothing is saved, the draft comes back for review.
router.post('/draft', async (req, res) => {
  const options = readOptions(req.body || {});
  const forecast = await getForecast(req.user.id, options).catch((error) => { throw serviceError(error); });
  const slots = toSlots(forecast.days, req.body?.position || '');

  if (slots.length === 0) {
    return res.json({
      range: forecast.range,
      warnings: forecast.warnings.concat('The forecast came back empty, so there is nothing to fill.'),
      summary: { slots: 0, filled: 0, unfilled: 0 },
      assignments: [],
      unfilled: []
    });
  }

  const draft = await draftSchedule(req.user.id, slots, {
    assumeAvailableIfUnset: req.body?.assumeAvailableIfUnset === true
  });

  res.json({
    range: forecast.range,
    source: forecast.source,
    warnings: forecast.warnings,
    budget: forecast.budget,
    ...draft
  });
});

// so the date pickers don't have to work out next week themselves
router.get('/range', (req, res) => {
  res.json(defaultRange());
});

module.exports = router;
