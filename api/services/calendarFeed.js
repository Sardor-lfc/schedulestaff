const crypto = require('crypto');
const CompanyModel = require('../models/company');
const EmployeeModel = require('../models/employee');
const ShiftModel = require('../models/shift');
const { today, addDays } = require('../utils/dateRange');
const { PUBLISHED_ONLY } = require('./schedulePublishing');

const PAST_DAYS = 60;
const FUTURE_DAYS = 180;
const REMINDER_MINUTES = 60;
const PRODUCT_ID = '-//Shiftify//Employee Schedule//EN';

function newToken() {
  return crypto.randomBytes(24).toString('base64url');
}

async function ensureToken(employee) {
  if (!employee.calendarToken) {
    employee.calendarToken = newToken();
    await employee.save();
  }
  return employee.calendarToken;
}

async function rotateToken(employee) {
  employee.calendarToken = newToken();
  await employee.save();
  return employee.calendarToken;
}

function escapeText(value) {
  return String(value || '')
    .replace(/\\/g, '\\\\')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,')
    .replace(/\r?\n/g, '\\n');
}

function fold(line) {
  const bytes = Buffer.from(line, 'utf8');
  if (bytes.length <= 75) return line;

  const chunks = [];
  let start = 0;

  while (start < bytes.length) {
    const limit = chunks.length === 0 ? 75 : 74;
    let end = Math.min(start + limit, bytes.length);

    while (end > start && end < bytes.length && (bytes[end] & 0xc0) === 0x80) {
      end -= 1;
    }

    chunks.push((chunks.length === 0 ? '' : ' ') + bytes.slice(start, end).toString('utf8'));
    start = end;
  }

  return chunks.join('\r\n');
}

function localStamp(date, time) {
  const [hour, minute] = time.split(':');
  return `${date.replace(/-/g, '')}T${hour}${minute}00`;
}

function utcStamp(value) {
  return new Date(value).toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
}

function eventEnd(shift) {
  const date = shift.timeEnd <= shift.time ? addDays(shift.date, 1) : shift.date;
  return localStamp(date, shift.timeEnd);
}

function summaryFor(shift) {
  const label = shift.position || 'Shift';
  return shift.company ? `${label} at ${shift.company}` : label;
}

function descriptionFor(shift) {
  const lines = [`${shift.time} to ${shift.timeEnd}`];

  if (shift.position) lines.push(`Role: ${shift.position}`);
  if (shift.company) lines.push(`Company: ${shift.company}`);
  if (shift.status && shift.status !== 'scheduled') lines.push(`Status: ${shift.status.replace('_', ' ')}`);
  if (shift.swapRequested) lines.push('This shift is up for cover.');
  if (shift.notes) lines.push(shift.notes);

  return lines.join('\n');
}

function buildEvent(shift, locations, domain) {
  const cancelled = shift.status === 'cancelled';
  const lines = [
    'BEGIN:VEVENT',
    `UID:shift-${shift._id}@${domain}`,
    `DTSTAMP:${utcStamp(shift.updatedAt || shift.createdAt || Date.now())}`,
    `DTSTART:${localStamp(shift.date, shift.time)}`,
    `DTEND:${eventEnd(shift)}`,
    `SUMMARY:${escapeText(cancelled ? `Cancelled: ${summaryFor(shift)}` : summaryFor(shift))}`,
    `DESCRIPTION:${escapeText(descriptionFor(shift))}`,
    `STATUS:${cancelled ? 'CANCELLED' : 'CONFIRMED'}`,
    'TRANSP:OPAQUE',
    `SEQUENCE:${Math.floor(new Date(shift.updatedAt || 0).getTime() / 1000)}`
  ];

  const location = locations.get((shift.company || '').toLowerCase());
  if (location) lines.push(`LOCATION:${escapeText(location)}`);

  if (!cancelled) {
    lines.push(
      'BEGIN:VALARM',
      'ACTION:DISPLAY',
      `TRIGGER:-PT${REMINDER_MINUTES}M`,
      `DESCRIPTION:${escapeText(summaryFor(shift))} starts soon`,
      'END:VALARM'
    );
  }

  lines.push('END:VEVENT');
  return lines;
}

async function jobSiteAddresses(userId) {
  const companies = await CompanyModel.find({ userId }).select('companyName jobSite');
  const byName = new Map();

  for (const company of companies) {
    const address = company.jobSite && company.jobSite.address;
    if (address) byName.set(company.companyName.toLowerCase(), address);
  }

  return byName;
}

function findByToken(token) {
  if (typeof token !== 'string' || token.length < 20) return null;
  return EmployeeModel.findOne({ calendarToken: token });
}

async function buildIcs(employee, domain) {
  const from = addDays(today(), -PAST_DAYS);
  const to = addDays(today(), FUTURE_DAYS);

  const [shifts, locations] = await Promise.all([
    ShiftModel.find({
      userId: employee.userId,
      title: employee.name,
      date: { $gte: from, $lte: to },
      ...PUBLISHED_ONLY
    }).sort({ date: 1, time: 1 }),
    jobSiteAddresses(employee.userId)
  ]);

  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    `PRODID:${PRODUCT_ID}`,
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    `X-WR-CALNAME:${escapeText(`${employee.name} shifts`)}`,
    `X-WR-CALDESC:${escapeText('Your Shiftify schedule. It updates on its own.')}`,
    'REFRESH-INTERVAL;VALUE=DURATION:PT1H',
    'X-PUBLISHED-TTL:PT1H'
  ];

  for (const shift of shifts) {
    lines.push(...buildEvent(shift, locations, domain));
  }

  lines.push('END:VCALENDAR');

  return lines.map(fold).join('\r\n') + '\r\n';
}

function feedUrl(req, token) {
  const base = process.env.API_PUBLIC_URL
    || `${req.headers['x-forwarded-proto'] || req.protocol}://${req.headers['x-forwarded-host'] || req.headers.host}`;
  return `${base.replace(/\/$/, '')}/calendar/${token}.ics`;
}

module.exports = {
  ensureToken,
  rotateToken,
  findByToken,
  buildIcs,
  feedUrl
};
