// Twilio expects an XML (TwiML) reply, so any text we send back has to be
// XML-escaped first or a stray & or < will break the response.
function escapeXml(str) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function sendTwimlResponse(res, message) {
  res.type('text/xml');
  res.send(`<?xml version="1.0" encoding="UTF-8"?><Response><Message>${escapeXml(message)}</Message></Response>`);
}

module.exports = { escapeXml, sendTwimlResponse };
