// what each role can do. the server checks this; the client copies the same
// map in src/utils/permissions.ts so the UI matches.

const ROLES = ['admin', 'manager', 'employee'];

// admin and manager run the app. employees mostly view, chat, and raise issues.
const CAPABILITIES = {
  admin: [
    'schedule.manage',    // create/edit/delete shifts, autofill, templates, open shifts
    'employees.manage',   // add/edit/remove employees
    'companies.manage',   // add/edit/remove companies
    'hr.access',          // budgets, audit log, promotions, performance, etc.
    'chat.broadcast',     // send to the broadcast-all room
    'comments.resolve',   // resolve/reopen shift issues
    'shifts.approve',     // approve/reject worked shifts
    'availability.approve', // approve/reject the availability employees text in
    'timesheets.manage',  // review, correct, approve and lock time entries, run payroll exports
    'roles.manage',       // change other users' roles
  ],
  manager: [
    'schedule.manage',
    'employees.manage',
    'companies.manage',
    'hr.access',
    'chat.broadcast',
    'comments.resolve',
    'shifts.approve',
    'availability.approve',
    'timesheets.manage',
  ],
  employee: [
    // view, chat, and raise issues aren't gated, so nothing to list here
  ],
};

// an unknown role gets the least access, not the most. real roles come off the
// user record in middleware/auth.js, where the default is still manager.
function normalizeRole(role) {
  return ROLES.includes(role) ? role : 'employee';
}

function can(role, capability) {
  const r = normalizeRole(role);
  return (CAPABILITIES[r] || []).includes(capability);
}

module.exports = { ROLES, CAPABILITIES, normalizeRole, can };
