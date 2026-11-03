import { QueryClient, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiDelete, apiGet, apiGetAll, apiPost, apiPut } from '../../utils/api';
import { queryKeys } from '../../lib/reactQuery';
import { optimistic, optimisticMany } from '../../lib/optimistic';
import { LeaveRequest } from './components/approval/leaveApprovalHelpers';

export interface LeaveRecord {
  _id: string;
  employeeId: string;
  startDate: Date;
  endDate: Date;
  type: string;
  description: string;
  annualAllowance: number;
  usedDays: number;
  status?: 'pending' | 'approved' | 'rejected';
  approvedBy?: string;
  approvedAt?: Date;
  rejectionReason?: string;
}

export interface LeaveSummaryRow {
  employeeId: string;
  employeeName: string;
  employeePosition: string;
  employeeEmail: string;
  annualAllowance: number;
  usedDays: number;
  remainingDays: number;
}

export const useLeaveRequests = () =>
  useQuery({
    queryKey: queryKeys.leave.all,
    queryFn: (): Promise<LeaveRecord[]> => apiGetAll('/leave')
  });

export const useLeaveSummary = () =>
  useQuery({
    queryKey: queryKeys.leave.summary,
    queryFn: (): Promise<LeaveSummaryRow[]> => apiGet('/leave/summary')
  });

// same cache as useLeaveRequests, but typed with the employee filled in
export const useLeaveRequestsWithEmployee = () =>
  useQuery({
    queryKey: queryKeys.leave.all,
    queryFn: (): Promise<LeaveRequest[]> => apiGetAll('/leave')
  });

export const usePendingLeave = () =>
  useQuery({
    queryKey: queryKeys.leave.pending,
    queryFn: (): Promise<LeaveRequest[]> => apiGet('/leave/pending'),
    staleTime: 60 * 1000
  });

// booking or cancelling leave also moves the used and remaining totals
function refreshLeaveCaches(client: QueryClient) {
  client.invalidateQueries({ queryKey: queryKeys.leave.all });
  client.invalidateQueries({ queryKey: queryKeys.leave.summary });
  client.invalidateQueries({ queryKey: queryKeys.leave.pending });
}

export interface NewLeave {
  employeeId: string;
  startDate: Date;
  endDate: Date;
  type: string;
  description: string;
}

export const useCreateLeave = () => {
  const client = useQueryClient();

  return useMutation({
    mutationFn: (body: NewLeave) => apiPost('/leave', body),
    onSuccess: () => refreshLeaveCaches(client)
  });
};

export const useDeleteLeave = () => {
  const client = useQueryClient();

  return useMutation({
    mutationFn: (leaveId: string) => apiDelete(`/leave/${leaveId}`),
    ...optimistic(client, queryKeys.leave.all, (list: LeaveRecord[], id: string) =>
      list.filter((l) => l._id !== id)
    ),
    onSuccess: () => client.invalidateQueries({ queryKey: queryKeys.leave.summary })
  });
};

interface AllowanceEdit {
  employeeId: string;
  annualAllowance: number;
}

export const useSetAllowance = () => {
  const client = useQueryClient();

  return useMutation({
    mutationFn: ({ employeeId, annualAllowance }: AllowanceEdit) =>
      apiPut(`/leave/allowance/${employeeId}`, { annualAllowance }),
    // remaining days is just allowance minus used, so we can work it out here
    ...optimistic(
      client,
      queryKeys.leave.summary,
      (rows: LeaveSummaryRow[], { employeeId, annualAllowance }: AllowanceEdit) =>
        rows.map((row) =>
          row.employeeId === employeeId
            ? { ...row, annualAllowance, remainingDays: annualAllowance - row.usedDays }
            : row
        )
    ),
    onSuccess: () => client.invalidateQueries({ queryKey: queryKeys.leave.all })
  });
};

// deciding a request restatuses it in the full list and drops it from the queue
const decidedKeys = [queryKeys.leave.all, queryKeys.leave.pending];

function decide(client: QueryClient, leaveId: string, status: 'approved' | 'rejected') {
  const all = client.getQueryData<LeaveRecord[]>(queryKeys.leave.all);
  if (all) {
    client.setQueryData(
      queryKeys.leave.all,
      all.map((l) => (l._id === leaveId ? { ...l, status } : l))
    );
  }

  const pending = client.getQueryData<LeaveRequest[]>(queryKeys.leave.pending);
  if (pending) {
    client.setQueryData(queryKeys.leave.pending, pending.filter((l) => l._id !== leaveId));
  }
}

export const useApproveLeave = () => {
  const client = useQueryClient();

  return useMutation({
    mutationFn: (leaveId: string) => apiPut(`/leave/${leaveId}/approve`, {}),
    ...optimisticMany<string>(client, decidedKeys, (c, leaveId) => decide(c, leaveId, 'approved')),
    onSuccess: () => client.invalidateQueries({ queryKey: queryKeys.leave.summary })
  });
};

interface Rejection {
  leaveId: string;
  rejectionReason: string;
}

export const useRejectLeave = () => {
  const client = useQueryClient();

  return useMutation({
    mutationFn: ({ leaveId, rejectionReason }: Rejection) =>
      apiPut(`/leave/${leaveId}/reject`, { rejectionReason }),
    ...optimisticMany<Rejection>(client, decidedKeys, (c, { leaveId }) =>
      decide(c, leaveId, 'rejected')
    ),
    onSuccess: () => client.invalidateQueries({ queryKey: queryKeys.leave.summary })
  });
};
