const twilio = require('twilio');
const dotenv = require('dotenv');

dotenv.config();

const accountSid = process.env.TWILIO_ACCOUNT_SID;
const authToken = process.env.TWILIO_AUTH_TOKEN;
const twilioPhoneNumber = process.env.TWILIO_PHONE_NUMBER;

const client = twilio(accountSid, authToken);

function sendSMS(to, message) {
  return client.messages.create({
    body: message,
    from: twilioPhoneNumber,
    to: to
  });
}

function validatePhoneNumber(phoneNumber) {
  const phoneRegex = /^\+[1-9]\d{1,14}$/;
  return phoneRegex.test(phoneNumber);
}

function formatPhoneNumber(phoneNumber) {
  const digits = phoneNumber.replace(/\D/g, '');
  return digits.startsWith('+') ? digits : `+${digits}`;
}

module.exports = {
  sendSMS,
  validatePhoneNumber,
  formatPhoneNumber
}; 