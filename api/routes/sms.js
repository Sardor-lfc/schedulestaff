const express = require('express');
const SmsBookingModel = require('../models/SmsBooking');
const { isTwilioConfigured } = require('../services/twilioClient');
const { authenticateToken } = require('../middleware/auth');
const { handleIncomingSms } = require('../services/smsCommands');
const { sendTwimlResponse } = require('../utils/twiml');

const router = express.Router();

// Twilio calls this when an SMS comes in. No auth here since the caller
// is Twilio, not a logged-in user.
router.post('/webhook', async (req, res) => {
  const { Body, From } = req.body;

  if (!Body || !From) {
    return res.status(400).send('<Response><Message>Bad request</Message></Response>');
  }

  try {
    await handleIncomingSms(res, { Body, From });
  } catch (error) {
    console.error('[SMS] Error processing message:', error);
    return sendTwimlResponse(res,
      'Something went wrong processing your message. Please try again or contact your manager.'
    );
  }
});

// Everything below is for the admin dashboard and needs a logged-in user.

router.get('/logs', authenticateToken, async (req, res) => {
  try {
    const { page = 1, limit = 50 } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);

    const [logs, total] = await Promise.all([
      SmsBookingModel.find({ userId: req.user.id })
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(parseInt(limit)),
      SmsBookingModel.countDocuments({ userId: req.user.id })
    ]);

    res.json({ logs, total, page: parseInt(page), totalPages: Math.ceil(total / parseInt(limit)) });
  } catch (error) {
    console.error('Get SMS logs error:', error);
    res.status(500).json({ error: 'Failed to fetch SMS logs' });
  }
});

router.get('/stats', authenticateToken, async (req, res) => {
  try {
    const userId = req.user.id;

    // unknown_number messages have no userId since the sender wasnt matched
    // to any employee. counting them per-user would cross tenants, so we
    // just return 0. surface this elsewhere if you need a system-wide count
    const [total, successful, failed] = await Promise.all([
      SmsBookingModel.countDocuments({ userId }),
      SmsBookingModel.countDocuments({ userId, status: 'success' }),
      SmsBookingModel.countDocuments({ userId, status: { $in: ['failed', 'parse_error'] } }),
    ]);
    const unknownNumber = 0;

    res.json({ total, successful, failed, unknownNumber });
  } catch (error) {
    console.error('Get SMS stats error:', error);
    res.status(500).json({ error: 'Failed to fetch SMS stats' });
  }
});

router.get('/config-status', authenticateToken, async (req, res) => {
  res.json({ configured: isTwilioConfigured() });
});

module.exports = router;
