const express = require('express');
const mongoose = require('mongoose');
const ShiftModel = require('../models/shift');
const NotificationModel = require('../models/notification');
const { authenticateToken } = require('../middleware/auth');
const { buildPeriodDateFilter } = require('../utils/dateRange');
const { shiftEndsAt } = require('../utils/timeUtils');
const { containsRegex } = require('../utils/escapeRegex');
const { checkShiftConflicts, createRecurringShifts } = require('../services/shiftScheduling');
const { checkWeeklyHours } = require('../services/hoursGuard');
const { requireCapability } = require('../middleware/rbac');
const { checkBudget, getWeekLaborCost } = require('../services/laborCost');
const { draftSchedule } = require('../services/optimizerClient');
const { copyWeek } = require('../services/scheduleCopy');
const { publishBoardUpdate } = require('../services/boardEvents');
const { invalidateShifts } = require('../services/scheduleCache');
const { recordAudit } = require('../services/audit');
const {
  withPublishState,
  publishRange,
  noticeShiftRemoved
} = require('../services/schedulePublishing');
const cache = require('../services/cache');
const {
  attachUserId,
  checkOwnership,
  createUserScopedRecord,
  updateUserScopedRecord,
  deleteUserScopedRecord
} = require('../middleware/userScoping');

const router = express.Router();

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

router.use(authenticateToken);

// a shift counts as "worked" once its end time has passed
function hasEnded(shift, now = new Date()) {
  return shiftEndsAt(shift).getTime() <= now.getTime();
}

// approve or reject a worked shift, then drop a note in the employee's feed
function reviewShift(decision) {
  return async (req, res) => {
    try {
      const shift = req.resource; // loaded and ownership-checked by middleware
      const reviewer = req.user.fullName || req.user.username || 'A manager';

      shift.approvalStatus = decision;
      shift.reviewedBy = reviewer;
      shift.reviewedAt = new Date();
      shift.reviewNote = req.body.note || '';
      await shift.save();
      await invalidateShifts(shift.userId);

      const approved = decision === 'approved';
      const when = `${shift.date} shift (${shift.time}-${shift.timeEnd})`;
      await NotificationModel.create({
        userId: shift.userId,
        type: 'shift_approval',
        title: approved ? 'Shift approved' : 'Shift not approved',
        message: approved
          ? `Your ${when} was approved by ${reviewer}.`
          : `Your ${when} was not approved by ${reviewer}.${shift.reviewNote ? ` Reason: ${shift.reviewNote}` : ''}`,
        relatedType: 'shift',
        relatedId: shift._id
      });

      res.json(withPublishState(shift.toObject()));
    } catch (error) {
      console.error('Review shift error:', error);
      res.status(500).json({ error: 'Failed to update shift approval' });
    }
  };
}

router.get('/', async (req, res) => {
  try {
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

    const shifts = await cache.getOrSet(
      cache.key('shifts', req.user.id, 'list', { date, employee, company, month, year }),
      { ttl: cache.TTL.shifts, tags: cache.tagsFor('shifts', req.user.id) },
      () => ShiftModel.find(filter).sort({ date: 1, time: 1 }).lean()
    );
    res.json(shifts.map(withPublishState));
  } catch (error) {
    console.error('Get shifts error:', error);
    res.status(500).json({ error: 'Failed to fetch shifts' });
  }
});

router.post('/', requireCapability('schedule.manage'), attachUserId, async (req, res) => {
  try {
    const {
      title, time, timeEnd, date, email, company,
      isRecurring, recurringPattern, recurringEndDate,
      templateId, priority, notes
    } = req.body;

    if (!title || !time || !timeEnd || !date || !email || !company) {
      return res.status(400).json({
        error: 'Missing required fields: title, time, timeEnd, date, email, company'
      });
    }

    const shiftData = {
      title,
      time,
      timeEnd,
      date,
      day: new Date(date).valueOf(),
      email,
      company,
      isRecurring: isRecurring || false,
      recurringPattern,
      recurringEndDate,
      templateId,
      priority: priority || 'medium',
      notes: notes || '',
      userId: req.user.id
    };

    if (!isRecurring) {
      const conflicts = await checkShiftConflicts(req.user.id, shiftData);
      if (conflicts.length > 0) {
        return res.status(409).json({
          error: 'Scheduling conflict detected',
          conflicts: conflicts
        });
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
  } catch (error) {
    console.error('Create shift error:', error);
    res.status(500).json({ error: 'Failed to create shift' });
  }
});

// takes a list of open slots and proposes who should work each one, using
// availability, approved leave and weekly hours. returns a draft only - it
// writes nothing. the front end saves the rows the manager keeps via POST /.
router.post('/autofill', requireCapability('schedule.manage'), async (req, res) => {
  try {
    const { slots, options } = req.body;

    if (!Array.isArray(slots) || slots.length === 0) {
      return res.status(400).json({ error: 'slots must be a non-empty array' });
    }

    const bad = slots.find(s => !s || !s.date || !s.time || !s.timeEnd);
    if (bad) {
      return res.status(400).json({ error: 'each slot needs date, time and timeEnd' });
    }

    const draft = await draftSchedule(req.user.id, slots, options || {});
    res.json(draft);
  } catch (error) {
    console.error('Autofill error:', error);
    res.status(500).json({ error: 'Failed to generate schedule draft' });
  }
});

router.post('/copy-week', requireCapability('schedule.manage'), async (req, res) => {
  const { from, to, includeOpen, preview } = req.body;

  if (!DATE_PATTERN.test(from || '') || !DATE_PATTERN.test(to || '')) {
    return res.status(400).json({ error: 'from and to must both be dates in YYYY-MM-DD form' });
  }

  try {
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
  } catch (error) {
    if (error.statusCode === 400) return res.status(400).json({ error: error.message });
    console.error('Copy week error:', error);
    res.status(500).json({ error: 'Failed to copy the week' });
  }
});

// what schedule.manage can edit here. keeps approvalStatus and reviewedBy behind
// shifts.approve, which deleting userId and passing the rest to $set did not.
const SHIFT_EDITABLE_FIELDS = [
  'title', 'time', 'timeEnd', 'date', 'email', 'company', 'position',
  'isRecurring', 'recurringPattern', 'recurringEndDate', 'templateId',
  'priority', 'notes', 'status', 'isOpen'
];

router.put('/:shiftId', requireCapability('schedule.manage'), checkOwnership('shift', 'shiftId'), async (req, res) => {
  try {
    const { shiftId } = req.params;

    const updateData = {};
    for (const field of SHIFT_EDITABLE_FIELDS) {
      if (req.body[field] !== undefined) updateData[field] = req.body[field];
    }

    if (updateData.time || updateData.timeEnd || updateData.date) {
      const updatedShiftData = { ...req.resource.toObject(), ...updateData };
      const conflicts = await checkShiftConflicts(req.user.id, updatedShiftData, shiftId);
      if (conflicts.length > 0) {
        return res.status(409).json({
          error: 'Scheduling conflict detected',
          conflicts: conflicts
        });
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
  } catch (error) {
    console.error('Update shift error:', error);
    res.status(500).json({ error: 'Failed to update shift' });
  }
});

router.delete('/:shiftId', requireCapability('schedule.manage'), checkOwnership('shift', 'shiftId'), async (req, res) => {
  try {
    const { shiftId } = req.params;
    const actor = req.user.fullName || req.user.username || 'A manager';

    const told = await noticeShiftRemoved(req.resource, actor);

    await deleteUserScopedRecord(ShiftModel, req.user.id, shiftId);
    await invalidateShifts(req.user.id);
    publishBoardUpdate(req.user.id);
    res.json({ message: told ? 'Shift deleted, they have been told.' : 'Shift deleted successfully' });
  } catch (error) {
    console.error('Delete shift error:', error);
    res.status(500).json({ error: 'Failed to delete shift' });
  }
});

router.get('/stats', async (req, res) => {
  try {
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
  } catch (error) {
    console.error('Get shift stats error:', error);
    res.status(500).json({ error: 'Failed to get shift statistics' });
  }
});

router.get('/employee-hours', async (req, res) => {
  try {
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
  } catch (error) {
    console.error('Get employee hours error:', error);
    res.status(500).json({ error: 'Failed to get employee hours' });
  }
});

// upcoming shifts we've sent a reminder for, so the manager can see who has
// confirmed, who declined, and who hasnt replied yet
router.get('/confirmations', async (req, res) => {
  try {
    const today = new Date().toISOString().split('T')[0];

    const shifts = await ShiftModel.find({
      userId: req.user.id,
      date: { $gte: today },
      status: { $ne: 'cancelled' },
      reminderSentAt: { $exists: true }
    }).sort({ date: 1, time: 1 });

    const summary = { confirmed: 0, declined: 0, pending: 0 };
    shifts.forEach(shift => {
      const state = shift.confirmation || 'pending';
      if (summary[state] !== undefined) summary[state] += 1;
    });

    res.json({ summary, shifts });
  } catch (error) {
    console.error('Get confirmations error:', error);
    res.status(500).json({ error: 'Failed to fetch shift confirmations' });
  }
});

// worked shifts still waiting on a decision, for the approvals page
router.get('/pending-approval', requireCapability('shifts.approve'), async (req, res) => {
  try {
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
  } catch (error) {
    console.error('Get pending approvals error:', error);
    res.status(500).json({ error: 'Failed to fetch shifts waiting for approval' });
  }
});

router.put('/:shiftId/approve', requireCapability('shifts.approve'), checkOwnership('shift', 'shiftId'), reviewShift('approved'));
router.put('/:shiftId/reject', requireCapability('shifts.approve'), checkOwnership('shift', 'shiftId'), reviewShift('rejected'));

// projected wage cost for a week vs budget. ?week picks it, defaults to this week.
router.get('/labor-cost', async (req, res) => {
  try {
    const result = await getWeekLaborCost(req.user.id, req.query.week);
    res.json(result);
  } catch (error) {
    console.error('Get labor cost error:', error);
    res.status(500).json({ error: 'Failed to calculate labor cost' });
  }
});

router.post('/publish', requireCapability('schedule.manage'), async (req, res) => {
  try {
    const { from, to } = req.body;
    if (!from || !to) {
      return res.status(400).json({ error: 'from and to are required' });
    }
    if (to < from) {
      return res.status(400).json({ error: 'to has to be on or after from' });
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
  } catch (error) {
    console.error('Publish schedule error:', error);
    res.status(500).json({ error: 'Failed to publish the schedule' });
  }
});

module.exports = router;
