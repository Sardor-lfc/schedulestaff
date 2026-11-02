const createRouter = require('../utils/createRouter');
const { calendarLimiter } = require('../middleware/rateLimit');
const { findByToken, buildIcs } = require('../services/calendarFeed');

const router = createRouter();

router.get('/:token.ics', calendarLimiter, async (req, res) => {
  try {
    const employee = await findByToken(req.params.token);
    if (!employee) return res.status(404).type('text/plain').send('Calendar not found');

    const domain = (req.headers['x-forwarded-host'] || req.headers.host || 'shiftify').split(':')[0];
    const ics = await buildIcs(employee, domain);

    res.setHeader('Content-Type', 'text/calendar; charset=utf-8');
    res.setHeader('Content-Disposition', 'inline; filename="shifts.ics"');
    res.setHeader('Cache-Control', 'no-store, private');
    res.setHeader('X-Robots-Tag', 'noindex, nofollow');
    res.send(ics);
  } catch (error) {
    console.error('Calendar feed error:', error);
    res.status(500).type('text/plain').send('Failed to build the calendar');
  }
});

module.exports = router;
