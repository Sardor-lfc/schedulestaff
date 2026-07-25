import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiGet, apiPost, apiPut } from '../../utils/api';
import { queryKeys } from '../../lib/reactQuery';
import { optimistic } from '../../lib/optimistic';
import { ApprovalStatus, EmployeeSheet, PayRules, Timesheet } from './types';

export interface Period {
  from: string;
  to: string;
}

export const useTimesheet = (period: Period) =>
  useQuery({
    queryKey: queryKeys.timesheets.period(period.from, period.to),
    queryFn: (): Promise<Timesheet> => apiGet(`/timesheets?from=${period.from}&to=${period.to}`)
  });

type Action = 'approve' | 'reject' | 'lock';

// these only move statuses, the hours and pay are already worked out
function applyAction(sheet: EmployeeSheet, action: Action): EmployeeSheet {
  if (action === 'lock') {
    return {
      ...sheet,
      locked: true,
      entries: sheet.entries.map((e) => ({ ...e, locked: true }))
    };
  }

  const status: ApprovalStatus = action === 'approve' ? 'approved' : 'rejected';

  return {
    ...sheet,
    pending: 0,
    approved: action === 'approve',
    entries: sheet.entries.map((e) => (e.approvalStatus === 'pending' ? { ...e, approvalStatus: status } : e))
  };
}

// leave employeeName out to hit everyone in the period
export interface TimesheetActionArgs {
  action: Action;
  employeeName?: string;
}

function patchTimesheet(sheet: Timesheet, { action, employeeName }: TimesheetActionArgs): Timesheet {
  const employees = sheet.employees.map((e) =>
    !employeeName || e.name === employeeName ? applyAction(e, action) : e
  );

  return {
    ...sheet,
    employees,
    totals: { ...sheet.totals, pending: employees.reduce((sum, e) => sum + e.pending, 0) }
  };
}

export const useTimesheetAction = (period: Period) => {
  const client = useQueryClient();

  return useMutation({
    mutationFn: ({ action, employeeName }: TimesheetActionArgs) =>
      apiPost(`/timesheets/${action}`, { ...period, employeeName }) as Promise<{ message: string }>,
    ...optimistic(client, queryKeys.timesheets.period(period.from, period.to), patchTimesheet),
    onSuccess: () => {
      // approving here also clears shifts off the approvals queue
      client.invalidateQueries({ queryKey: queryKeys.shifts.pendingApproval });
    }
  });
};

// a rule change re-costs the whole period, so just refetch it
export const useSavePayRules = (period: Period) => {
  const client = useQueryClient();

  return useMutation({
    mutationFn: (rules: PayRules) => apiPut('/timesheets/pay-rules', rules),
    onSuccess: () =>
      client.invalidateQueries({ queryKey: queryKeys.timesheets.period(period.from, period.to) })
  });
};

export interface EntryCorrection {
  entryId: string;
  clockIn: string;
  clockOut: string | null;
  notes: string;
  reason: string;
}

// a fix changes the hours, so the period has to be recosted
export const useEditEntry = (period: Period) => {
  const client = useQueryClient();

  return useMutation({
    mutationFn: ({ entryId, ...body }: EntryCorrection) => apiPut(`/time-logs/${entryId}`, body),
    onSuccess: () => {
      client.invalidateQueries({ queryKey: queryKeys.timesheets.period(period.from, period.to) });
      client.invalidateQueries({ queryKey: queryKeys.timeLogs.all });
    }
  });
};
