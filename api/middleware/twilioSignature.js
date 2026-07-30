const twilio = require('twilio');
const { TWILIO_AUTH_TOKEN, NODE_ENV } = require('../config/constants');

// this only knows who you are from the From field, and numbers aren't secret. so
// rebuild the signature twilio sends with the auth token, and compare it.
function verifyTwilioSignature(req, res, next) {
  if (!TWILIO_AUTH_TOKEN) {
    // no token means sms is off anyway. allow in dev so curl works, never in prod.
    if (NODE_ENV === 'production') {
      console.error('[SMS] TWILIO_AUTH_TOKEN is not set - refusing unsigned webhook');
      return res.status(503).type('text/xml').send(
        '<?xml version="1.0" encoding="UTF-8"?><Response/>'
      );
    }
    console.warn('[SMS] TWILIO_AUTH_TOKEN not set - skipping signature check (dev only)');
    return next();
  }

  const signature = req.headers['x-twilio-signature'];
  if (!signature) {
    return res.status(403).type('text/xml').send(
      '<?xml version="1.0" encoding="UTF-8"?><Response/>'
    );
  }

  // twilio signed the public url, so rebuild that, not what the proxy handed us
  const proto = req.headers['x-forwarded-proto'] || req.protocol;
  const host = req.headers['x-forwarded-host'] || req.headers.host;
  const url = `${proto}://${host}${req.originalUrl}`;

  const valid = twilio.validateRequest(TWILIO_AUTH_TOKEN, signature, url, req.body || {});

  if (!valid) {
    console.warn('[SMS] rejected webhook with a bad signature');
    return res.status(403).type('text/xml').send(
      '<?xml version="1.0" encoding="UTF-8"?><Response/>'
    );
  }

  next();
}

module.exports = { verifyTwilioSignature };
