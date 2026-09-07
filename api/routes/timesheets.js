const express = require('express');
const DashboardSettingsModel = require('../models/dashboardSettings');
const { authenticateToken } = require('../middleware/auth');
const { requireCapability } = require('../middleware/rbac');
const { recordAudit } = require('../services/audit');
const { resolvePayRules, DEFAULT_PAY_RULES } = require('../config/payRules');
const { invalidateTimeLogs } = require('../services/scheduleCache');
const { invalidateSettings } = require('../services/settings');
const {
  buildTimesheet,
  reviewPeriod,
  lockPeriod,
  toPayrollCsv,
  toEntriesCsv,
  resolvePeriod
} = require('../services/timesheets');

const router = express.Router();

router.use(authenticateToken);
// manager tool. employees see their own hours on the time clock page instead.
router.use(requireCapability('timesheets.manage'));

// ?from=&to= pick the period. no dates means this week.
router.get('/', async (req, res) => {
  try {
    const sheet = await buildTimesheet(req.user.id, req.query.from, req.query.to);
    res.json(sheet);
  } catch (error) {
    console.error('Get timesheet error:', error);
    res.status(500).json({ error: 'Failed to build the timesheet' });
  }
});

// approve and reject differ by one word, so they share a handler.
// leave employeeName off and it does the whole team.
function review(decision) {
  return async (req, res) => {
    try {
      const { from, to } = resolvePeriod(req.body.from, req.body.to);
      const reviewerName = req.user.fullName || req.user.username || 'A manager';

      const count = await reviewPeriod(req.user.id, {
        from,
        to,
        employeeName: req.body.employeeName,
        decision,
        note: req.body.note,
        reviewerName
      });

      const who = req.body.employeeName || 'the whole team';
      await recordAudit(req, {
        action: decision === 'approved' ? 'approve' : 'reject',
        entityType: 'timesheet',
        entityId: null,
        entityName: `${from} to ${to}`,
        summary: `${reviewerName} ${decision} ${count} time entries for ${who} (${from} to ${to})`
      });

      await invalidateTimeLogs(req.user.id);
      res.json({ count, message: `${count} entries ${decision}.` });
    } catch (error) {
      console.error('Review timesheet error:', error);
      res.status(500).json({ error: 'Failed to update the timesheet' });
    }
  };
}

router.post('/approve', review('approved'));
router.post('/reject', review('rejected'));

// there's no undo here, so we make the caller name the period rather than
// defaulting to this week
router.post('/lock', async (req, res) => {
  try {
    const { from, to } = req.body;
    if (!from || !to) {
      return res.status(400).json({ error: 'from and to are required when locking a period' });
    }

    const count = await lockPeriod(req.user.id, { from, to, employeeName: req.body.employeeName });
    const actor = req.user.fullName || req.user.username || 'A manager';

    await recordAudit(req, {
      action: 'lock',
      entityType: 'timesheet',
      entityId: null,
      entityName: `${from} to ${to}`,
      summary: `${actor} locked ${count} approved time entries (${from} to ${to})`
    });

    await invalidateTimeLogs(req.user.id);
    res.json({
      count,
      message: count > 0
        ? `${count} approved entries locked.`
        : 'Nothing to lock. Only approved entries can be locked.'
    });
  } catch (error) {
    console.error('Lock timesheet error:', error);
    res.status(500).json({ error: 'Failed to lock the period' });
  }
});

// CSV for payday. ?detail=entries gives every punch instead of one row per person.
// ?all=true includes unapproved hours, for a dry run before you sign anything off.
router.get('/export.csv', async (req, res) => {
  try {
    const onlyApproved = req.query.all !== 'true';
    const sheet = await buildTimesheet(req.user.id, req.query.from, req.query.to, onlyApproved);

    const csv = req.query.detail === 'entries' ? toEntriesCsv(sheet) : toPayrollCsv(sheet);

    // these come off the query string and go in a header, so date characters only.
    // a quote in there lets the caller add their own filename attributes.
    const safe = (value) => String(value || '').replace(/[^0-9-]/g, '').slice(0, 10);
    const name = `timesheet-${safe(sheet.period.from)}-to-${safe(sheet.period.to)}.csv`;

    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Content-Disposition', `attachment; filename="${name}"`);
    res.send(csv);
  } catch (error) {
    console.error('Export timesheet error:', error);
    res.status(500).json({ error: 'Failed to export the timesheet' });
  }
});

// the overtime and break rules every number above was worked out with
router.get('/pay-rules', async (req, res) => {
  try {
    const settings = await DashboardSettingsModel.findOne({ userId: req.user.id });
    res.json(resolvePayRules(settings));
  } catch (error) {
    console.error('Get pay rules error:', error);
    res.status(500).json({ error: 'Failed to fetch pay rules' });
  }
});

router.put('/pay-rules', async (req, res) => {
  try {
    // only keys we know about, so nobody writes junk into the settings doc
    const payroll = {};
    for (const key of Object.keys(DEFAULT_PAY_RULES)) {
      if (req.body[key] !== undefined) payroll[key] = req.body[key];
    }

    const settings = await DashboardSettingsModel.findOneAndUpdate(
      { userId: req.user.id },
      { $set: { payroll } },
      { new: true, upsert: true, runValidators: true }
    );

    await invalidateSettings(req.user.id);
    res.json(resolvePayRules(settings));
  } catch (error) {
    console.error('Update pay rules error:', error);
    res.status(500).json({ error: 'Failed to save pay rules' });
  }
});

module.exports = router;
