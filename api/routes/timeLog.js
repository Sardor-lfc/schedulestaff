const createRouter = require('../utils/createRouter');
const { z } = require('zod');
const TimeLogModel = require('../models/timeLog');
const ShiftModel = require('../models/shift');
const { authenticateToken } = require('../middleware/auth');
const { getWeeklySummary, isOnBreak } = require('../services/timeLogs');
const { recordAudit } = require('../services/audit');
const { timeToMinutes, minutesToTime, minutesBetween } = require('../utils/timeUtils');
const { containsRegex } = require('../utils/escapeRegex');
const {
  MAX_CLOCK_OUT_DRIFT_METERS,
  distanceMeters,
  validateCoords,
  findJobSite,
  findJobSites,
  buildPunch
} = require('../services/geofence');
const {
  createUserScopedRecord,
  deleteUserScopedRecord
} = require('../middleware/userScoping');

const { invalidateTimeLogs, invalidateShifts } = require('../services/scheduleCache');
const { PUBLISHED_ONLY } = require('../services/schedulePublishing');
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

// today's date and current time in the server's local zone, as the strings
// the model stores (YYYY-MM-DD and HH:mm)
function nowParts() {
  const now = new Date();
  const date = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
  const time = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
  return { date, time };
}

router.get('/', async (req, res) => {
  const { employee, from, to } = req.query;

  const filter = { userId: req.user.id };
  // escaped, otherwise "(a+)+$" is enough to stall the database
  if (typeof employee === 'string' && employee) {
    filter.employeeName = { $regex: containsRegex(employee) };
  }
  if (typeof from === 'string' || typeof to === 'string') {
    filter.date = {};
    if (typeof from === 'string' && from) filter.date.$gte = from;
    if (typeof to === 'string' && to) filter.date.$lte = to;
  }

  const { page, limit, skip } = readPage(req.query);

  const [logs, total] = await Promise.all([
    TimeLogModel.find(filter).sort({ date: -1, clockIn: -1, _id: -1 }).skip(skip).limit(limit),
    TimeLogModel.countDocuments(filter)
  ]);

  sendPage(res, logs, { page, limit, total });
});

// weekly hours rolled up per employee. ?week picks it, defaults to this week.
router.get('/weekly-summary', async (req, res) => {
  const summary = await getWeeklySummary(req.user.id, req.query.week);
  res.json(summary);
});

// the shifts an employee can start today, each with its job site. the page uses
// this to show where they're due and whether the site is pinned at all.
router.get('/my-shifts', async (req, res) => {
  const { employee } = req.query;
  if (!employee || typeof employee !== 'string') {
    throw new HttpError(400, 'employee is required');
  }

  const date = typeof req.query.date === 'string' && req.query.date
    ? req.query.date
    : nowParts().date;

  const shifts = await ShiftModel.find({
    userId: req.user.id,
    title: employee,
    date,
    ...PUBLISHED_ONLY
  }).sort({ time: 1 });

  const sites = await findJobSites(req.user.id, shifts.map((s) => s.company));
  const rows = shifts.map((shift) => ({
    shift,
    jobSite: sites.get(shift.company) || null
  }));

  // if they're already on the clock, the page hides the start buttons
  const openLog = await TimeLogModel.findOne({
    userId: req.user.id,
    employeeName: employee,
    clockOut: null
  });

  res.json({ date, shifts: rows, openLog });
});

// what got recorded for one shift. used by the shift modal so a manager can
// see where the person actually clocked in and out.
router.get('/by-shift/:shiftId', async (req, res) => {
  const log = await TimeLogModel.findOne({
    userId: req.user.id,
    shiftId: req.params.shiftId
  });
  res.json(log || null);
});

// start the clock on a shift. we only accept the punch if the coords the browser
// sent put the person at the job site. one open entry per employee at a time, so
// we don't end up with two overlapping "still working" rows.
router.post('/clock-in', async (req, res) => {
  const { shiftId, coords } = req.body;
  if (!shiftId) {
    throw new HttpError(400, 'Pick the shift you are starting');
  }

  const coordsError = validateCoords(coords);
  if (coordsError) throw new HttpError(400, coordsError);

  const shift = await ShiftModel.findOne({ _id: shiftId, userId: req.user.id, ...PUBLISHED_ONLY });
  if (!shift) throw new HttpError(404, 'Shift not found');

  const open = await TimeLogModel.findOne({
    userId: req.user.id,
    employeeName: shift.title,
    clockOut: null
  });
  if (open) {
    throw new HttpError(409, `${shift.title} is already clocked in`);
  }

  const site = await findJobSite(req.user.id, shift.company);
  if (!site) {
    throw new HttpError(400, `${shift.company} has no job site pinned yet. A manager needs to set one before anyone can clock in.`);
  }

  const distance = distanceMeters(coords, site);
  if (distance > site.radiusMeters) {
    throw new HttpError(403, `You are ${distance}m from ${site.companyName}. You have to be within ${site.radiusMeters}m of the job site to clock in.`);
  }

  const { date, time } = nowParts();
  const log = await createUserScopedRecord(TimeLogModel, req.user.id, {
    employeeName: shift.title,
    employeeEmail: shift.email || '',
    date,
    clockIn: time,
    clockOut: null,
    shiftId: shift._id,
    jobSite: site,
    clockInLocation: buildPunch(req, coords, distance)
  });

  shift.status = 'in_progress';
  await shift.save();

  await invalidateTimeLogs(req.user.id);
  await invalidateShifts(req.user.id);
  res.status(201).json(log);
});

// they stay clocked in, we just stop paying for the gap unless it's a paid break
router.post('/:id/break-start', async (req, res) => {
  const log = await TimeLogModel.findOne({ _id: req.params.id, userId: req.user.id });
  if (!log) throw new HttpError(404, 'Time log not found');
  if (log.clockOut) throw new HttpError(409, 'This entry is already clocked out');
  if (isOnBreak(log)) throw new HttpError(409, 'Already on a break');

  log.breaks.push({
    start: nowParts().time,
    end: null,
    paid: req.body.paid === true
  });
  await log.save();

  await invalidateTimeLogs(req.user.id);
  res.json(log);
});

// back from break. closes the one that's still open.
router.post('/:id/break-end', async (req, res) => {
  const log = await TimeLogModel.findOne({ _id: req.params.id, userId: req.user.id });
  if (!log) throw new HttpError(404, 'Time log not found');

  const open = log.breaks.find(b => !b.end);
  if (!open) throw new HttpError(409, 'Not on a break');

  const { time } = nowParts();
  if (time === open.start) {
    throw new HttpError(400, 'That break has not run long enough to record');
  }

  open.end = time;
  await log.save();

  await invalidateTimeLogs(req.user.id);
  res.json(log);
});

// stop the clock. two checks: still inside the site radius, and close to the spot
// they clocked in at. the radius alone would let someone finish from the far end
// of a big site, or from the car park.
router.post('/:id/clock-out', async (req, res) => {
  const log = await TimeLogModel.findOne({ _id: req.params.id, userId: req.user.id });
  if (!log) throw new HttpError(404, 'Time log not found');
  if (log.clockOut) throw new HttpError(409, 'This entry is already clocked out');
  if (isOnBreak(log)) {
    throw new HttpError(409, 'End the break before clocking out');
  }

  // manual entries have no site to check against, they just close out
  let punch = null;
  if (log.jobSite && log.clockInLocation) {
    const { coords } = req.body;
    const coordsError = validateCoords(coords);
    if (coordsError) throw new HttpError(400, coordsError);

    const fromSite = distanceMeters(coords, log.jobSite);
    if (fromSite > log.jobSite.radiusMeters) {
      throw new HttpError(403, `You are ${fromSite}m from the job site. Clock out on site, within ${log.jobSite.radiusMeters}m.`);
    }

    const drift = distanceMeters(coords, log.clockInLocation);
    if (drift > MAX_CLOCK_OUT_DRIFT_METERS) {
      throw new HttpError(403, `You are ${drift}m from where you clocked in. Clock out from the same place you started.`);
    }

    punch = buildPunch(req, coords, fromSite);
  }

  const { time } = nowParts();

  log.clockOut = time;
  log.clockOutLocation = punch;
  await log.save();

  if (log.shiftId) {
    await ShiftModel.updateOne(
      { _id: log.shiftId, userId: req.user.id },
      { status: 'completed' }
    );
    await invalidateShifts(req.user.id);
  }

  await invalidateTimeLogs(req.user.id);
  res.json(log);
});

// manual entry, both times given up front (e.g. logging past hours). breakMinutes
// goes in as one unpaid break at the start. nobody remembers when they took lunch
// three days ago, and it doesn't change the pay either way.
router.post('/', validate(manualEntrySchema), async (req, res) => {
  const { employeeName, employeeEmail, date, clockIn, clockOut, notes, breakMinutes } = req.body;

  if (clockOut && clockOut === clockIn) {
    throw new HttpError(400, 'clockOut has to be a different time to clockIn');
  }

  const minutes = breakMinutes || 0;
  const worked = clockOut ? minutesBetween(clockIn, clockOut) : 0;
  if (clockOut && minutes >= worked) {
    throw new HttpError(400, 'The break has to be shorter than the shift');
  }

  const breaks = minutes > 0
    ? [{ start: clockIn, end: minutesToTime(timeToMinutes(clockIn) + minutes), paid: false }]
    : [];

  const log = await createUserScopedRecord(TimeLogModel, req.user.id, {
    employeeName,
    employeeEmail: employeeEmail || '',
    date,
    clockIn,
    clockOut: clockOut || null,
    notes: notes || '',
    breaks
  });

  await invalidateTimeLogs(req.user.id);
  res.status(201).json(log);
});

// fix a bad punch. every change goes on the entry's own trail and in the audit log,
// so the timesheet can show who moved what. locked entries are done, payroll paid them.
const EDITABLE_FIELDS = ['clockIn', 'clockOut', 'notes'];

router.put('/:id', validate(correctionSchema), async (req, res) => {
  const log = await TimeLogModel.findOne({ _id: req.params.id, userId: req.user.id });
  if (!log) throw new HttpError(404, 'Time log not found');
  if (log.locked) {
    throw new HttpError(409, 'This entry is locked. Payroll has already run on it.');
  }

  const clockIn = req.body.clockIn ?? log.clockIn;
  const clockOut = req.body.clockOut ?? log.clockOut;
  if (clockIn && clockOut && clockOut === clockIn) {
    throw new HttpError(400, 'clockOut has to be a different time to clockIn');
  }

  const editor = req.user.fullName || req.user.username || 'A manager';
  const reason = req.body.reason || '';
  const changes = [];

  // a punch is a record of where someone was, so it's read only once written.
  // times and notes can still be corrected.
  for (const field of EDITABLE_FIELDS) {
    if (req.body[field] === undefined) continue;

    const from = log[field] ?? '';
    const to = req.body[field] ?? '';
    if (String(from) === String(to)) continue;

    log[field] = to;
    log.edits.push({ field, from: String(from), to: String(to), reason, editedByName: editor });
    changes.push({ field, from: String(from), to: String(to) });
  }

  if (changes.length === 0) return res.json(log);

  // back to pending, otherwise you could approve a week and then quietly change the hours
  if (log.approvalStatus === 'approved') {
    log.approvalStatus = 'pending';
    log.reviewNote = '';
  }

  await log.save();

  await recordAudit(req, {
    action: 'update',
    entityType: 'timeLog',
    entityId: log._id,
    entityName: `${log.employeeName} ${log.date}`,
    changes,
    summary: `${editor} corrected ${log.employeeName}'s time entry for ${log.date}`
  });

  await invalidateTimeLogs(req.user.id);
  res.json(log);
});

router.delete('/:id', async (req, res) => {
  const existing = await TimeLogModel.findOne({ _id: req.params.id, userId: req.user.id });
  if (!existing) throw new HttpError(404, 'Time log not found');
  if (existing.locked) {
    throw new HttpError(409, 'This entry is locked and cannot be deleted.');
  }

  const log = await deleteUserScopedRecord(TimeLogModel, req.user.id, req.params.id);

  await recordAudit(req, {
    action: 'delete',
    entityType: 'timeLog',
    entityId: log._id,
    entityName: `${log.employeeName} ${log.date}`,
    summary: `Deleted ${log.employeeName}'s time entry for ${log.date} (${log.clockIn}-${log.clockOut || 'open'})`
  });

  await invalidateTimeLogs(req.user.id);
  res.json({ message: 'Time log deleted' });
});

module.exports = router;
