const express = require('express');
const TimeLogModel = require('../models/timeLog');
const ShiftModel = require('../models/shift');
const { authenticateToken } = require('../middleware/auth');
const { getWeeklySummary } = require('../services/timeLogs');
const { timeToMinutes } = require('../utils/timeUtils');
const {
  MAX_CLOCK_OUT_DRIFT_METERS,
  distanceMeters,
  validateCoords,
  findJobSite,
  buildPunch
} = require('../services/geofence');
const {
  createUserScopedRecord,
  updateUserScopedRecord,
  deleteUserScopedRecord
} = require('../middleware/userScoping');

const router = express.Router();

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
  try {
    const { employee, from, to } = req.query;

    const filter = { userId: req.user.id };
    if (employee) filter.employeeName = { $regex: new RegExp(employee, 'i') };
    if (from || to) {
      filter.date = {};
      if (from) filter.date.$gte = from;
      if (to) filter.date.$lte = to;
    }

    const logs = await TimeLogModel.find(filter)
      .sort({ date: -1, clockIn: -1 })
      .limit(200);

    res.json(logs);
  } catch (error) {
    console.error('Get time logs error:', error);
    res.status(500).json({ error: 'Failed to fetch time logs' });
  }
});

// weekly hours rolled up per employee. ?week picks it, defaults to this week.
router.get('/weekly-summary', async (req, res) => {
  try {
    const summary = await getWeeklySummary(req.user.id, req.query.week);
    res.json(summary);
  } catch (error) {
    console.error('Get weekly summary error:', error);
    res.status(500).json({ error: 'Failed to build weekly summary' });
  }
});

// the shifts an employee can start today, each with its job site. the page uses
// this to show where they're due and whether the site is pinned at all.
router.get('/my-shifts', async (req, res) => {
  try {
    const { employee } = req.query;
    if (!employee) return res.status(400).json({ error: 'employee is required' });

    const date = req.query.date || nowParts().date;

    const shifts = await ShiftModel.find({
      userId: req.user.id,
      title: employee,
      date
    }).sort({ time: 1 });

    const rows = await Promise.all(
      shifts.map(async (shift) => ({
        shift,
        jobSite: await findJobSite(req.user.id, shift.company)
      }))
    );

    // if they're already on the clock, the page hides the start buttons
    const openLog = await TimeLogModel.findOne({
      userId: req.user.id,
      employeeName: employee,
      clockOut: null
    });

    res.json({ date, shifts: rows, openLog });
  } catch (error) {
    console.error('Get my shifts error:', error);
    res.status(500).json({ error: 'Failed to fetch shifts' });
  }
});

// what got recorded for one shift. used by the shift modal so a manager can
// see where the person actually clocked in and out.
router.get('/by-shift/:shiftId', async (req, res) => {
  try {
    const log = await TimeLogModel.findOne({
      userId: req.user.id,
      shiftId: req.params.shiftId
    });
    res.json(log || null);
  } catch (error) {
    console.error('Get shift time log error:', error);
    res.status(500).json({ error: 'Failed to fetch time log' });
  }
});

// start the clock on a shift. we only accept the punch if the coords the browser
// sent put the person at the job site. one open entry per employee at a time, so
// we don't end up with two overlapping "still working" rows.
router.post('/clock-in', async (req, res) => {
  try {
    const { shiftId, coords } = req.body;
    if (!shiftId) {
      return res.status(400).json({ error: 'Pick the shift you are starting' });
    }

    const coordsError = validateCoords(coords);
    if (coordsError) return res.status(400).json({ error: coordsError });

    const shift = await ShiftModel.findOne({ _id: shiftId, userId: req.user.id });
    if (!shift) return res.status(404).json({ error: 'Shift not found' });

    const open = await TimeLogModel.findOne({
      userId: req.user.id,
      employeeName: shift.title,
      clockOut: null
    });
    if (open) {
      return res.status(409).json({ error: `${shift.title} is already clocked in` });
    }

    const site = await findJobSite(req.user.id, shift.company);
    if (!site) {
      return res.status(400).json({
        error: `${shift.company} has no job site pinned yet. A manager needs to set one before anyone can clock in.`
      });
    }

    const distance = distanceMeters(coords, site);
    if (distance > site.radiusMeters) {
      return res.status(403).json({
        error: `You are ${distance}m from ${site.companyName}. You have to be within ${site.radiusMeters}m of the job site to clock in.`
      });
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

    res.status(201).json(log);
  } catch (error) {
    console.error('Clock in error:', error);
    res.status(500).json({ error: 'Failed to clock in' });
  }
});

// stop the clock. two checks: still inside the site radius, and close to the spot
// they clocked in at. the radius alone would let someone finish from the far end
// of a big site, or from the car park.
router.post('/:id/clock-out', async (req, res) => {
  try {
    const log = await TimeLogModel.findOne({ _id: req.params.id, userId: req.user.id });
    if (!log) return res.status(404).json({ error: 'Time log not found' });
    if (log.clockOut) return res.status(409).json({ error: 'This entry is already clocked out' });

    // manual entries have no site to check against, they just close out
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
    // if they somehow clock out before the recorded clock-in time (crossed
    // midnight), leave the time but let the summary treat it as 0 hours
    log.clockOut = time;
    log.clockOutLocation = punch;
    await log.save();

    if (log.shiftId) {
      await ShiftModel.updateOne(
        { _id: log.shiftId, userId: req.user.id },
        { status: 'completed' }
      );
    }

    res.json(log);
  } catch (error) {
    console.error('Clock out error:', error);
    res.status(500).json({ error: 'Failed to clock out' });
  }
});

// manual entry, both times given up front (e.g. logging past hours)
router.post('/', async (req, res) => {
  try {
    const { employeeName, employeeEmail, date, clockIn, clockOut, notes } = req.body;
    if (!employeeName || !date || !clockIn) {
      return res.status(400).json({ error: 'employeeName, date and clockIn are required' });
    }
    if (clockOut && timeToMinutes(clockOut) <= timeToMinutes(clockIn)) {
      return res.status(400).json({ error: 'clockOut must be after clockIn' });
    }

    const log = await createUserScopedRecord(TimeLogModel, req.user.id, {
      employeeName,
      employeeEmail: employeeEmail || '',
      date,
      clockIn,
      clockOut: clockOut || null,
      notes: notes || ''
    });

    res.status(201).json(log);
  } catch (error) {
    console.error('Create time log error:', error);
    res.status(500).json({ error: 'Failed to create time log' });
  }
});

router.put('/:id', async (req, res) => {
  try {
    const updateData = { ...req.body };
    delete updateData.userId;

    // a punch is a record of where someone was, so it's read only once written.
    // times and notes can still be corrected.
    delete updateData.shiftId;
    delete updateData.jobSite;
    delete updateData.clockInLocation;
    delete updateData.clockOutLocation;

    const clockIn = updateData.clockIn;
    const clockOut = updateData.clockOut;
    if (clockIn && clockOut && timeToMinutes(clockOut) <= timeToMinutes(clockIn)) {
      return res.status(400).json({ error: 'clockOut must be after clockIn' });
    }

    const log = await updateUserScopedRecord(TimeLogModel, req.user.id, req.params.id, updateData);
    if (!log) return res.status(404).json({ error: 'Time log not found' });

    res.json(log);
  } catch (error) {
    console.error('Update time log error:', error);
    res.status(500).json({ error: 'Failed to update time log' });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    const log = await deleteUserScopedRecord(TimeLogModel, req.user.id, req.params.id);
    if (!log) return res.status(404).json({ error: 'Time log not found' });
    res.json({ message: 'Time log deleted' });
  } catch (error) {
    console.error('Delete time log error:', error);
    res.status(500).json({ error: 'Failed to delete time log' });
  }
});

module.exports = router;
