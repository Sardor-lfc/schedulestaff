const express = require('express');
const { authenticateToken } = require('../middleware/auth');
const { requireCapability } = require('../middleware/rbac');
const { attendanceAnalytics } = require('../services/attendance');
const cache = require('../services/cache');

const router = express.Router();

router.use(authenticateToken);
router.use(requireCapability('hr.access'));

// attendance analytics for a month. defaults to the current month if the
// client doesn't pass one. month format is YYYY-MM.
router.get('/analytics', async (req, res) => {
  try {
    const month = req.query.month || new Date().toISOString().slice(0, 7);
    const closed = month < new Date().toISOString().slice(0, 7);

    const data = await cache.getOrSet(
      cache.key('attendance', req.user.id, month),
      {
        ttl: closed ? cache.TTL.attendanceClosed : cache.TTL.attendanceOpen,
        tags: cache.tagsFor('attendance', req.user.id)
      },
      () => attendanceAnalytics(req.user.id, month)
    );
    res.json(data);
  } catch (error) {
    console.error('Attendance analytics error:', error);
    res.status(500).json({ error: 'Failed to build attendance analytics' });
  }
});

module.exports = router;
