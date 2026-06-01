const EmployeeModel = require('../models/employee');
const SmsBookingModel = require('../models/SmsBooking');

// phone numbers show up in all sorts of formats, so try a few normalized
// variations against what's stored on the employee record
async function findEmployeeByPhone(phoneNumber) {
  const digitsOnly = phoneNumber.replace(/\D/g, '');

  const variations = [
    phoneNumber,
    digitsOnly,
    digitsOnly.slice(-10),
    '+' + digitsOnly,
    '+1' + digitsOnly.slice(-10),
  ];

  return EmployeeModel.findOne({
    phone: { $in: variations },
    employmentStatus: { $in: ['Active', null, undefined] }
  });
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
