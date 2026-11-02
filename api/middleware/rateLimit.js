const rateLimit = require('express-rate-limit');
const { ipKeyGenerator } = require('express-rate-limit');
const { NODE_ENV } = require('../config/constants');
const { errorBody } = require('../utils/httpError');

// counters live in this process's memory, which is fine for one server. running two
// means each keeps its own count, so move to redis at that point.

const isTest = NODE_ENV === 'test';

function limiter({ windowMs, max, message, keyGenerator }) {
  return rateLimit({
    windowMs,
    limit: max,
    // off in tests. don't use `limit: 0` for this, in v7 that blocks everything.
    skip: () => isTest,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    keyGenerator,
    message: errorBody(429, message),
  });
}

// catch-all so one client can't flood us. high enough that the dashboard's
// burst of requests on load never notices.
const generalLimiter = limiter({
  windowMs: 60 * 1000,
  max: 300,
  message: 'Too many requests. Slow down and try again in a minute.',
});

// login, register, password reset - the ones worth guessing at, so keep it tight.
const authLimiter = limiter({
  windowMs: 15 * 60 * 1000,
  max: 20,
  message: 'Too many attempts from this address. Try again in 15 minutes.',
});

// a guest login writes a real User row, so cap it harder than a login
const guestLimiter = limiter({
  windowMs: 60 * 60 * 1000,
  max: 10,
  message: 'Too many guest sessions from this address. Try again later.',
});

// twilio webhook, keyed on the sender's number so one phone can't drown out the
// rest. ipKeyGenerator groups ipv6 into a /56, or a host walks its own range.
const smsWebhookLimiter = limiter({
  windowMs: 60 * 1000,
  max: 20,
  message: 'Too many messages.',
  keyGenerator: (req) => {
    const from = req.body && req.body.From;
    return typeof from === 'string' && from ? `sms:${from}` : ipKeyGenerator(req.ip);
  },
});

// each call costs money, so lower than the general limit
const aiLimiter = limiter({
  windowMs: 60 * 1000,
  max: 20,
  message: 'Too many AI requests. Wait a minute and try again.',
});

const calendarLimiter = limiter({
  windowMs: 60 * 60 * 1000,
  max: 120,
  message: 'Too many calendar requests. Try again later.',
  keyGenerator: (req) => `cal:${req.params.token || ipKeyGenerator(req.ip)}`,
});

module.exports = {
  generalLimiter,
  authLimiter,
  guestLimiter,
  smsWebhookLimiter,
  aiLimiter,
  calendarLimiter,
};
