const createRouter = require('../utils/createRouter');
const { z } = require('zod');
const ShiftModel = require('../models/shift');
const EmployeeModel = require('../models/employee');
const SwapRequestModel = require('../models/swapRequest');
const { authenticateToken } = require('../middleware/auth');
const { requireCapability } = require('../middleware/rbac');
const { openSwap, assignReplacement, findReplacements } = require('../services/swaps');
const { createOpenShift, claim, cancelOpenShift } = require('../services/openShifts');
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

// list swap requests, newest first. ?status=open filters to one state,
// ?kind=open to just the shifts nobody is on yet.
router.get('/', async (req, res) => {
  const { status, kind } = req.query;
  const filter = { userId: req.user.id };
  if (status) filter.status = status;
  if (kind) filter.kind = kind;

  const requests = await SwapRequestModel.find(filter).sort({ createdAt: -1 });
  const offers = await summarizeByRequest(req.user.id, requests.map((r) => r._id));

  res.json(requests.map((request) => ({
    ...request.toObject(),
    offers: offers[String(request._id)] || null
  })));
});

// post a shift nobody is on. managers only, since it creates a shift.
router.post('/open', requireCapability('schedule.manage'), async (req, res) => {
  const { date, time, timeEnd, company, position, notes } = req.body;
  if (!date || !time || !timeEnd || !company) {
    throw new HttpError(400, 'date, time, timeEnd and company are required');
  }
  if (timeEnd <= time) {
    throw new HttpError(400, 'The shift has to end after it starts');
  }

  const { request } = await createOpenShift(req.user.id, {
    date, time, timeEnd, company, position, notes
  });

  const offers = await startOffers(req.user.id, request);

  publishBoardUpdate(req.user.id);
  await invalidateShifts(req.user.id);
  res.status(201).json({ ...request.toObject(), offersSent: offers.sent });
});

// hand up for an open shift or a swap. it isn't theirs until a manager runs /assign.
router.post('/:id/claim', async (req, res) => {
  const { employeeId } = req.body;
  if (!employeeId) throw new HttpError(400, 'employeeId is required');

  const request = await SwapRequestModel.findOne({ _id: req.params.id, userId: req.user.id });
  if (!request) throw new HttpError(404, 'Request not found');

  const employee = await EmployeeModel.findOne({ _id: employeeId, userId: req.user.id });
  if (!employee) throw new HttpError(404, 'Employee not found');

  const result = await claim(request, employee);
  if (result.error) throw new HttpError(409, result.error);

  publishBoardUpdate(req.user.id);
  await invalidateShifts(req.user.id);
  res.json({ message: `${employee.name} claimed this shift. Confirm it to make it theirs.`, request: result.request });
});

router.get('/stats', async (req, res) => {
  const userId = req.user.id;
  const [open, claimed, filled, openShifts] = await Promise.all([
    SwapRequestModel.countDocuments({ userId, status: 'open' }),
    SwapRequestModel.countDocuments({ userId, status: 'claimed' }),
    SwapRequestModel.countDocuments({ userId, status: 'filled' }),
    SwapRequestModel.countDocuments({ userId, kind: 'open', status: 'open' })
  ]);
  res.json({ open, claimed, filled, openShifts });
});

// open a swap for one of the user's shifts
router.post('/', validate(swapSchema), async (req, res) => {
  const { shiftId, reason } = req.body;

  const shift = await ShiftModel.findOne({ _id: shiftId, userId: req.user.id });
  if (!shift) throw new HttpError(404, 'Shift not found');
  if (!shift.publishedAt) {
    throw new HttpError(409, 'This shift is still a draft. Publish the schedule before putting it up for cover.');
  }

  const existing = await SwapRequestModel.findOne({
    shiftId,
    userId: req.user.id,
    status: { $in: ['open', 'claimed'] }
  });
  if (existing) {
    throw new HttpError(409, 'This shift already has an open swap request.');
  }

  const request = await openSwap(req.user.id, shift, reason);
  const offers = await startOffers(req.user.id, request);

  publishBoardUpdate(req.user.id);
  await invalidateShifts(req.user.id);
  res.status(201).json({ ...request.toObject(), offersSent: offers.sent });
});

// re-run the candidate search in case availability changed
router.post('/:id/refresh', async (req, res) => {
  const request = await SwapRequestModel.findOne({ _id: req.params.id, userId: req.user.id });
  if (!request) throw new HttpError(404, 'Swap request not found');

  const candidates = await findReplacements(req.user.id, {
    date: request.date,
    time: request.time,
    timeEnd: request.timeEnd,
    position: request.position
  }, request.requestedByName);

  request.candidates = candidates.slice(0, 5);
  await request.save();
  await invalidateShifts(req.user.id);
  res.json(request);
});

// manager picks who covers the shift
router.post('/:id/assign', async (req, res) => {
  const { employeeId } = req.body;
  if (!employeeId) throw new HttpError(400, 'employeeId is required');

  const request = await SwapRequestModel.findOne({ _id: req.params.id, userId: req.user.id });
  if (!request) throw new HttpError(404, 'Swap request not found');
  if (request.status === 'filled' || request.status === 'cancelled') {
    throw new HttpError(409, `This swap is already ${request.status}.`);
  }

  const employee = await EmployeeModel.findOne({ _id: employeeId, userId: req.user.id });
  if (!employee) throw new HttpError(404, 'Employee not found');

  const result = await assignReplacement(req.user.id, request, employee);
  if (result.error) throw new HttpError(409, result.error);

  await withdrawForRequest(request._id);

  publishBoardUpdate(req.user.id);
  await invalidateShifts(req.user.id);
  res.json({ message: `Shift reassigned to ${employee.name}.`, request, shift: result.shift });
});

// a cancelled swap goes back to whoever had it. a cancelled open shift is deleted,
// there's nobody to hand it back to.
router.post('/:id/cancel', async (req, res) => {
  const request = await SwapRequestModel.findOne({ _id: req.params.id, userId: req.user.id });
  if (!request) throw new HttpError(404, 'Request not found');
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

  request.status = 'cancelled';
  await request.save();

  // clear the flag on the shift
  await ShiftModel.updateOne(
    { _id: request.shiftId, userId: req.user.id },
    { swapRequested: false }
  );

  publishBoardUpdate(req.user.id);
  await invalidateShifts(req.user.id);
  res.json({ message: 'Swap request cancelled.', request });
});

module.exports = router;
