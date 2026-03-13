// thin wrapper around twilio so we dont scatter twilio logic everywhere
// if twilio creds are missing, we log a warning and skip sending (useful for dev/testing)

const { TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN, TWILIO_PHONE_NUMBER } = require('../config/constants');

let client = null;

function getTwilioClient() {
  if (client) return client;

  if (!TWILIO_ACCOUNT_SID || !TWILIO_AUTH_TOKEN) {
    console.warn('[SMS] Twilio credentials not configured - SMS sending is disabled');
    return null;
  }

  const twilio = require('twilio');
  client = twilio(TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN);
  return client;
}

// send an SMS reply to a phone number
// returns the message SID if sent, null if twilio isnt configured
async function sendSms(to, body) {
  const twilioClient = getTwilioClient();

  if (!twilioClient) {
    console.log(`[SMS] Would send to ${to}: ${body}`);
    return null;
  }

  if (!TWILIO_PHONE_NUMBER) {
    console.warn('[SMS] TWILIO_PHONE_NUMBER not set - cant send messages');
    return null;
  }

  try {
    const message = await twilioClient.messages.create({
      body,
      from: TWILIO_PHONE_NUMBER,
      to
    });

    console.log(`[SMS] Sent to ${to}, SID: ${message.sid}`);
    return message.sid;
  } catch (error) {
    console.error(`[SMS] Failed to send to ${to}:`, error.message);
    throw error;
  }
}

// check if twilio is properly configured
function isTwilioConfigured() {
  return !!(TWILIO_ACCOUNT_SID && TWILIO_AUTH_TOKEN && TWILIO_PHONE_NUMBER);
}

module.exports = { sendSms, isTwilioConfigured };
