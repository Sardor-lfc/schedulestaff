const createRouter = require('../utils/createRouter');
const NotificationModel = require('../models/notification');
const { authenticateToken } = require('../middleware/auth');
const { HttpError } = require('../utils/httpError');
const {
  generateBirthdayNotifications,
  generateContractExpiryNotifications,
  generateCredentialExpiryNotifications
} = require('../services/notificationFeed');

const router = createRouter();

router.use(authenticateToken);

// newest notifications for the logged-in account
router.get('/', async (req, res) => {
  const notifications = await NotificationModel.find({ userId: req.user.id })
    .sort({ createdAt: -1 })
    .limit(Math.min(Number(req.query.limit) || 100, 300));
  res.json(notifications);
});

// just the unread count, for the navbar bell badge
router.get('/unread-count', async (req, res) => {
  const count = await NotificationModel.countDocuments({ userId: req.user.id, read: false });
  res.json({ count });
});

// run the birthday + expiry checks now (this account only) so the page
// fills without waiting for the nightly cron
router.post('/refresh', async (req, res) => {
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
});

router.put('/:id/read', async (req, res) => {
  const notification = await NotificationModel.findOneAndUpdate(
    { _id: req.params.id, userId: req.user.id },
    { read: true },
    { new: true }
  );
  if (!notification) throw new HttpError(404, 'Notification not found');
  res.json(notification);
});

router.put('/read-all', async (req, res) => {
  await NotificationModel.updateMany({ userId: req.user.id, read: false }, { read: true });
  res.json({ message: 'All notifications marked as read' });
});

module.exports = router;
