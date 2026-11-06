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

async function createNotifications(type, rows) {
  if (rows.length === 0) return 0;

  const startOfDay = new Date();
  startOfDay.setHours(0, 0, 0, 0);

  const existing = await NotificationModel.find({
    type,
    relatedId: { $in: rows.map((row) => row.relatedId) },
    createdAt: { $gte: startOfDay }
  }).select('relatedId').lean();

  const seen = new Set(existing.map((row) => String(row.relatedId)));
  const fresh = rows.filter((row) => !seen.has(String(row.relatedId)));

  if (fresh.length === 0) return 0;

  await NotificationModel.insertMany(fresh.map((row) => ({ ...row, type })));
  return fresh.length;
}

function notifyLeaveRequested(userId, leaveId, message) {
  return createNotification({
    userId,
    type: 'leave_request',
    title: 'New leave request',
    message,
    relatedType: 'leave',
    relatedId: leaveId
  }).catch((err) => console.error('[notify] leave request notification failed:', err.message));
}

function notifyShiftReviewed(shift, reviewer) {
  const approved = shift.approvalStatus === 'approved';
  const when = `${shift.date} shift (${shift.time}-${shift.timeEnd})`;
  const reason = shift.reviewNote ? ` Reason: ${shift.reviewNote}` : '';

  return NotificationModel.create({
    userId: shift.userId,
    type: 'shift_approval',
    title: approved ? 'Shift approved' : 'Shift not approved',
    message: approved
      ? `Your ${when} was approved by ${reviewer}.`
      : `Your ${when} was not approved by ${reviewer}.${reason}`,
    relatedType: 'shift',
    relatedId: shift._id
  });
}

function sameMonthDay(a, b) {
  return a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
}

// birthdays landing on `today`. pass userId for the on-demand refresh; omit
// it for the cron, which sweeps everyone.
async function generateBirthdayNotifications({ today = new Date(), userId } = {}) {
  const filter = { dateOfBirth: { $ne: null } };
  if (userId) filter.userId = userId;

  const employees = await EmployeeModel.find(filter).select('name userId dateOfBirth').lean();

  const rows = employees
    .filter((emp) => emp.dateOfBirth && sameMonthDay(new Date(emp.dateOfBirth), today))
    .map((emp) => ({
      userId: emp.userId,
      title: 'Birthday today',
      message: `${emp.name} has a birthday today. A quick note goes a long way.`,
      relatedType: 'employee',
      relatedId: emp._id
    }));

  return { created: await createNotifications('birthday', rows) };
}

// contracts ending within the next `days` days
async function generateContractExpiryNotifications({ today = new Date(), days = 30, userId } = {}) {
  const cutoff = new Date(today);
  cutoff.setDate(cutoff.getDate() + days);

  const filter = { contractEndDate: { $ne: null, $gte: today, $lte: cutoff } };
  if (userId) filter.userId = userId;

  const employees = await EmployeeModel.find(filter).select('name userId contractEndDate').lean();

  const rows = employees.map((emp) => {
    const end = new Date(emp.contractEndDate);
    const daysLeft = Math.ceil((end - today) / (1000 * 60 * 60 * 24));

    return {
      userId: emp.userId,
      title: 'Contract expiring soon',
      message: `${emp.name}'s contract ends ${end.toISOString().split('T')[0]} (${daysLeft} day${daysLeft === 1 ? '' : 's'} left).`,
      relatedType: 'employee',
      relatedId: emp._id
    };
  });

  return { created: await createNotifications('contract_expiry', rows) };
}

async function generateCredentialExpiryNotifications({ today = new Date(), days = 30, userId } = {}) {
  const cutoff = new Date(today);
  cutoff.setDate(cutoff.getDate() + days);

  const filter = { expiresOn: { $ne: null, $gte: today, $lte: cutoff } };
  if (userId) filter.userId = userId;

  const credentials = await CredentialModel.find(filter).lean();

  const rows = credentials.map((cred) => {
    const end = new Date(cred.expiresOn);
    const daysLeft = Math.ceil((end - today) / (1000 * 60 * 60 * 24));
    const who = cred.employeeName || 'An employee';

    return {
      userId: cred.userId,
      title: 'Credential expiring soon',
      message: `${who}'s ${cred.type} expires ${end.toISOString().split('T')[0]} (${daysLeft} day${daysLeft === 1 ? '' : 's'} left).`,
      relatedType: 'credential',
      relatedId: cred._id
    };
  });

  return { created: await createNotifications('credential_expiry', rows) };
}

module.exports = {
  createNotification,
  createNotifications,
  notifyLeaveRequested,
  notifyShiftReviewed,
  generateBirthdayNotifications,
  generateContractExpiryNotifications,
  generateCredentialExpiryNotifications
};
