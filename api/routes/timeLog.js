const createRouter = require('../utils/createRouter');
const { z } = require('zod');
const { authenticateToken } = require('../middleware/auth');
const {
  listTimeLogs,
  findLogForShift,
  addManualEntry,
  correctEntry,
  deleteEntry,
  getWeeklySummary
} = require('../services/timeLogs');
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
const { recordAudit } = require('../services/audit');
const { orgNow } = require('../services/orgClock');
const { HttpError } = require('../utils/httpError');
const { readPage, sendPage } = require('../utils/pagination');
const validate = require('../middleware/validate');
const schemas = require('../utils/schemas');

const router = createRouter();

const optionalTime = schemas.time.or(z.literal('')).nullish();

const manualEntrySchema = z.object({
  employeeName: z.string().trim().min(1, 'is required'),
  employeeEmail: z.string().optional(),
  date: schemas.date,
  clockIn: schemas.time,
  clockOut: optionalTime,
  notes: z.string().max(1000).optional(),
  breakMinutes: z.coerce.number().min(0, 'cannot be negative').optional()
});

const correctionSchema = z.object({
  clockIn: schemas.time.optional(),
  clockOut: optionalTime,
  notes: z.string().max(1000).optional(),
  reason: z.string().max(500).optional()
});

router.use(authenticateToken);

router.get('/', async (req, res) => {
  const { page, limit, skip } = readPage(req.query);
  const { items, total } = await listTimeLogs(req.user.id, req.query, { skip, limit });
  sendPage(res, items, { page, limit, total });
});

router.get('/weekly-summary', async (req, res) => {
  const summary = await getWeeklySummary(req.user.id, req.query.week);
  res.json(summary);
});

router.get('/my-shifts', async (req, res) => {
  const { employee } = req.query;
  if (!employee || typeof employee !== 'string') {
    throw new HttpError(400, 'employee is required');
  }

  const date = typeof req.query.date === 'string' && req.query.date
    ? req.query.date
    : (await orgNow(req.user.id)).date;

  res.json(await shiftsForDay(req.user.id, employee, date));
});

router.get('/by-shift/:shiftId', async (req, res) => {
  const log = await findLogForShift(req.user.id, req.params.shiftId);
  res.json(log || null);
});

router.post('/clock-in', async (req, res) => {
  const { shiftId, coords } = req.body;
  if (!shiftId) {
    throw new HttpError(400, 'Pick the shift you are starting');
  }

  checkCoords(coords);

  const shift = await findStartableShift(req.user.id, shiftId);
  if (!shift) throw new HttpError(404, 'Shift not found');

  const log = await clockIn(req, {
    ownerId: req.user.id,
    shift,
    employeeEmail: shift.email,
    coords,
    messages: {
      alreadyIn: `${shift.title} is already clocked in`,
      noSite: `${shift.company} has no location pinned yet. A manager needs to set one before anyone can clock in.`
    }
  });

  res.status(201).json(log);
});

router.post('/:id/break-start', async (req, res) => {
  const log = await startBreak(req.user.id, await findLog(req.user.id, req.params.id), req.body.paid);
  res.json(log);
});

router.post('/:id/break-end', async (req, res) => {
  const log = await endBreak(req.user.id, await findLog(req.user.id, req.params.id));
  res.json(log);
});

router.post('/:id/clock-out', async (req, res) => {
  const log = await clockOut(req, req.user.id, await findLog(req.user.id, req.params.id));
  res.json(log);
});

router.post('/', validate(manualEntrySchema), async (req, res) => {
  const log = await addManualEntry(req.user.id, req.body);
  res.status(201).json(log);
});

router.put('/:id', validate(correctionSchema), async (req, res) => {
  const editor = req.user.fullName || req.user.username || 'A manager';
  const { log, changes } = await correctEntry(req.user.id, req.params.id, req.body, editor);

  if (changes.length === 0) return res.json(log);

  await recordAudit(req, {
    action: 'update',
    entityType: 'timeLog',
    entityId: log._id,
    entityName: `${log.employeeName} ${log.date}`,
    changes,
    summary: `${editor} corrected ${log.employeeName}'s time entry for ${log.date}`
  });

  res.json(log);
});

router.delete('/:id', async (req, res) => {
  const log = await deleteEntry(req.user.id, req.params.id);

  await recordAudit(req, {
    action: 'delete',
    entityType: 'timeLog',
    entityId: log._id,
    entityName: `${log.employeeName} ${log.date}`,
    summary: `Deleted ${log.employeeName}'s time entry for ${log.date} (${log.clockIn}-${log.clockOut || 'open'})`
  });

  res.json({ message: 'Time log deleted' });
});

module.exports = router;
