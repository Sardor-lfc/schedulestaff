// copy of api/config/roles.js. the server does the real check; this just
// decides what the UI shows. keep the two in sync.

export type Role = 'admin' | 'manager' | 'employee';

export type Capability =
  | 'schedule.manage'
  | 'employees.manage'
  | 'companies.manage'
  | 'hr.access'
  | 'chat.broadcast'
  | 'comments.resolve'
  | 'shifts.approve'
  | 'availability.approve'
  | 'timesheets.manage'
  | 'roles.manage';

const CAPABILITIES: Record<Role, Capability[]> = {
  admin: [
    'schedule.manage',
    'employees.manage',
    'companies.manage',
    'hr.access',
    'chat.broadcast',
    'comments.resolve',
    'shifts.approve',
    'availability.approve',
    'timesheets.manage',
    'roles.manage',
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
  employee: [],
};

// missing or bad role becomes manager, same as the server
export function normalizeRole(role?: string | null): Role {
  if (role === 'admin' || role === 'manager' || role === 'employee') return role;
  return 'manager';
}

export function can(role: string | null | undefined, capability: Capability): boolean {
  return CAPABILITIES[normalizeRole(role)].includes(capability);
}

export const ROLE_LABELS: Record<Role, string> = {
  admin: 'Admin',
  manager: 'Manager',
  employee: 'Employee',
};
