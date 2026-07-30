const EmployeeModel = require('../models/employee');
const SmsBookingModel = require('../models/SmsBooking');

// phone numbers show up in all sorts of formats, so try a few normalized
// variations against what's stored on the employee record.
// string only. {"$ne": null} would match the first employee and act as them.
async function findEmployeeByPhone(phoneNumber) {
  if (typeof phoneNumber !== 'string' || !phoneNumber.trim()) return null;

  const digitsOnly = phoneNumber.replace(/\D/g, '');
  if (digitsOnly.length < 7) return null;

  const variations = [
    phoneNumber,
    digitsOnly,
    digitsOnly.slice(-10),
    '+' + digitsOnly,
    '+1' + digitsOnly.slice(-10)
  ];

  // the last-10-digits match is loose, so pull two. if a number sits on two
  // accounts we can't tell whose text this is, and shouldn't guess.
  const matches = await EmployeeModel.find({
    phone: { $in: variations },
    employmentStatus: { $in: ['Active', null, undefined] }
  }).limit(2);

  if (matches.length > 1) {
    console.warn('[SMS] number matches employees on more than one account, ignoring the message');
    return null;
  }

  return matches[0] || null;
}

async function logSmsBooking(data) {
  try {
    await SmsBookingModel.create({
      ...data,
      direction: 'inbound'
    });
  } catch (error) {
    // logging should never break the actual SMS flow
    console.error('[SMS] Failed to log booking:', error.message);
  }
}

module.exports = { findEmployeeByPhone, logSmsBooking };
