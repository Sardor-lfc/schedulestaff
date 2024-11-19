const User = require('../models/User');

async function cleanupGuestAccounts() {
  try {
    const result = await User.deleteMany({
      authProvider: 'guest',
      guestExpiresAt: { $lt: new Date() }
    });
    console.log(`Cleaned up ${result.deletedCount} expired guest accounts`);
  } catch (error) {
    console.error('Error cleaning up guest accounts:', error);
  }
}

// Run cleanup daily
setInterval(cleanupGuestAccounts, 24 * 60 * 60 * 1000); 