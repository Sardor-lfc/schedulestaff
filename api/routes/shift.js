const createRouter = require('../utils/createRouter');
const { z } = require('zod');
const mongoose = require('mongoose');
const ShiftModel = require('../models/shift');
const { authenticateToken } = require('../middleware/auth');
const { buildPeriodDateFilter } = require('../utils/dateRange');
const { shiftEndsAt } = require('../utils/timeUtils');
const { containsRegex } = require('../utils/escapeRegex');
const { checkShiftConflicts, createRecurringShifts } = require('../services/shiftScheduling');
const { resolveAssignee } = require('../services/shiftAssignee');
const { findJobSite } = require('../services/geofence');
const { checkWeeklyHours } = require('../services/hoursGuard');
const { requireCapability } = require('../middleware/rbac');
const { checkBudget, getWeekLaborCost } = require('../services/laborCost');
const { draftSchedule } = require('../services/optimizerClient');
const { copyWeek } = require('../services/scheduleCopy');
const { publishBoardUpdate } = require('../services/boardEvents');
const { invalidateShifts } = require('../services/scheduleCache');
const { recordAudit } = require('../services/audit');
const { notifyShiftReviewed } = require('../services/notificationFeed');
const {
  withPublishState,
  publishRange,
  noticeShiftRemoved
} = require('../services/schedulePublishing');
const cache = require('../services/cache');
const { HttpError } = require('../utils/httpError');
const validate = require('../middleware/validate');
const { readPage, sendPage } = require('../utils/pagination');
const schemas = require('../utils/schemas');
const {
  checkOwnership,
  createUserScopedRecord,
  updateUserScopedRecord,
  deleteUserScopedRecord
} = require('../middleware/userScoping');

const router = createRouter();

const shiftFields = {
  title: z.string().trim().min(1, 'is required'),
  employeeId: schemas.objectId.nullish(),
  time: schemas.time,
  timeEnd: schemas.time,
  date: schemas.date,
  email: z.string().trim().min(1, 'is required'),
  company: z.string().trim().min(1, 'is required'),
  position: z.string().nullish(),
  locationId: schemas.objectId.nullish(),
  isRecurring: z.boolean().nullish(),
  recurringPattern: z.enum(['daily', 'weekly', 'monthly']).nullish(),
  recurringEndDate: z.string().nullish(),
  templateId: z.string().nullish(),
  priority: z.enum(['low', 'medium', 'high']).nullish(),
  notes: z.string().max(5000).nullish()
};

const createShiftSchema = z.object(shiftFields);

// what schedule.manage can edit here. keeps approvalStatus and reviewedBy behind
// shifts.approve, zod drops any field that isn't listed.
const updateShiftSchema = z.object({
  ...shiftFields,
  status: z.enum(['scheduled', 'in_progress', 'completed', 'cancelled']).nullish(),
  isOpen: z.boolean().nullish()
}).partial();

router.use(authenticateToken);

// a shift counts as "worked" once its end time has passed
function hasEnded(shift, now = new Date()) {
  return shiftEndsAt(shift).getTime() <= now.getTime();
}


async function withAssignee(userId, data) {
  const person = await resolveAssignee(userId, data);
  if (!person) throw new HttpError(400, `${data.title} is not one of your employees`);
  return { ...data, employeeId: person.employeeId, title: person.title, email: person.email || data.email };
}


async function withLocation(userId, data) {
  if (!data.locationId) return { ...data, locationId: null, locationName: '' };

  const site = await findJobSite(userId, data.company, data.locationId);
  if (!site || String(site.locationId) !== String(data.locationId)) {
    throw new HttpError(400, `That location does not belong to ${data.company}`);
  }
  return { ...data, locationId: site.locationId, locationName: site.locationName };
}

// approve or reject a worked shift, then drop a note in the employee's feed
function reviewShift(decision) {
  return async (req, res) => {
    const shift = req.resource; // loaded and ownership-checked by middleware
    const reviewer = req.user.fullName || req.user.username || 'A manager';

    shift.approvalStatus = decision;
    shift.reviewedBy = reviewer;
    shift.reviewedAt = new Date();
    shift.reviewNote = req.body.note || '';
    await shift.save();
    await invalidateShifts(shift.userId);
    await notifyShiftReviewed(shift, reviewer);

    res.json(withPublishState(shift.toObject()));
  };
}

router.get('/', async (req, res) => {
  const { date, employee, company, month, year } = req.query;

  let filter = { userId: req.user.id };

  // strings only. ?date[$ne]= arrives as an object and becomes a query operator.
  if (typeof date === 'string' && date) filter.date = date;
  // escaped, so "(a+)+" is matched as text instead of chewing up the database
  if (typeof employee === 'string' && employee) filter.title = { $regex: containsRegex(employee) };
  if (typeof company === 'string' && company) filter.company = { $regex: containsRegex(company) };

  // filter by month/year if provided. roll over to january of the next year
  // when month is december, otherwise we end up with a bogus month 13
  if (month && year) {
    const m = parseInt(month, 10);
    const y = parseInt(year, 10);
    const startDate = `${y}-${String(m).padStart(2, '0')}-01`;
    const nextYear = m === 12 ? y + 1 : y;
    const nextMonth = m === 12 ? 1 : m + 1;
    const endDate = `${nextYear}-${String(nextMonth).padStart(2, '0')}-01`;
    filter.date = { $gte: startDate, $lt: endDate };
  }

  const { page, limit, skip } = readPage(req.query);

  const { items, total } = await cache.getOrSet(
    cache.key('shifts', req.user.id, 'list', { date, employee, company, month, year, page, limit }),
    { ttl: cache.TTL.shifts, tags: cache.tagsFor('shifts', req.user.id) },
    async () => {
      const [items, total] = await Promise.all([
        ShiftModel.find(filter).sort({ date: 1, time: 1, _id: 1 }).skip(skip).limit(limit).lean(),
        ShiftModel.countDocuments(filter)
      ]);
      return { items, total };
    }
  );

  sendPage(res, items.map(withPublishState), { page, limit, total });
});

router.post('/', requireCapability('schedule.manage'), validate(createShiftSchema), async (req, res) => {
  const {
    title, employeeId, time, timeEnd, date, email, company, position, locationId,
    isRecurring, recurringPattern, recurringEndDate,
    templateId, priority, notes
  } = req.body;

  const shiftData = await withLocation(req.user.id, await withAssignee(req.user.id, {
    title,
    employeeId,
    time,
    timeEnd,
    date,
    day: new Date(date).valueOf(),
    email,
    company,
    position: position || '',
    locationId,
    isRecurring: isRecurring || false,
    recurringPattern,
    recurringEndDate,
    templateId,
    priority: priority || 'medium',
    notes: notes || '',
    userId: req.user.id
  }));

  if (!isRecurring) {
    const conflicts = await checkShiftConflicts(req.user.id, shiftData);
    if (conflicts.length > 0) {
      throw new HttpError(409, 'Scheduling conflict detected', { conflicts });
    }
  }

  if (isRecurring && recurringPattern && recurringEndDate) {
    const { created, skipped } = await createRecurringShifts(req.user.id, shiftData);
    await invalidateShifts(req.user.id);
    publishBoardUpdate(req.user.id);

    res.status(201).json({
      message: `Created ${created.length} recurring shifts`,
      shifts: created.map((shift) => withPublishState(shift.toObject())),
      skipped,
      warnings: skipped.map((date) => `${date} was skipped, ${title} is already booked then.`)
    });
  } else {
    // warn on weekly hours or budget, but still create. these are heads ups.
    const hoursWarning = await checkWeeklyHours(req.user.id, shiftData);
    const budgetWarning = await checkBudget(req.user.id, shiftData);
    const shift = await createUserScopedRecord(ShiftModel, req.user.id, shiftData);
    await invalidateShifts(req.user.id);
    publishBoardUpdate(req.user.id);
    res.status(201).json({
      ...withPublishState(shift.toObject()),
      warnings: [hoursWarning, budgetWarning].filter(Boolean).map(w => w.message)
    });
  }
});

// takes a list of open slots and proposes who should work each one, using
// availability, approved leave and weekly hours. returns a draft only - it
// writes nothing. the front end saves the rows the manager keeps via POST /.
router.post('/autofill', requireCapability('schedule.manage'), async (req, res) => {
  const { slots, options } = req.body;

  if (!Array.isArray(slots) || slots.length === 0) {
    throw new HttpError(400, 'slots must be a non-empty array');
  }

  const bad = slots.find(s => !s || !s.date || !s.time || !s.timeEnd);
  if (bad) {
    throw new HttpError(400, 'each slot needs date, time and timeEnd');
  }

  const draft = await draftSchedule(req.user.id, slots, options || {});
  res.json(draft);
});

router.post('/copy-week', requireCapability('schedule.manage'), async (req, res) => {
  const { from, to, includeOpen, preview } = req.body;

  if (!schemas.DATE_PATTERN.test(from || '') || !schemas.DATE_PATTERN.test(to || '')) {
    throw new HttpError(400, 'from and to must both be dates in YYYY-MM-DD form');
  }

  const result = await copyWeek(req.user.id, { from, to, includeOpen, preview });

  if (!result.preview && result.copied > 0) {
    await invalidateShifts(req.user.id);
    publishBoardUpdate(req.user.id);

    await recordAudit(req, {
      action: 'shift.copyWeek',
      entityType: 'shift',
      summary: `Copied ${result.copied} shifts from the week of ${result.from.start} to the week of ${result.to.start}`
    });
  }

  res.json({
    ...result,
    shifts: result.shifts.map((shift) => withPublishState(shift.toObject()))
  });
});

router.put('/:shiftId', requireCapability('schedule.manage'), checkOwnership('shift', 'shiftId'), validate(updateShiftSchema), async (req, res) => {
  const { shiftId } = req.params;
  let updateData = { ...req.body };


  const personChanged = Boolean(
    (updateData.employeeId && String(updateData.employeeId) !== String(req.resource.employeeId || '')) ||
    (updateData.title && updateData.title !== req.resource.title)
  );
  if (personChanged && updateData.isOpen !== true) {
    updateData = { ...(await withAssignee(req.user.id, updateData)), isOpen: false };
  }

  if (updateData.locationId !== undefined || updateData.company) {
    updateData = await withLocation(req.user.id, {
      ...updateData,
      company: updateData.company || req.resource.company,
      locationId: updateData.locationId === undefined ? req.resource.locationId : updateData.locationId
    });
  }

  if (updateData.time || updateData.timeEnd || updateData.date || personChanged) {
    const updatedShiftData = { ...req.resource.toObject(), ...updateData };
    const conflicts = await checkShiftConflicts(req.user.id, updatedShiftData, shiftId);
    if (conflicts.length > 0) {
      throw new HttpError(409, 'Scheduling conflict detected', { conflicts });
    }
  }

  if (updateData.date) {
    updateData.day = new Date(updateData.date).valueOf();
  }

  const updatedShift = await updateUserScopedRecord(
    ShiftModel,
    req.user.id,
    shiftId,
    updateData
  );

  // same hours/budget heads up as create. exclude this shift so it's not double counted.
  const hoursWarning = await checkWeeklyHours(req.user.id, updatedShift, shiftId);
  const budgetWarning = await checkBudget(req.user.id, updatedShift, shiftId);

  await invalidateShifts(req.user.id);
  publishBoardUpdate(req.user.id);
  res.json({
    ...withPublishState(updatedShift.toObject()),
    warnings: [hoursWarning, budgetWarning].filter(Boolean).map(w => w.message)
  });
});

router.delete('/:shiftId', requireCapability('schedule.manage'), checkOwnership('shift', 'shiftId'), async (req, res) => {
  const { shiftId } = req.params;
  const actor = req.user.fullName || req.user.username || 'A manager';

  const told = await noticeShiftRemoved(req.resource, actor);

  await deleteUserScopedRecord(ShiftModel, req.user.id, shiftId);
  await invalidateShifts(req.user.id);
  publishBoardUpdate(req.user.id);
  res.json({ message: told ? 'Shift deleted, they have been told.' : 'Shift deleted successfully' });
});

router.get('/stats', async (req, res) => {
  const { period = 'month' } = req.query;
  const dateFilter = { date: buildPeriodDateFilter(period) };

  const pipeline = [
    { $match: { userId: new mongoose.Types.ObjectId(req.user.id), ...dateFilter } },
    {
      $group: {
        _id: null,
        totalShifts: { $sum: 1 },
        uniqueEmployees: { $addToSet: '$title' },
        uniqueCompanies: { $addToSet: '$company' }
      }
    },
    {
      $project: {
        totalShifts: 1,
        uniqueEmployeeCount: { $size: '$uniqueEmployees' },
        uniqueCompanyCount: { $size: '$uniqueCompanies' },
        uniqueEmployees: 1,
        uniqueCompanies: 1
      }
    }
  ];

  const result = await cache.getOrSet(
    cache.key('shiftStats', req.user.id, period),
    { ttl: cache.TTL.shiftStats, tags: cache.tagsFor('shifts', req.user.id) },
    () => ShiftModel.aggregate(pipeline)
  );
  const stats = result[0] || {
    totalShifts: 0,
    uniqueEmployeeCount: 0,
    uniqueCompanyCount: 0,
    uniqueEmployees: [],
    uniqueCompanies: []
  };

  res.json(stats);
});

router.get('/employee-hours', async (req, res) => {
  const { period = 'month', employee } = req.query;

  let filter = { userId: new mongoose.Types.ObjectId(req.user.id) };
  filter.date = buildPeriodDateFilter(period);

  if (typeof employee === 'string' && employee) {
    filter.title = { $regex: containsRegex(employee) };
  }

  // HH:mm to minutes past midnight, the aggregation version of timeToMinutes
  const minutesOf = (field) => ({
    $add: [
      { $multiply: [{ $toInt: { $substrBytes: [field, 0, 2] } }, 60] },
      { $toInt: { $substrBytes: [field, 3, 2] } }
    ]
  });

  const pipeline = [
    { $match: filter },
    {
      $addFields: {
        spanMinutes: {
          $let: {
            vars: { start: minutesOf('$time'), end: minutesOf('$timeEnd') },
            in: {
              $switch: {
                branches: [
                  { case: { $eq: ['$$end', '$$start'] }, then: 0 },
                  { case: { $gt: ['$$end', '$$start'] }, then: { $subtract: ['$$end', '$$start'] } }
                ],
                // ends before it starts, so it ran past midnight
                default: { $subtract: [{ $add: ['$$end', 24 * 60] }, '$$start'] }
              }
            }
          }
        }
      }
    },
    {
      $group: {
        _id: '$title',
        totalHours: { $sum: { $divide: ['$spanMinutes', 60] } },
        shiftCount: { $sum: 1 }
      }
    },
    { $sort: { totalHours: -1 } }
  ];

  const employeeHours = await cache.getOrSet(
    cache.key('shiftStats', req.user.id, 'hours', period, employee),
    { ttl: cache.TTL.shiftStats, tags: cache.tagsFor('shifts', req.user.id) },
    () => ShiftModel.aggregate(pipeline)
  );
  res.json(employeeHours);
});


router.get('/confirmations', async (req, res) => {
  const today = new Date().toISOString().split('T')[0];

  const shifts = await ShiftModel.find({
    userId: req.user.id,
    date: { $gte: today },
    status: { $ne: 'cancelled' },
    $or: [{ reminderSentAt: { $exists: true } }, { confirmation: { $in: ['confirmed', 'declined'] } }]
  }).sort({ date: 1, time: 1 });

  const summary = { confirmed: 0, declined: 0, pending: 0 };
  shifts.forEach(shift => {
    const state = shift.confirmation || 'pending';
    if (summary[state] !== undefined) summary[state] += 1;
  });

  res.json({ summary, shifts });
});

// worked shifts still waiting on a decision, for the approvals page
router.get('/pending-approval', requireCapability('shifts.approve'), async (req, res) => {
  const today = new Date().toISOString().split('T')[0];

  // db filters by date, then hasEnded does the exact end-time check
  // since times are stored as HH:mm strings
  const shifts = await ShiftModel.find({
    userId: req.user.id,
    date: { $lte: today },
    approvalStatus: { $nin: ['approved', 'rejected'] }
  }).sort({ date: -1, time: -1 });

  const now = new Date();
  res.json(shifts.filter((s) => hasEnded(s, now)));
});

router.put('/:shiftId/approve', requireCapability('shifts.approve'), checkOwnership('shift', 'shiftId'), reviewShift('approved'));
router.put('/:shiftId/reject', requireCapability('shifts.approve'), checkOwnership('shift', 'shiftId'), reviewShift('rejected'));

// projected wage cost for a week vs budget. ?week picks it, defaults to this week.
router.get('/labor-cost', async (req, res) => {
  const result = await getWeekLaborCost(req.user.id, req.query.week);
  res.json(result);
});

router.post('/publish', requireCapability('schedule.manage'), async (req, res) => {
  const { from, to } = req.body;
  if (!from || !to) {
    throw new HttpError(400, 'from and to are required');
  }
  if (to < from) {
    throw new HttpError(400, 'to has to be on or after from');
  }

  const actor = req.user.fullName || req.user.username || 'A manager';
  const result = await publishRange(req.user.id, { from, to, actorName: actor });

  if (result.published === 0) {
    return res.json({ ...result, message: 'Nothing to publish, this range is already up to date.' });
  }

  await recordAudit(req, {
    action: 'publish',
    entityType: 'schedule',
    entityId: null,
    entityName: `${from} to ${to}`,
    summary: `${actor} published ${result.published} shifts for ${from} to ${to} (${result.added} new, ${result.changed} changed)`
  });

  publishBoardUpdate(req.user.id);

  const parts = [];
  if (result.added > 0) parts.push(`${result.added} new`);
  if (result.changed > 0) parts.push(`${result.changed} changed`);

  res.json({
    ...result,
    message: `Published ${parts.join(' and ')}. ${result.notified} ${result.notified === 1 ? 'person was' : 'people were'} notified.`
  });
});

module.exports = router;
