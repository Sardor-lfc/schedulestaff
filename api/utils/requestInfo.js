// small helpers for reading who/what made the request. the browser can't tell
// us its own public IP, so we take it off the request here.

// req.ip, not the raw x-forwarded-for header. express only trusts that header as far
// as "trust proxy" in server.js allows, so a client can't claim any address it likes.
function clientIp(req) {
  return req.ip || req.socket?.remoteAddress || '';
}

function clientDevice(req) {
  return req.headers['user-agent'] || '';
}

module.exports = { clientIp, clientDevice };
