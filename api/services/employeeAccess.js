// ties an employee record to a login and looks it back up on the way in.
// invites are single use - we only ever store the hash, not the raw token.

const crypto = require('crypto');
const EmployeeModel = require('../models/employee');

const INVITE_TTL_MS = 7 * 24 * 60 * 60 * 1000; // 7 days

const hashInviteToken = (raw) => crypto.createHash('sha256').update(raw).digest('hex');

// new invite for an employee. returns the raw token to hand out once.
async function createInvite(employee) {
  const raw = crypto.randomBytes(32).toString('hex');
  employee.inviteTokenHash = hashInviteToken(raw);
  employee.inviteExpires = new Date(Date.now() + INVITE_TTL_MS);
  await employee.save();
  return raw;
}

// the employee a still-valid, unused invite belongs to
async function findByInvite(rawToken) {
  if (!rawToken) return null;
  return EmployeeModel.findOne({
    inviteTokenHash: hashInviteToken(rawToken),
    inviteExpires: { $gt: new Date() },
    linkedUserId: null
  });
}

// the employee for a logged-in user, plus the owner whose org they belong to.
async function resolveEmployeeContext(userId) {
  const employee = await EmployeeModel.findOne({ linkedUserId: userId });
  if (!employee) return null;
  return { employee, ownerId: employee.userId };
}

module.exports = {
  createInvite,
  findByInvite,
  resolveEmployeeContext,
  hashInviteToken,
  INVITE_TTL_MS
};
