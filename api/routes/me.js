// employee self-service: my shifts, my timesheet, clocking in as myself.
// everything reads req.employee and req.ownerId, never a name from the client.

const express = require('express');
const TimeLogModel = require('../models/timeLog');
const ShiftModel = require('../models/shift');
const { authenticateToken } = require('../middleware/auth');
const { requireEmployeeSelf } = require('../middleware/employeeContext');
const { getPayRules, entryHours, isOnBreak } = require('../services/timeLogs');
const { myOffers, acceptOffer, declineOffer } = require('../services/shiftOffers');
const { ensureToken, rotateToken, feedUrl } = require('../services/calendarFeed');
const { publishBoardUpdate } = require('../services/boardEvents');
const { buildWeekRangeForDate } = require('../utils/dateRange');
const { invalidateTimeLogs, invalidateShifts } = require('../services/scheduleCache');
const { PUBLISHED_ONLY } = require('../services/schedulePublishing');
const cache = require('../services/cache');
const { round1 } = require('../utils/numbers');
const {
  MAX_CLOCK_OUT_DRIFT_METERS,
  distanceMeters,
  validateCoords,
  findJobSite,
  findJobSites,
  buildPunch
} = require('../services/geofence');

const router = express.Router();

router.use(authenticateToken, requireEmployeeSelf);

function nowParts() {
  const now = new Date();
  const date = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
  const time = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
  return { date, time };
}

// YYYY-MM-DD offset by n days, used for the default schedule window
function shiftDate(base, days) {
  const [y, m, d] = base.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + days));
  return dt.toISOString().split('T')[0];
}

// who am i. no notes or salary, just what i need to see.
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

async function buildMyTimesheet(ownerId, employeeName, start, end) {
  const rules = await getPayRules(ownerId);

  const logs = await TimeLogModel.find({
    userId: ownerId,
    employeeName,
    date: { $gte: start, $lte: end }
  }).sort({ date: 1, clockIn: 1 }).lean();

  const entries = logs.map((l) => ({
    id: l._id,
    date: l.date,
    clockIn: l.clockIn,
    clockOut: l.clockOut,
    approvalStatus: l.approvalStatus,
    locked: l.locked,
    hours: round1(entryHours(l, rules))
  }));

  const totalHours = round1(entries.reduce((sum, e) => sum + e.hours, 0));

  return { week: { start, end }, totalHours, entries };
}

// my upcoming shifts. defaults to today through 30 days out.
router.get('/schedule', async (req, res) => {
  try {
    const from = req.query.from || nowParts().date;
    const to = req.query.to || shiftDate(from, 30);

    const shifts = await cache.getOrSet(
      cache.key('me', req.ownerId, 'schedule', String(req.employee._id), from, to),
      { ttl: cache.TTL.me, tags: cache.tagsFor('me', req.ownerId) },
      () => ShiftModel.find({
        userId: req.ownerId,
        title: req.employee.name,
        date: { $gte: from, $lte: to },
        ...PUBLISHED_ONLY
      }).sort({ date: 1, time: 1 }).lean()
    );

    res.json({ from, to, shifts });
  } catch (error) {
    console.error('My schedule error:', error);
    res.status(500).json({ error: 'Failed to load your schedule' });
  }
});

// my hours for a week. same math as the manager timesheet so the numbers match.
router.get('/timesheet', async (req, res) => {
  try {
    const anchor = req.query.week || nowParts().date;
    const { start, end } = buildWeekRangeForDate(anchor);

    const sheet = await cache.getOrSet(
      cache.key('me', req.ownerId, 'timesheet', String(req.employee._id), start),
      { ttl: cache.TTL.me, tags: cache.tagsFor('me', req.ownerId) },
      () => buildMyTimesheet(req.ownerId, req.employee.name, start, end)
    );

    res.json(sheet);
  } catch (error) {
    console.error('My timesheet error:', error);
    res.status(500).json({ error: 'Failed to load your timesheet' });
  }
});

router.get('/offers', async (req, res) => {
  try {
    const offers = await myOffers(req.employee);
    res.json({ offers });
  } catch (error) {
    console.error('My offers error:', error);
    res.status(500).json({ error: 'Failed to load your offers' });
  }
});

router.post('/offers/:id/accept', async (req, res) => {
  try {
    const result = await acceptOffer(req.employee, req.params.id);
    if (result.error) return res.status(409).json({ error: result.error });

    await invalidateShifts(req.ownerId);
    publishBoardUpdate(req.ownerId);

    res.json({
      message: result.assigned
        ? 'The shift is yours, it is on your schedule now.'
        : 'Nice one. Your manager just has to confirm it.',
      offer: result.offer,
      assigned: result.assigned
    });
  } catch (error) {
    console.error('Accept offer error:', error);
    res.status(500).json({ error: 'Failed to take the shift' });
  }
});

router.post('/offers/:id/decline', async (req, res) => {
  try {
    const result = await declineOffer(req.employee, req.params.id);
    if (result.error) return res.status(409).json({ error: result.error });

    await invalidateShifts(req.ownerId);
    res.json({ message: 'No problem, we will pass it on.', offer: result.offer });
  } catch (error) {
    console.error('Decline offer error:', error);
    res.status(500).json({ error: 'Failed to pass on the shift' });
  }
});

router.get('/calendar', async (req, res) => {
  try {
    const token = await ensureToken(req.employee);
    res.json({ url: feedUrl(req, token) });
  } catch (error) {
    console.error('Calendar link error:', error);
    res.status(500).json({ error: 'Failed to build your calendar link' });
  }
});

router.post('/calendar/rotate', async (req, res) => {
  try {
    const token = await rotateToken(req.employee);
    res.json({
      url: feedUrl(req, token),
      message: 'Old link is dead. Re-subscribe with the new one.'
    });
  } catch (error) {
    console.error('Calendar rotate error:', error);
    res.status(500).json({ error: 'Failed to make a new calendar link' });
  }
});

// what the clock-in screen runs off: today's shifts and whether i'm on the clock.
router.get('/today', async (req, res) => {
  try {
    const date = req.query.date || nowParts().date;

    const shifts = await ShiftModel.find({
      userId: req.ownerId,
      title: req.employee.name,
      date,
      ...PUBLISHED_ONLY
    }).sort({ time: 1 });

    const sites = await findJobSites(req.ownerId, shifts.map((s) => s.company));
    const rows = shifts.map((shift) => ({
      shift,
      jobSite: sites.get(shift.company) || null
    }));

    const openLog = await TimeLogModel.findOne({
      userId: req.ownerId,
      employeeName: req.employee.name,
      clockOut: null
    });

    res.json({ date, shifts: rows, openLog });
  } catch (error) {
    console.error('My today error:', error);
    res.status(500).json({ error: 'Failed to load today' });
  }
});

// only finds a log that's mine, so guessing an id gets you nothing.
function myOpenLog(req, id) {
  return TimeLogModel.findOne({
    _id: id,
    userId: req.ownerId,
    employeeName: req.employee.name
  });
}

// start the clock on one of my shifts. same geofence checks, but fixed to me.
router.post('/clock-in', async (req, res) => {
  try {
    const { shiftId, coords } = req.body;
    if (!shiftId) return res.status(400).json({ error: 'Pick the shift you are starting' });

    const coordsError = validateCoords(coords);
    if (coordsError) return res.status(400).json({ error: coordsError });

    const shift = await ShiftModel.findOne({
      _id: shiftId,
      userId: req.ownerId,
      title: req.employee.name,
      ...PUBLISHED_ONLY
    });
    if (!shift) return res.status(404).json({ error: 'That shift is not on your schedule' });

    const open = await TimeLogModel.findOne({
      userId: req.ownerId,
      employeeName: req.employee.name,
      clockOut: null
    });
    if (open) return res.status(409).json({ error: 'You are already clocked in' });

    const site = await findJobSite(req.ownerId, shift.company);
    if (!site) {
      return res.status(400).json({
        error: `${shift.company} has no job site pinned yet. Your manager needs to set one before you can clock in.`
      });
    }

    const distance = distanceMeters(coords, site);
    if (distance > site.radiusMeters) {
      return res.status(403).json({
        error: `You are ${distance}m from ${site.companyName}. You have to be within ${site.radiusMeters}m of the job site to clock in.`
      });
    }

    const { date, time } = nowParts();
    const log = await TimeLogModel.create({
      userId: req.ownerId,
      employeeName: req.employee.name,
      employeeEmail: req.employee.email || '',
      date,
      clockIn: time,
      clockOut: null,
      shiftId: shift._id,
      jobSite: site,
      clockInLocation: buildPunch(req, coords, distance)
    });

    shift.status = 'in_progress';
    await shift.save();
    await invalidateTimeLogs(req.ownerId);
    await invalidateShifts(req.ownerId);

    res.status(201).json(log);
  } catch (error) {
    console.error('My clock in error:', error);
    res.status(500).json({ error: 'Failed to clock in' });
  }
});

router.post('/:id/break-start', async (req, res) => {
  try {
    const log = await myOpenLog(req, req.params.id);
    if (!log) return res.status(404).json({ error: 'Time log not found' });
    if (log.clockOut) return res.status(409).json({ error: 'This entry is already clocked out' });
    if (isOnBreak(log)) return res.status(409).json({ error: 'Already on a break' });

    log.breaks.push({ start: nowParts().time, end: null, paid: req.body.paid === true });
    await log.save();
    await invalidateTimeLogs(req.ownerId);
    res.json(log);
  } catch (error) {
    console.error('My break start error:', error);
    res.status(500).json({ error: 'Failed to start break' });
  }
});

router.post('/:id/break-end', async (req, res) => {
  try {
    const log = await myOpenLog(req, req.params.id);
    if (!log) return res.status(404).json({ error: 'Time log not found' });

    const open = log.breaks.find((b) => !b.end);
    if (!open) return res.status(409).json({ error: 'Not on a break' });

    const { time } = nowParts();
    // the clock only moves forward, so an end before the start means the break
    // ran over midnight. only the same minute twice has nothing to record.
    if (time === open.start) {
      return res.status(400).json({ error: 'That break has not run long enough to record' });
    }

    open.end = time;
    await log.save();
    await invalidateTimeLogs(req.ownerId);
    res.json(log);
  } catch (error) {
    console.error('My break end error:', error);
    res.status(500).json({ error: 'Failed to end break' });
  }
});

// stop the clock. still on site, and near where i started - no clocking out from the car park.
router.post('/:id/clock-out', async (req, res) => {
  try {
    const log = await myOpenLog(req, req.params.id);
    if (!log) return res.status(404).json({ error: 'Time log not found' });
    if (log.clockOut) return res.status(409).json({ error: 'This entry is already clocked out' });
    if (isOnBreak(log)) return res.status(409).json({ error: 'End the break before clocking out' });

    let punch = null;
    if (log.jobSite && log.clockInLocation) {
      const { coords } = req.body;
      const coordsError = validateCoords(coords);
      if (coordsError) return res.status(400).json({ error: coordsError });

      const fromSite = distanceMeters(coords, log.jobSite);
      if (fromSite > log.jobSite.radiusMeters) {
        return res.status(403).json({
          error: `You are ${fromSite}m from the job site. Clock out on site, within ${log.jobSite.radiusMeters}m.`
        });
      }

      const drift = distanceMeters(coords, log.clockInLocation);
      if (drift > MAX_CLOCK_OUT_DRIFT_METERS) {
        return res.status(403).json({
          error: `You are ${drift}m from where you clocked in. Clock out from the same place you started.`
        });
      }

      punch = buildPunch(req, coords, fromSite);
    }

    const { time } = nowParts();
    log.clockOut = time;
    log.clockOutLocation = punch;
    await log.save();

    if (log.shiftId) {
      await ShiftModel.updateOne(
        { _id: log.shiftId, userId: req.ownerId },
        { status: 'completed' }
      );
      await invalidateShifts(req.ownerId);
    }

    await invalidateTimeLogs(req.ownerId);
    res.json(log);
  } catch (error) {
    console.error('My clock out error:', error);
    res.status(500).json({ error: 'Failed to clock out' });
  }
});

module.exports = router;
