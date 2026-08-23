// builds the notification feed: birthdays, contract and credential expiries,
// leave requests.
// the cron runs the birthday/expiry generators daily; the leave route calls
// createNotification directly.

const NotificationModel = require('../models/notification');
const EmployeeModel = require('../models/employee');
const CredentialModel = require('../models/credential');

// skip if an identical one already went out today, so the daily cron doesn't
// stack up the same alert.
async function createNotification({ userId, type, title, message, relatedType, relatedId }) {
  const startOfDay = new Date();
  startOfDay.setHours(0, 0, 0, 0);

  const existing = await NotificationModel.findOne({
    userId,
    type,
    relatedId: relatedId || null,
    createdAt: { $gte: startOfDay }
  });
  if (existing) return existing;

  return NotificationModel.create({ userId, type, title, message, relatedType, relatedId });
}

function sameMonthDay(a, b) {
  return a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
}

// birthdays landing on `today`. pass userId for the on-demand refresh; omit
// it for the cron, which sweeps everyone.
async function generateBirthdayNotifications({ today = new Date(), userId } = {}) {
  const filter = { dateOfBirth: { $ne: null } };
  if (userId) filter.userId = userId;

  const employees = await EmployeeModel.find(filter);
  let created = 0;

  for (const emp of employees) {
    if (!emp.dateOfBirth || !sameMonthDay(new Date(emp.dateOfBirth), today)) continue;
    await createNotification({
      userId: emp.userId,
      type: 'birthday',
      title: 'Birthday today',
      message: `${emp.name} has a birthday today. A quick note goes a long way.`,
      relatedType: 'employee',
      relatedId: emp._id
    });
    created++;
  }
  return { created };
}

// contracts ending within the next `days` days
async function generateContractExpiryNotifications({ today = new Date(), days = 30, userId } = {}) {
  const cutoff = new Date(today);
  cutoff.setDate(cutoff.getDate() + days);

  const filter = { contractEndDate: { $ne: null, $gte: today, $lte: cutoff } };
  if (userId) filter.userId = userId;

  const employees = await EmployeeModel.find(filter);
  let created = 0;

  for (const emp of employees) {
    const end = new Date(emp.contractEndDate);
    const daysLeft = Math.ceil((end - today) / (1000 * 60 * 60 * 24));
    await createNotification({
      userId: emp.userId,
      type: 'contract_expiry',
      title: 'Contract expiring soon',
      message: `${emp.name}'s contract ends ${end.toISOString().split('T')[0]} (${daysLeft} day${daysLeft === 1 ? '' : 's'} left).`,
      relatedType: 'employee',
      relatedId: emp._id
    });
    created++;
  }
  return { created };
}

async function generateCredentialExpiryNotifications({ today = new Date(), days = 30, userId } = {}) {
  const cutoff = new Date(today);
  cutoff.setDate(cutoff.getDate() + days);

  const filter = { expiresOn: { $ne: null, $gte: today, $lte: cutoff } };
  if (userId) filter.userId = userId;

  const credentials = await CredentialModel.find(filter);
  let created = 0;

  for (const cred of credentials) {
    const end = new Date(cred.expiresOn);
    const daysLeft = Math.ceil((end - today) / (1000 * 60 * 60 * 24));
    const who = cred.employeeName || 'An employee';
    await createNotification({
      userId: cred.userId,
      type: 'credential_expiry',
      title: 'Credential expiring soon',
      message: `${who}'s ${cred.type} expires ${end.toISOString().split('T')[0]} (${daysLeft} day${daysLeft === 1 ? '' : 's'} left).`,
      relatedType: 'credential',
      relatedId: cred._id
    });
    created++;
  }
  return { created };
}

module.exports = {
  createNotification,
  generateBirthdayNotifications,
  generateContractExpiryNotifications,
  generateCredentialExpiryNotifications
};
