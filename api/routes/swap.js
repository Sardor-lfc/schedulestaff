const createRouter = require('../utils/createRouter');
const { z } = require('zod');
const { authenticateToken } = require('../middleware/auth');
const { requireCapability } = require('../middleware/rbac');
const {
  assignReplacement,
  listSwaps,
  swapStats,
  findSwapRequest,
  findTeamMember,
  requestSwap,
  refreshCandidates,
  cancelSwap
} = require('../services/swaps');
const { createOpenShift, claim, cancelOpenShift } = require('../services/openShifts');
const { findJobSite } = require('../services/geofence');
const { publishBoardUpdate } = require('../services/boardEvents');
const {
  startOffers,
  withdrawForRequest,
  summarizeByRequest
} = require('../services/shiftOffers');

const { invalidateShifts } = require('../services/scheduleCache');
const { HttpError } = require('../utils/httpError');
const validate = require('../middleware/validate');
const schemas = require('../utils/schemas');

const router = createRouter();

const swapSchema = z.object({
  shiftId: schemas.objectId,
  reason: z.string().max(500).optional().default('')
});

router.use(authenticateToken);

router.get('/', async (req, res) => {
  const requests = await listSwaps(req.user.id, req.query);
  const offers = await summarizeByRequest(req.user.id, requests.map((r) => r._id));

  res.json(requests.map((request) => ({
    ...request.toObject(),
    offers: offers[String(request._id)] || null
  })));
});

router.post('/open', requireCapability('schedule.manage'), async (req, res) => {
  const { date, time, timeEnd, company, position, notes, locationId } = req.body;
  if (!date || !time || !timeEnd || !company) {
    throw new HttpError(400, 'date, time, timeEnd and company are required');
  }
  if (timeEnd <= time) {
    throw new HttpError(400, 'The shift has to end after it starts');
  }

  const site = locationId ? await findJobSite(req.user.id, company, locationId) : null;
  if (locationId && (!site || String(site.locationId) !== String(locationId))) {
    throw new HttpError(400, `That location does not belong to ${company}`);
  }

  const { request } = await createOpenShift(req.user.id, {
    date, time, timeEnd, company, position, notes,
    locationId: site ? site.locationId : null,
    locationName: site ? site.locationName : ''
  });

  const offers = await startOffers(req.user.id, request);

  publishBoardUpdate(req.user.id);
  await invalidateShifts(req.user.id);
  res.status(201).json({ ...request.toObject(), offersSent: offers.sent });
});

router.post('/:id/claim', async (req, res) => {
  const { employeeId } = req.body;
  if (!employeeId) throw new HttpError(400, 'employeeId is required');

  const request = await findSwapRequest(req.user.id, req.params.id, 'Request not found');
  const employee = await findTeamMember(req.user.id, employeeId);

  const result = await claim(request, employee);
  if (result.error) throw new HttpError(409, result.error);

  publishBoardUpdate(req.user.id);
  await invalidateShifts(req.user.id);
  res.json({ message: `${employee.name} claimed this shift. Confirm it to make it theirs.`, request: result.request });
});

router.get('/stats', async (req, res) => {
  res.json(await swapStats(req.user.id));
});

router.post('/', validate(swapSchema), async (req, res) => {
  const request = await requestSwap(req.user.id, req.body.shiftId, req.body.reason);
  const offers = await startOffers(req.user.id, request);

  publishBoardUpdate(req.user.id);
  await invalidateShifts(req.user.id);
  res.status(201).json({ ...request.toObject(), offersSent: offers.sent });
});

router.post('/:id/refresh', async (req, res) => {
  const request = await findSwapRequest(req.user.id, req.params.id, 'Swap request not found');
  res.json(await refreshCandidates(req.user.id, request));
});

router.post('/:id/assign', async (req, res) => {
  const { employeeId } = req.body;
  if (!employeeId) throw new HttpError(400, 'employeeId is required');

  const request = await findSwapRequest(req.user.id, req.params.id, 'Swap request not found');
  if (request.status === 'filled' || request.status === 'cancelled') {
    throw new HttpError(409, `This swap is already ${request.status}.`);
  }

  const employee = await findTeamMember(req.user.id, employeeId);

  const result = await assignReplacement(req.user.id, request, employee);
  if (result.error) throw new HttpError(409, result.error);

  await withdrawForRequest(request._id);

  publishBoardUpdate(req.user.id);
  await invalidateShifts(req.user.id);
  res.json({ message: `Shift reassigned to ${employee.name}.`, request, shift: result.shift });
});

router.post('/:id/cancel', async (req, res) => {
  const request = await findSwapRequest(req.user.id, req.params.id, 'Request not found');
  if (request.status === 'filled') {
    throw new HttpError(409, 'This one is already filled.');
  }

  await withdrawForRequest(request._id);

  if (request.kind === 'open') {
    await cancelOpenShift(req.user.id, request);
    publishBoardUpdate(req.user.id);
    await invalidateShifts(req.user.id);
    return res.json({ message: 'Open shift pulled from the schedule.', request });
  }

  await cancelSwap(req.user.id, request);
  publishBoardUpdate(req.user.id);
  res.json({ message: 'Swap request cancelled.', request });
});

module.exports = router;
