// employee self-service: my shifts, my timesheet, clocking in as myself.
// everything reads req.employee and req.ownerId, never a name from the client.

const createRouter = require('../utils/createRouter');
const { authenticateToken } = require('../middleware/auth');
const { requireEmployeeSelf } = require('../middleware/employeeContext');
const { myOffers, acceptOffer, declineOffer } = require('../services/shiftOffers');
const { ensureToken, rotateToken, feedUrl } = require('../services/calendarFeed');
const { publishBoardUpdate } = require('../services/boardEvents');
const { invalidateShifts } = require('../services/scheduleCache');
const { buildMyTimesheet } = require('../services/timesheets');
const { publishedShiftsFor, teamScheduleFor } = require('../services/shiftScheduling');
const { respondToShift } = require('../services/shiftConfirmation');
const { orgNow } = require('../services/orgClock');
const { getMyAvailability, saveMyAvailability } = require('../services/employeeAvailability');
const { listMyLeave, requestMyLeave, withdrawMyLeave } = require('../services/leave');
const {
  findLog,
  findStartableShift,
  shiftsForDay,
  checkCoords,
  clockIn,
  startBreak,
  endBreak,
  clockOut
} = require('../services/timeClock');
const cache = require('../services/cache');
const { buildWeekRangeForDate, addDays } = require('../utils/dateRange');
const { DATE_PATTERN } = require('../utils/schemas');
const { HttpError } = require('../utils/httpError');

const router = createRouter();

const LEAVE_TYPES = ['vacation', 'sick', 'personal'];

router.use(authenticateToken, requireEmployeeSelf);

router.get('/profile', (req, res) => {
  const e = req.employee;
  res.json({
    id: e._id,
    name: e.name,
    email: e.email || '',
    position: e.position || '',
    department: e.department || '',
    company: e.company || '',
    picture: e.picture || null,
    workType: e.workType || null,
    hireDate: e.hireDate || null,
    hourlyRate: e.hourlyRate ?? null
  });
});

router.get('/schedule', async (req, res) => {
  const from = req.query.from || (await orgNow(req.ownerId)).date;
  const to = req.query.to || addDays(from, 30);

  const shifts = await cache.getOrSet(
    cache.key('me', req.ownerId, 'schedule', String(req.employee._id), from, to),
    { ttl: cache.TTL.me, tags: cache.tagsFor('me', req.ownerId) },
    () => publishedShiftsFor(req.ownerId, req.employee, from, to)
  );

  res.json({ from, to, shifts });
});

// yes or no to a shift, same as texting back after a reminder
router.post('/shifts/:id/confirm', async (req, res) => {
  const shift = await respondToShift(req.ownerId, req.employee, req.params.id, 'confirmed');
  res.json({ message: 'Thanks, you are confirmed.', shift });
});

router.post('/shifts/:id/decline', async (req, res) => {
  const shift = await respondToShift(req.ownerId, req.employee, req.params.id, 'declined');
  res.json({ message: 'Got it. Your manager has been told and will find cover.', shift });
});

// who else is on, so people can see who they are working with and who to ask
// about a swap. defaults to the week the given day falls in.
router.get('/team', async (req, res) => {
  const anchor = req.query.date || (await orgNow(req.ownerId)).date;
  const { start, end } = buildWeekRangeForDate(anchor);

  const shifts = await cache.getOrSet(
    cache.key('me', req.ownerId, 'team', start),
    { ttl: cache.TTL.me, tags: cache.tagsFor('me', req.ownerId) },
    () => teamScheduleFor(req.ownerId, start, end)
  );

  res.json({ from: start, to: end, shifts });
});

router.get('/timesheet', async (req, res) => {
  const anchor = req.query.week || (await orgNow(req.ownerId)).date;
  const { start, end } = buildWeekRangeForDate(anchor);

  const sheet = await cache.getOrSet(
    cache.key('me', req.ownerId, 'timesheet', String(req.employee._id), start),
    { ttl: cache.TTL.me, tags: cache.tagsFor('me', req.ownerId) },
    () => buildMyTimesheet(req.ownerId, req.employee.name, start, end)
  );

  res.json(sheet);
});

router.get('/offers', async (req, res) => {
  const offers = await myOffers(req.employee);
  res.json({ offers });
});

router.post('/offers/:id/accept', async (req, res) => {
  const result = await acceptOffer(req.employee, req.params.id);
  if (result.error) throw new HttpError(409, result.error);

  await invalidateShifts(req.ownerId);
  publishBoardUpdate(req.ownerId);

  res.json({
    message: result.assigned
      ? 'The shift is yours, it is on your schedule now.'
      : 'Nice one. Your manager just has to confirm it.',
    offer: result.offer,
    assigned: result.assigned
  });
});

router.post('/offers/:id/decline', async (req, res) => {
  const result = await declineOffer(req.employee, req.params.id);
  if (result.error) throw new HttpError(409, result.error);

  await invalidateShifts(req.ownerId);
  res.json({ message: 'No problem, we will pass it on.', offer: result.offer });
});

router.get('/calendar', async (req, res) => {
  const token = await ensureToken(req.employee);
  res.json({ url: feedUrl(req, token) });
});

router.post('/calendar/rotate', async (req, res) => {
  const token = await rotateToken(req.employee);
  res.json({
    url: feedUrl(req, token),
    message: 'Old link is dead. Re-subscribe with the new one.'
  });
});

router.get('/availability', async (req, res) => {
  res.json({ days: await getMyAvailability(req.ownerId, req.employee) });
});

router.put('/availability', async (req, res) => {
  const days = await saveMyAvailability(req.ownerId, req.employee, req.body.days);
  res.json({ days });
});

router.get('/leave', async (req, res) => {
  const requests = await listMyLeave(req.ownerId, req.employee);
  res.json({ requests });
});

router.post('/leave', async (req, res) => {
  const { startDate, endDate, type } = req.body;

  if (!DATE_PATTERN.test(startDate || '') || !DATE_PATTERN.test(endDate || '')) {
    throw new HttpError(400, 'startDate and endDate must both be dates in YYYY-MM-DD form');
  }
  if (endDate < startDate) {
    throw new HttpError(400, 'The last day has to be on or after the first day');
  }
  if (!LEAVE_TYPES.includes(type)) {
    throw new HttpError(400, `type must be one of ${LEAVE_TYPES.join(', ')}`);
  }

  const leave = await requestMyLeave(req.ownerId, req.employee, req.body);
  res.status(201).json(leave);
});

router.delete('/leave/:id', async (req, res) => {
  await withdrawMyLeave(req.ownerId, req.employee, req.params.id);
  res.json({ message: 'Request withdrawn' });
});

router.get('/today', async (req, res) => {
  const date = req.query.date || (await orgNow(req.ownerId)).date;
  res.json(await shiftsForDay(req.ownerId, req.employee, date));
});

function myLog(req) {
  return findLog(req.ownerId, req.params.id, req.employee.name);
}

router.post('/clock-in', async (req, res) => {
  const { shiftId, coords } = req.body;
  if (!shiftId) throw new HttpError(400, 'Pick the shift you are starting');

  checkCoords(coords);

  const shift = await findStartableShift(req.ownerId, shiftId, req.employee);
  if (!shift) throw new HttpError(404, 'That shift is not on your schedule');

  const log = await clockIn(req, {
    ownerId: req.ownerId,
    shift,
    employeeEmail: req.employee.email,
    coords,
    messages: {
      alreadyIn: 'You are already clocked in',
      noSite: `${shift.company} has no location pinned yet. Your manager needs to set one before you can clock in.`
    }
  });

  res.status(201).json(log);
});

router.post('/:id/break-start', async (req, res) => {
  res.json(await startBreak(req.ownerId, await myLog(req), req.body.paid));
});

router.post('/:id/break-end', async (req, res) => {
  res.json(await endBreak(req.ownerId, await myLog(req)));
});

router.post('/:id/clock-out', async (req, res) => {
  res.json(await clockOut(req, req.ownerId, await myLog(req)));
});

module.exports = router;
