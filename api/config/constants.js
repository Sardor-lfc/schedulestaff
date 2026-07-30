require('dotenv').config();

// fail fast on boot if required secrets are missing
// these are not safe to default to anything
const requiredEnv = ['JWT_SECRET', 'SESSION_SECRET', 'MONGODB_URI'];
const missing = requiredEnv.filter((key) => !process.env[key]);

if (missing.length > 0) {
  console.error(`Missing required env vars: ${missing.join(', ')}`);
  process.exit(1);
}

// a weak secret means anyone can make a token that says they are you. warn only,
// a running deploy shouldn't die on a boot check.
// new one: node -e "console.log(require('crypto').randomBytes(48).toString('base64url'))"
const MIN_SECRET_LENGTH = 32;
const PLACEHOLDERS = ['your-jwt-secret-key-here', 'secret', 'changeme', 'generate-a-secret'];

for (const key of ['JWT_SECRET', 'SESSION_SECRET']) {
  const value = process.env[key] || '';

  if (value.length < MIN_SECRET_LENGTH) {
    console.warn(`[security] ${key} is only ${value.length} characters, use at least ${MIN_SECRET_LENGTH}`);
  }
  if (PLACEHOLDERS.some((p) => value.toLowerCase().includes(p))) {
    console.error(`[security] ${key} still looks like the example value, replace it`);
  }
}

module.exports = {
  PORT: process.env.PORT || 4000,
  JWT_SECRET: process.env.JWT_SECRET,
  NODE_ENV: process.env.NODE_ENV || 'development',
  MONGODB_URI: process.env.MONGODB_URI,
  SESSION_SECRET: process.env.SESSION_SECRET,
  CLIENT_URL: process.env.CLIENT_URL,
  OPENAI_API_KEY: process.env.OPENAI_API_KEY,
  TWILIO_ACCOUNT_SID: process.env.TWILIO_ACCOUNT_SID,
  TWILIO_AUTH_TOKEN: process.env.TWILIO_AUTH_TOKEN,
  TWILIO_PHONE_NUMBER: process.env.TWILIO_PHONE_NUMBER
};
