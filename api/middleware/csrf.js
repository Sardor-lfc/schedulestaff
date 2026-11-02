const { isAllowedOrigin } = require('../config/cors');
const { sendError } = require('../utils/httpError');

// second layer behind SameSite=Lax. browsers always send Origin on a cross-site
// write, so refuse a wrong one, fall back to Referer, allow when neither is set.

const SAFE_METHODS = new Set(['GET', 'HEAD', 'OPTIONS']);

// paths that prove who they are without a cookie
const EXEMPT_PATHS = [
  '/sms/webhook' // twilio, checked with its request signature instead
];

function sameOriginRequest(req) {
  const host = req.headers['x-forwarded-host'] || req.headers.host;
  if (!host) return false;

  const proto = req.headers['x-forwarded-proto'] || req.protocol;
  return `${proto}://${host}` === req.headers.origin;
}

function verifyOrigin(req, res, next) {
  if (SAFE_METHODS.has(req.method)) return next();
  if (EXEMPT_PATHS.some((path) => req.path.startsWith(path))) return next();

  const origin = req.headers.origin;

  if (origin) {
    if (isAllowedOrigin(origin) || sameOriginRequest(req)) return next();
    return sendError(res, 403, 'Request blocked: origin not allowed');
  }

  // no origin. referer gets stripped a lot, but its what's left to go on.
  const referer = req.headers.referer;
  if (referer) {
    try {
      const refOrigin = new URL(referer).origin;
      if (isAllowedOrigin(refOrigin) || refOrigin === `${req.protocol}://${req.headers.host}`) {
        return next();
      }
      return sendError(res, 403, 'Request blocked: referer not allowed');
    } catch {
      return sendError(res, 403, 'Request blocked: bad referer');
    }
  }

  // neither header, so not a browser and no cookies to abuse
  return next();
}

module.exports = { verifyOrigin };
