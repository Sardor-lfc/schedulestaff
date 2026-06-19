// cron jobs for shift reminders and the daily digest.
// times are server local time, override with env vars for different hours.

const cron = require('node-cron');
const { sendShiftReminders, sendDailyDigest } = require('../services/notifications');

// reminders go out the evening before, digest goes out first thing in the morning
const REMINDER_CRON = process.env.REMINDER_CRON || '0 18 * * *';
const DIGEST_CRON = process.env.DIGEST_CRON || '0 7 * * *';

function startNotificationJobs() {
  cron.schedule(REMINDER_CRON, async () => {
    try {
      const result = await sendShiftReminders();
      console.log(`[notify] reminders run: sent ${result.sent} of ${result.considered}`);
    } catch (error) {
      console.error('[notify] reminder job failed:', error.message);
    }
  });

  cron.schedule(DIGEST_CRON, async () => {
    try {
      const result = await sendDailyDigest();
      console.log(`[notify] digest run: sent ${result.sent}`);
    } catch (error) {
      console.error('[notify] digest job failed:', error.message);
    }
  });

  console.log(`[notify] scheduled reminders (${REMINDER_CRON}) and digest (${DIGEST_CRON})`);
}

module.exports = { startNotificationJobs };
