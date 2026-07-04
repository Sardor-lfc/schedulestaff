const express = require('express');
const TimeLogModel = require('../models/timeLog');
const { authenticateToken } = require('../middleware/auth');
const { getWeeklySummary } = require('../services/timeLogs');
const { timeToMinutes } = require('../utils/timeUtils');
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

// start the clock for someone. one open entry per employee at a time, so we
// don't end up with two overlapping "still working" rows.
router.post('/clock-in', async (req, res) => {
  try {
    const { employeeName, employeeEmail } = req.body;
    if (!employeeName) {
      return res.status(400).json({ error: 'employeeName is required' });
    }

    const open = await TimeLogModel.findOne({
      userId: req.user.id,
      employeeName,
      clockOut: null
    });
    if (open) {
      return res.status(409).json({ error: `${employeeName} is already clocked in` });
    }

    const { date, time } = nowParts();
    const log = await createUserScopedRecord(TimeLogModel, req.user.id, {
      employeeName,
      employeeEmail: employeeEmail || '',
      date,
      clockIn: time,
      clockOut: null
    });

    res.status(201).json(log);
  } catch (error) {
    console.error('Clock in error:', error);
    res.status(500).json({ error: 'Failed to clock in' });
  }
});

// stop the clock on an open entry
router.post('/:id/clock-out', async (req, res) => {
  try {
    const log = await TimeLogModel.findOne({ _id: req.params.id, userId: req.user.id });
    if (!log) return res.status(404).json({ error: 'Time log not found' });
    if (log.clockOut) return res.status(409).json({ error: 'This entry is already clocked out' });

    const { time } = nowParts();
    // if they somehow clock out before the recorded clock-in time (crossed
    // midnight), leave the time but let the summary treat it as 0 hours
    log.clockOut = time;
    await log.save();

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
