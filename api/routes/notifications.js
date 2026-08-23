const express = require('express');
const NotificationModel = require('../models/notification');
const { authenticateToken } = require('../middleware/auth');
const {
  generateBirthdayNotifications,
  generateContractExpiryNotifications,
  generateCredentialExpiryNotifications
} = require('../services/notificationFeed');

const router = express.Router();

router.use(authenticateToken);

// newest notifications for the logged-in account
router.get('/', async (req, res) => {
  try {
    const notifications = await NotificationModel.find({ userId: req.user.id })
      .sort({ createdAt: -1 })
      .limit(Math.min(Number(req.query.limit) || 100, 300));
    res.json(notifications);
  } catch (error) {
    console.error('Get notifications error:', error);
    res.status(500).json({ error: 'Failed to fetch notifications' });
  }
});

// just the unread count, for the navbar bell badge
router.get('/unread-count', async (req, res) => {
  try {
    const count = await NotificationModel.countDocuments({ userId: req.user.id, read: false });
    res.json({ count });
  } catch (error) {
    console.error('Unread count error:', error);
    res.status(500).json({ error: 'Failed to count notifications' });
  }
});

// run the birthday + expiry checks now (this account only) so the page
// fills without waiting for the nightly cron
router.post('/refresh', async (req, res) => {
  try {
    const [birthdays, contracts, credentials] = await Promise.all([
      generateBirthdayNotifications({ userId: req.user.id }),
      generateContractExpiryNotifications({ userId: req.user.id }),
      generateCredentialExpiryNotifications({ userId: req.user.id })
    ]);
    res.json({
      birthdays: birthdays.created,
      contracts: contracts.created,
      credentials: credentials.created
    });
  } catch (error) {
    console.error('Refresh notifications error:', error);
    res.status(500).json({ error: 'Failed to refresh notifications' });
  }
});

router.put('/:id/read', async (req, res) => {
  try {
    const notification = await NotificationModel.findOneAndUpdate(
      { _id: req.params.id, userId: req.user.id },
      { read: true },
      { new: true }
    );
    if (!notification) return res.status(404).json({ error: 'Notification not found' });
    res.json(notification);
  } catch (error) {
    console.error('Mark read error:', error);
    res.status(500).json({ error: 'Failed to update notification' });
  }
});

router.put('/read-all', async (req, res) => {
  try {
    await NotificationModel.updateMany({ userId: req.user.id, read: false }, { read: true });
    res.json({ message: 'All notifications marked as read' });
  } catch (error) {
    console.error('Mark all read error:', error);
    res.status(500).json({ error: 'Failed to update notifications' });
  }
});

module.exports = router;
