// cron jobs for shift reminders and the daily digest.
// times are server local time, override with env vars for different hours.

const cron = require('node-cron');
const { sendShiftReminders, sendDailyDigest } = require('../services/notifications');
const {
  generateBirthdayNotifications,
  generateContractExpiryNotifications,
  generateCredentialExpiryNotifications
} = require('../services/notificationFeed');
const { isEnabled } = require('../services/analyticsClient');
const { trainEveryAccount } = require('../services/riskClient');
const { runEscalations } = require('../services/shiftOffers');
const { notifyAccountsWithProblems } = require('../services/coverageAlerts');

// reminders go out the evening before, digest goes out first thing in the morning
const REMINDER_CRON = process.env.REMINDER_CRON || '0 18 * * *';
const DIGEST_CRON = process.env.DIGEST_CRON || '0 7 * * *';
// birthday + expiry checks, once a day
const FEED_CRON = process.env.FEED_CRON || '0 6 * * *';
const RISK_TRAINING_CRON = process.env.RISK_TRAINING_CRON || '0 3 * * *';
const OFFER_CRON = process.env.OFFER_CRON || '*/2 * * * *';
// early enough that a gap in the coming week is still fixable that morning
const COVERAGE_CRON = process.env.COVERAGE_CRON || '30 6 * * *';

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

  cron.schedule(FEED_CRON, async () => {
    try {
      const birthdays = await generateBirthdayNotifications();
      const contracts = await generateContractExpiryNotifications();
      const credentials = await generateCredentialExpiryNotifications();
      console.log(
        `[notify] feed run: ${birthdays.created} birthday, ${contracts.created} contract, ` +
        `${credentials.created} credential alerts`
      );
    } catch (error) {
      console.error('[notify] feed job failed:', error.message);
    }
  });

  cron.schedule(COVERAGE_CRON, async () => {
    try {
      const result = await notifyAccountsWithProblems();
      console.log(`[coverage] scan run: told ${result.notified} of ${result.accounts} accounts`);
    } catch (error) {
      console.error('[coverage] scan job failed:', error.message);
    }
  });

  cron.schedule(OFFER_CRON, async () => {
    try {
      const result = await runEscalations();
      if (result.expired > 0) {
        console.log(
          `[offers] cascade run: ${result.expired} expired, ` +
          `${result.widened} widened, ${result.sent} new offers`
        );
      }
    } catch (error) {
      console.error('[offers] cascade job failed:', error.message);
    }
  });

  if (isEnabled()) {
    cron.schedule(RISK_TRAINING_CRON, async () => {
      try {
        const result = await trainEveryAccount();
        console.log(
          `[risk] training run: ${result.trained} model, ${result.baseline} baseline, ` +
          `${result.failed} failed of ${result.accounts} accounts`
        );
      } catch (error) {
        console.error('[risk] training job failed:', error.message);
      }
    });
  }

  console.log(`[notify] scheduled reminders (${REMINDER_CRON}), digest (${DIGEST_CRON}), feed (${FEED_CRON})`);
  console.log(`[offers] scheduled the offer cascade (${OFFER_CRON})`);
  console.log(`[coverage] scheduled the schedule scan (${COVERAGE_CRON})`);
  if (isEnabled()) console.log(`[risk] scheduled no-show model training (${RISK_TRAINING_CRON})`);
}

module.exports = { startNotificationJobs };
