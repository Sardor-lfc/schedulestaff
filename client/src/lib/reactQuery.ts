import { QueryClient } from '@tanstack/react-query';

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // fresh for 5 minutes, so going back to a page costs no request
      staleTime: 5 * 60 * 1000,
      // kept for another 10 after nothing uses it, in case you come back
      gcTime: 10 * 60 * 1000,

      retry: 1,
      retryDelay: 1000,

      refetchOnWindowFocus: false,
      refetchOnReconnect: true,
      // only refetch on mount when stale, so skeletons show on the first visit only
      refetchOnMount: true,
    },
    mutations: {
      retry: 1,
    },
  },
});

// Every cache key. Invalidating ['shifts'] also clears ['shifts', 'detail', id].
export const queryKeys = {
  employees: {
    all: ['employees'] as const,
    filtered: (filters: Record<string, string | undefined>) => ['employees', 'filtered', filters] as const,
    detail: (id: string) => ['employees', 'detail', id] as const,
  },
  companies: {
    all: ['companies'] as const,
    detail: (id: string) => ['companies', 'detail', id] as const,
  },
  settings: {
    dashboard: ['settings', 'dashboard'] as const,
  },
  shifts: {
    all: ['shifts'] as const,
    detail: (id: string) => ['shifts', 'detail', id] as const,
    pendingApproval: ['shifts', 'pending-approval'] as const,
    laborCost: ['shifts', 'labor-cost'] as const,
  },
  coverage: {
    alerts: (days: number) => ['coverage', 'alerts', days] as const,
  },
  replan: {
    current: ['replan', 'current'] as const,
  },
  forecast: {
    coverage: ['forecast', 'coverage'] as const,
  },
  risk: {
    upcoming: (days: number) => ['risk', 'upcoming', days] as const,
  },
  swaps: {
    all: ['swaps'] as const,
    stats: ['swaps', 'stats'] as const,
  },
  availability: {
    pending: ['availability-requests', 'pending'] as const,
  },
  timeLogs: {
    all: ['time-logs'] as const,
    weeklySummary: ['time-logs', 'weekly-summary'] as const,
    forEmployee: (name: string) => ['time-logs', 'employee', name] as const,
  },
  timesheets: {
    period: (from: string, to: string) => ['timesheets', from, to] as const,
  },
  leave: {
    all: ['leave'] as const,
    summary: ['leave', 'summary'] as const,
    pending: ['leave', 'pending'] as const,
  },
  me: {
    profile: ['me', 'profile'] as const,
    schedule: ['me', 'schedule'] as const,
    today: ['me', 'today'] as const,
    // the prefix, so invalidating it clears every week at once
    allTimesheets: ['me', 'timesheet'] as const,
    timesheet: (week: string) => ['me', 'timesheet', week] as const,
    offers: ['me', 'offers'] as const,
    team: (date: string) => ['me', 'team', date] as const,
    calendar: ['me', 'calendar'] as const,
    availability: ['me', 'availability'] as const,
    leave: ['me', 'leave'] as const,
  },
  sms: {
    logs: (page: number) => ['sms', 'logs', page] as const,
    stats: ['sms', 'stats'] as const,
    configStatus: ['sms', 'config-status'] as const,
  },
  hr: {
    promotions: ['promotions'] as const,
    onboarding: ['onboarding'] as const,
    performance: ['performance'] as const,
    notifications: ['notifications'] as const,
    audit: ['audit'] as const,
    budgets: (period: string) => ['budgets', period] as const,
    attendance: (month: string) => ['attendance', 'analytics', month] as const,
    salaryHistory: (employeeId: string) => ['salary-history', employeeId] as const,
  },
} as const;
