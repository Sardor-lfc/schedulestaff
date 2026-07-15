const { resolveEmployeeContext } = require('../services/employeeAccess');

// gate for the employee-only routes. sets req.employee and req.ownerId so the
// handlers never take an employee name from the client. run after authenticateToken.
async function requireEmployeeSelf(req, res, next) {
  if (!req.user || !req.user.id) {
    return res.status(401).json({ error: 'Authentication required' });
  }
  if (req.user.role !== 'employee') {
    return res.status(403).json({ error: 'This area is for employee accounts' });
  }

  try {
    const ctx = await resolveEmployeeContext(req.user.id);
    if (!ctx) {
      return res.status(403).json({ error: 'Your login is not linked to an employee record yet' });
    }
    req.employee = ctx.employee;
    req.ownerId = ctx.ownerId;
    next();
  } catch (err) {
    console.error('Employee context error:', err);
    res.status(500).json({ error: 'Failed to resolve your account' });
  }
}

module.exports = { requireEmployeeSelf };
