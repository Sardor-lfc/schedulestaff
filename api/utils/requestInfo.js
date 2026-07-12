// small helpers for reading who/what made the request. the browser can't tell
// us its own public IP, so we take it off the request here.

function clientIp(req) {
  const forwarded = req.headers['x-forwarded-for'];
  if (forwarded) {
    // proxies append to this list, the first entry is the original caller
    return forwarded.split(',')[0].trim();
  }
  return req.socket?.remoteAddress || '';
}

function clientDevice(req) {
  return req.headers['user-agent'] || '';
}

module.exports = { clientIp, clientDevice };
