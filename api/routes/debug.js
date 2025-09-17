const express = require('express');
const User = require('../models/User');
const { sendPasswordResetEmail } = require('../config/email');

const router = express.Router();

// Debug password route - FOR TESTING ONLY
router.post('/password', async (req, res) => {
  const { username } = req.body;
  try {
    const user = await User.findOne({ username });
    if (user) {
      res.json({
        username: user.username,
        hasPassword: !!user.password,
        passwordLength: user.password ? user.password.length : 0,
        passwordStart: user.password ? user.password.substring(0, 10) + '...' : 'No password'
      });
    } else {
      res.status(404).json({ error: 'User not found' });
    }
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Cleanup duplicate users - FOR TESTING ONLY
router.post('/cleanup-duplicates', async (req, res) => {
  const { username } = req.body;
  try {
    console.log(`Cleaning up duplicates for username: ${username}`);

    // Find all users with this username
    const users = await User.find({ username }).sort({ createdAt: -1 });
    console.log(`Found ${users.length} users with username: ${username}`);

    if (users.length > 1) {
      // Keep the most recent user, remove the rest
      const userToKeep = users[0];
      const usersToRemove = users.slice(1);

      console.log(`Keeping user: ${userToKeep._id} (created: ${userToKeep.createdAt})`);

      for (let user of usersToRemove) {
        console.log(`Removing duplicate user: ${user._id} (created: ${user.createdAt})`);
        await User.findByIdAndDelete(user._id);
      }

      res.json({
        message: `Cleaned up ${usersToRemove.length} duplicate users`,
        keptUser: {
          id: userToKeep._id,
          username: userToKeep.username,
          createdAt: userToKeep.createdAt,
          passwordHash: userToKeep.password?.substring(0, 20) + '...'
        }
      });
    } else {
      res.json({ message: 'No duplicate users found' });
    }
  } catch (error) {
    console.error('Cleanup error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Test email configuration route (for development only)
router.post('/test-email', async (req, res) => {
  if (process.env.NODE_ENV === 'production') {
    return res.status(403).json({ error: 'Test email endpoint disabled in production' });
  }

  const { email } = req.body;
  if (!email) {
    return res.status(400).json({ error: 'Email is required' });
  }

  try {
    const emailResult = await sendPasswordResetEmail(email, 'test-token-123', 'Test User');
    res.json({
      success: emailResult.success,
      message: emailResult.success ? 'Test email sent successfully!' : 'Failed to send test email',
      previewUrl: emailResult.previewUrl,
      error: emailResult.error
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to send test email', details: error.message });
  }
});

// Test route
router.get('/test', function (req, res) {
  res.json('Hello World')
});

// API status check
router.get('/rest', function (req, res) {
  res.json({ data: 'API working' })
});

module.exports = router;