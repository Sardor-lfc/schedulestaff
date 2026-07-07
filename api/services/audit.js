// one place to write audit entries so the trail looks the same no matter
// which feature called it.

const AuditLogModel = require('../models/auditLog');

// caller's IP, preferring the proxy header since we sit behind a load balancer
function clientIp(req) {
  const forwarded = req.headers['x-forwarded-for'];
  if (forwarded) return forwarded.split(',')[0].trim();
  return req.socket?.remoteAddress || req.ip || 'unknown';
}

// never throws - a failed log shouldn't undo the action that triggered it
async function recordAudit(req, { action, entityType, entityId, entityName, changes = [], summary }) {
  try {
    await AuditLogModel.create({
      userId: req.user.id,
      actorId: req.user.id,
      actorName: req.user.fullName || req.user.username || 'Unknown',
      action,
      entityType,
      entityId,
      entityName,
      changes,
      summary,
      ipAddress: clientIp(req)
    });
  } catch (err) {
    console.error('[audit] failed to record:', err.message);
  }
}

// only the fields that changed. stringify so 3000 and "3000" count as equal.
function diffFields(before, after, fields) {
  const changes = [];
  for (const field of fields) {
    const from = before ? before[field] : undefined;
    const to = after ? after[field] : undefined;
    if (String(from ?? '') !== String(to ?? '')) {
      changes.push({ field, from, to });
    }
  }
  return changes;
}

module.exports = { recordAudit, diffFields, clientIp };
