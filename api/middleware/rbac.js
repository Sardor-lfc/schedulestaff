const { can, normalizeRole } = require('../config/roles');
const { sendError } = require('../utils/httpError');

// block a route unless the user's role has the capability.
// run this after authenticateToken, it needs req.user.
function requireCapability(capability) {
  return (req, res, next) => {
    if (!req.user) {
      return sendError(res, 401, 'Authentication required');
    }
    if (!can(req.user.role, capability)) {
      return sendError(res, 403, 'You do not have permission to do this', {
        requiredCapability: capability,
        yourRole: normalizeRole(req.user.role)
      });
    }
    next();
  };
}

// same idea, but check against a plain list of roles
function requireRole(...allowed) {
  return (req, res, next) => {
    if (!req.user) {
      return sendError(res, 401, 'Authentication required');
    }
    if (!allowed.includes(normalizeRole(req.user.role))) {
      return sendError(res, 403, 'You do not have permission to do this', {
        allowedRoles: allowed,
        yourRole: normalizeRole(req.user.role)
      });
    }
    next();
  };
}

module.exports = { requireCapability, requireRole };
