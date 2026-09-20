// shift reminders for employees and a daily digest for managers.
// the cron jobs in jobs/scheduler.js call these.

const ShiftModel = require('../models/shift');
const EmployeeModel = require('../models/employee');
const UserModel = require('../models/User');
const DashboardSettingsModel = require('../models/dashboardSettings');
const SmsBookingModel = require('../models/SmsBooking');
const { sendSms } = require('./twilioClient');
const { sendEmail } = require('../config/email');
const { PUBLISHED_ONLY } = require('./schedulePublishing');

function dateStr(date) {
  return date.toISOString().split('T')[0];
}

function addDays(base, days) {
  const d = new Date(base);
  d.setDate(d.getDate() + days);
  return d;
}

// settings are per manager account. a manager who never opened the settings
// page has no record, so fall back to the same defaults the UI shows.
async function getNotificationPrefs(userId, cache) {
  const key = String(userId);
  if (cache.has(key)) return cache.get(key);

  const settings = await DashboardSettingsModel.findOne({ userId });
  const prefs = settings?.notifications || {
    shiftReminders: true,
    emailNotifications: false
  };

  cache.set(key, prefs);
  return prefs;
}

// keep a record of reminders we send so the admin SMS log shows them too
async function logOutboundSms(shift, phone, body) {
  try {
    await SmsBookingModel.create({
      phoneNumber: phone,
      messageBody: body,
      direction: 'outbound',
      parsedCommand: 'REMINDER',
      employeeName: shift.title,
      shiftId: shift._id,
      userId: shift.userId,
      status: 'info',
      responseMessage: body
    });
  } catch (error) {
    console.error('[notify] failed to log outbound sms:', error.message);
  }
}

function reminderEmailHtml(shift) {
  return `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2 style="color: #6366f1;">Shift Reminder</h2>
      <p>Hi ${shift.title},</p>
      <p>This is a reminder that you have a shift coming up:</p>
      <p style="font-size: 16px;"><strong>${shift.date}</strong><br>${shift.time} - ${shift.timeEnd}</p>
      <p>Reply YES to confirm or NO if you can't make it.</p>
    </div>
  `;
}

function digestEmailHtml(date, shifts) {
  if (shifts.length === 0) {
    return `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #6366f1;">Schedule for ${date}</h2>
        <p>Nobody is scheduled for this day yet.</p>
      </div>
    `;
  }

  const rows = shifts.map(s => {
    const state = s.confirmation || 'pending';
    return `<li>${s.time} - ${s.timeEnd} — ${s.title} (${state})</li>`;
  }).join('');

  return `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2 style="color: #6366f1;">Schedule for ${date}</h2>
      <p>You have ${shifts.length} shift(s) scheduled:</p>
      <ul>${rows}</ul>
    </div>
  `;
}

// reminds employees about their shifts on targetDate (tomorrow by default).
// texts them if we have a phone, emails them if the manager turned email on.
async function sendShiftReminders(targetDate = addDays(new Date(), 1)) {
  const date = dateStr(targetDate);

  const shifts = await ShiftModel.find({
    date,
    status: { $nin: ['cancelled', 'completed'] },
    reminderSentAt: { $exists: false },
    ...PUBLISHED_ONLY
  });

  const employees = await EmployeeModel.find({
    userId: { $in: [...new Set(shifts.map((shift) => String(shift.userId)))] },
    name: { $in: [...new Set(shifts.map((shift) => shift.title))] }
  }).select('name userId phone').lean();

  const employeeByOwnerAndName = new Map(
    employees.map((employee) => [`${employee.userId}:${employee.name}`, employee])
  );

  const prefsCache = new Map();
  let sent = 0;

  for (const shift of shifts) {
    const prefs = await getNotificationPrefs(shift.userId, prefsCache);
    if (!prefs.shiftReminders) continue;

    const employee = employeeByOwnerAndName.get(`${shift.userId}:${shift.title}`);

    const message =
      `Reminder: you have a shift on ${shift.date} from ${shift.time} to ${shift.timeEnd}.\n` +
      `Reply YES to confirm or NO if you can't make it.`;

    let delivered = false;

    if (employee?.phone) {
      try {
        await sendSms(employee.phone, message);
        await logOutboundSms(shift, employee.phone, message);
        delivered = true;
      } catch (error) {
        console.error('[notify] reminder sms failed:', error.message);
      }
    }

    if (prefs.emailNotifications && shift.email) {
      try {
        await sendEmail(shift.email, 'Shift reminder', reminderEmailHtml(shift));
        delivered = true;
      } catch (error) {
        console.error('[notify] reminder email failed:', error.message);
      }
    }

    // mark it even when we couldn't reach them, otherwise a shift with no
    // phone/email keeps getting picked up on every run
    shift.reminderSentAt = new Date();
    await shift.save();
    if (delivered) sent++;
  }

  return { sent, considered: shifts.length };
}

// emails each manager who opted in a summary of the day's shifts.
async function sendDailyDigest(targetDate = new Date()) {
  const date = dateStr(targetDate);

  const optedIn = await DashboardSettingsModel.find({
    'notifications.dailyDigest': true,
    'notifications.emailNotifications': true
  });

  const managers = await UserModel.find({
    _id: { $in: optedIn.map((settings) => settings.userId) }
  }).select('email').lean();

  const emailByUserId = new Map(managers.map((user) => [String(user._id), user.email]));

  let sent = 0;

  for (const settings of optedIn) {
    const email = emailByUserId.get(String(settings.userId));
    if (!email) continue;

    const shifts = await ShiftModel.find({
      userId: settings.userId,
      date,
      status: { $ne: 'cancelled' }
    }).sort({ time: 1 });

    try {
      await sendEmail(email, `Your schedule for ${date}`, digestEmailHtml(date, shifts));
      sent++;
    } catch (error) {
      console.error('[notify] digest email failed:', error.message);
    }
  }

  return { sent };
}

module.exports = { sendShiftReminders, sendDailyDigest };
