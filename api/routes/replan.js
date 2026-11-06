const createRouter = require('../utils/createRouter');
const ShiftModel = require('../models/shift');
const EmployeeModel = require('../models/employee');
const { authenticateToken } = require('../middleware/auth');
const { requireCapability } = require('../middleware/rbac');
const {
  startReplan,
  reportCallOut,
  readReplan,
  stopReplan,
  mapReplan
} = require('../services/replanClient');
const { publishBoardUpdate } = require('../services/boardEvents');
const { invalidateShifts } = require('../services/scheduleCache');
const { recordAudit } = require('../services/audit');
const { withPublishState } = require('../services/schedulePublishing');
const { buildWeekRangeForDate } = require('../utils/dateRange');
const { HttpError } = require('../utils/httpError');
const { DATE_PATTERN } = require('../utils/schemas');

const router = createRouter();

const DEFAULT_MAX_SECONDS = 30;
const MAX_CALL_OUTS = 20;

const plans = new Map();

router.use(authenticateToken, requireCapability('schedule.manage'));

function planKey(req) {
  return String(req.user.id);
}

function serviceError(error) {
  if (error.message.includes('OPTIMIZER_URL')) {
    return new HttpError(503, 'Live replanning is not switched on for this deployment');
  }
  return error;
}

function readShiftIds(value) {
  if (!Array.isArray(value) || value.length === 0) {
    throw new HttpError(400, 'shiftIds must be a non-empty array');
  }
  if (value.length > MAX_CALL_OUTS) {
    throw new HttpError(400, `That is more than ${MAX_CALL_OUTS} call-outs at once, replan the week instead`);
  }
  return value.map(String);
}

router.post('/', async (req, res) => {
  const { date, shiftIds, maxSeconds } = req.body;

  if (!DATE_PATTERN.test(date || '')) {
    throw new HttpError(400, 'date must be a date in YYYY-MM-DD form');
  }

  const broken = readShiftIds(shiftIds);

  const seconds = maxSeconds === undefined ? DEFAULT_MAX_SECONDS : Number(maxSeconds);
  if (!Number.isInteger(seconds) || seconds < 5 || seconds > 120) {
    throw new HttpError(400, 'maxSeconds must be a whole number between 5 and 120');
  }

  const week = buildWeekRangeForDate(date);

  const weekShifts = await ShiftModel.find({
    userId: req.user.id,
    date: { $gte: week.start, $lte: week.end },
    status: { $ne: 'cancelled' }
  }).sort({ date: 1, time: 1 }).lean();

  if (weekShifts.length === 0) {
    throw new HttpError(400, 'That week has no shifts to replan');
  }

  const inWeek = new Set(weekShifts.map((shift) => String(shift._id)));
  const missing = broken.filter((id) => !inWeek.has(id));
  if (missing.length > 0) {
    throw new HttpError(400, 'Those shifts are not in the week you are replanning');
  }

  const { planId, empById, slotById } = await startReplan(req.user.id, weekShifts, broken, { maxSeconds: seconds })
    .catch((error) => { throw serviceError(error); });
  plans.set(planKey(req), { empById, slotById, week, startedAt: new Date() });

  res.status(202).json({
    planId,
    week,
    slots: weekShifts.length,
    brokenShiftIds: broken,
    maxSeconds: seconds
  });
});

router.get('/', async (req, res) => {
  const plan = plans.get(planKey(req));
  if (!plan) {
    throw new HttpError(409, 'No replan is running. Start one from the shift that fell through.');
  }

  const result = await readReplan(req.user.id).catch((error) => { throw serviceError(error); });

  if (!result) {
    return res.status(202).json({ status: 'SOLVING', week: plan.week, changes: [] });
  }

  res.json({ ...mapReplan(result, plan.slotById, plan.empById), week: plan.week });
});

router.post('/call-out', async (req, res) => {
  const plan = plans.get(planKey(req));
  if (!plan) {
    throw new HttpError(409, 'No replan is running, start one first');
  }

  const broken = readShiftIds(req.body.shiftIds);

  let result;
  try {
    result = await reportCallOut(req.user.id, broken);
  } catch (error) {
    if (error.message.includes('409')) {
      plans.delete(planKey(req));
      throw new HttpError(409, 'That plan has finished. Start a fresh replan.');
    }
    throw serviceError(error);
  }

  res.status(202).json(result || { released: broken.length });
});

router.post('/apply', async (req, res) => {
  const { changes } = req.body;

  if (!Array.isArray(changes) || changes.length === 0) {
    throw new HttpError(400, 'changes must be a non-empty array');
  }

  const names = [...new Set(changes.map((change) => change && change.to).filter(Boolean))];

  const employees = await EmployeeModel.find({
    userId: req.user.id,
    name: { $in: names },
    employmentStatus: 'Active'
  }).select('name email company').lean();

  const byName = new Map(employees.map((employee) => [employee.name, employee]));

  const applied = [];
  const failures = [];

  for (const change of changes) {
    const employee = byName.get(change && change.to);
    if (!employee) {
      failures.push(`${(change && change.to) || 'Nobody'} is not an active employee`);
      continue;
    }

    const shift = await ShiftModel.findOne({ _id: change.shiftId, userId: req.user.id });
    if (!shift) {
      failures.push('A shift in the plan no longer exists');
      continue;
    }

    shift.title = employee.name;
    shift.email = employee.email || '';
    shift.company = employee.company || shift.company;
    shift.isOpen = false;
    shift.confirmation = 'pending';
    shift.reminderSentAt = undefined;
    await shift.save();

    applied.push(withPublishState(shift.toObject()));
  }

  if (applied.length > 0) {
    await invalidateShifts(req.user.id);
    publishBoardUpdate(req.user.id);

    await recordAudit(req, {
      action: 'shift.replan',
      entityType: 'shift',
      summary: `Applied ${applied.length} cover ${applied.length === 1 ? 'change' : 'changes'} from a live replan`
    });
  }

  res.json({ applied: applied.length, failures, shifts: applied });
});

router.delete('/', async (req, res) => {
  plans.delete(planKey(req));

  try {
    await stopReplan(req.user.id);
  } catch (error) {
    if (error.message.includes('OPTIMIZER_URL')) {
      throw new HttpError(503, 'Live replanning is not switched on for this deployment');
    }
    console.warn('[replan] could not stop the solver:', error.message);
  }

  res.json({ stopped: true });
});

module.exports = router;
