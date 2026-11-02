const { resolveEmployeeContext } = require('../services/employeeAccess');
const { sendError } = require('../utils/httpError');

// gate for the employee-only routes. sets req.employee and req.ownerId so the
// handlers never take an employee name from the client. run after authenticateToken.
async function requireEmployeeSelf(req, res, next) {
  if (!req.user || !req.user.id) {
    return sendError(res, 401, 'Authentication required');
  }
  if (req.user.role !== 'employee') {
    return sendError(res, 403, 'This area is for employee accounts');
  }

  try {
    const ctx = await resolveEmployeeContext(req.user.id);
    if (!ctx) {
      return sendError(res, 403, 'Your login is not linked to an employee record yet');
    }
    req.employee = ctx.employee;
    req.ownerId = ctx.ownerId;
    next();
  } catch (err) {
    console.error('Employee context error:', err);
    sendError(res, 500, 'Failed to resolve your account');
  }
}

module.exports = { requireEmployeeSelf };
