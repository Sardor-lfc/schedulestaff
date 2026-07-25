import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiDelete, apiGet, apiPost, apiPut } from '../../utils/api';
import { queryKeys } from '../../lib/reactQuery';
import { optimistic } from '../../lib/optimistic';
import {
  AuditEntry,
  Analytics,
  BudgetRow,
  Checklist,
  Notification,
  Promotion,
  Review,
  SalaryChange
} from './types';

export const usePromotions = () =>
  useQuery({
    queryKey: queryKeys.hr.promotions,
    queryFn: (): Promise<Promotion[]> => apiGet('/promotions')
  });

interface NewPromotion {
  employeeId: string;
  toPosition: string;
  newSalary?: number;
  reason: string;
}

export const useCreatePromotion = () => {
  const client = useQueryClient();

  return useMutation({
    mutationFn: (body: NewPromotion) => apiPost('/promotions', body),
    onSuccess: () => client.invalidateQueries({ queryKey: queryKeys.hr.promotions })
  });
};

export type PromotionAction = 'manager-approve' | 'hr-approve' | 'reject';

// all three actions just move the request to its next status
const nextStatus: Record<PromotionAction, Promotion['status']> = {
  'manager-approve': 'manager_approved',
  'hr-approve': 'approved',
  reject: 'rejected'
};

interface PromotionDecision {
  id: string;
  action: PromotionAction;
}

export const useActOnPromotion = () => {
  const client = useQueryClient();

  return useMutation({
    mutationFn: ({ id, action }: PromotionDecision) =>
      apiPut(`/promotions/${id}/${action}`, action === 'reject' ? { rejectionReason: 'Not approved' } : {}),
    ...optimistic(client, queryKeys.hr.promotions, (list: Promotion[], { id, action }: PromotionDecision) =>
      list.map((p) => (p._id === id ? { ...p, status: nextStatus[action] } : p))
    )
  });
};

export const useSalaryHistory = (employeeId: string) =>
  useQuery({
    queryKey: queryKeys.hr.salaryHistory(employeeId),
    queryFn: (): Promise<SalaryChange[]> => apiGet(`/salary-history/${employeeId}`),
    enabled: !!employeeId
  });

export const useUpdatePay = (employeeId: string) => {
  const client = useQueryClient();

  return useMutation({
    mutationFn: (body: { salary?: number; hourlyRate?: number; reason: string }) =>
      apiPut(`/salary-history/${employeeId}`, body),
    onSuccess: () => {
      // new pay shows on the employee record as well as in the history
      client.invalidateQueries({ queryKey: queryKeys.hr.salaryHistory(employeeId) });
      client.invalidateQueries({ queryKey: queryKeys.employees.all });
    }
  });
};

export const useChecklists = () =>
  useQuery({
    queryKey: queryKeys.hr.onboarding,
    queryFn: (): Promise<Checklist[]> => apiGet('/onboarding')
  });

export const useStartChecklist = () => {
  const client = useQueryClient();

  return useMutation({
    mutationFn: (employeeId: string) => apiPost('/onboarding', { employeeId }),
    onSuccess: () => client.invalidateQueries({ queryKey: queryKeys.hr.onboarding })
  });
};

interface ItemToggle {
  listId: string;
  index: number;
  done: boolean;
}

function withItemToggled(list: Checklist, index: number, done: boolean): Checklist {
  const items = list.items.map((item, i) =>
    i === index ? { ...item, done, completedAt: done ? new Date().toISOString() : null } : item
  );
  const doneCount = items.filter((item) => item.done).length;

  return {
    ...list,
    items,
    progress: {
      done: doneCount,
      total: items.length,
      percent: items.length ? Math.round((doneCount / items.length) * 100) : 0
    }
  };
}

// people tick these constantly, so the box and the progress bar both move now
export const useToggleChecklistItem = () => {
  const client = useQueryClient();

  return useMutation({
    mutationFn: ({ listId, index, done }: ItemToggle) =>
      apiPut(`/onboarding/${listId}/item/${index}`, { done }),
    ...optimistic(client, queryKeys.hr.onboarding, (lists: Checklist[], { listId, index, done }: ItemToggle) =>
      lists.map((list) => (list._id === listId ? withItemToggled(list, index, done) : list))
    )
  });
};

export const useReviews = () =>
  useQuery({
    queryKey: queryKeys.hr.performance,
    queryFn: (): Promise<Review[]> => apiGet('/performance')
  });

interface NewReview {
  employeeId: string;
  overallRating: number;
  reviewer: string;
  achievements: string[];
  areasForImprovement: string[];
  goals: string[];
  nextReviewDate?: string;
}

export const useAddReview = () => {
  const client = useQueryClient();

  return useMutation({
    mutationFn: ({ employeeId, ...review }: NewReview) => apiPost(`/performance/${employeeId}`, review),
    onSuccess: () => client.invalidateQueries({ queryKey: queryKeys.hr.performance })
  });
};

// reviews live on the employee record, so it takes both to point at one
interface ReviewRef {
  employeeId: string;
  index: number;
}

export const useDeleteReview = () => {
  const client = useQueryClient();

  return useMutation({
    mutationFn: ({ employeeId, index }: ReviewRef) => apiDelete(`/performance/${employeeId}/${index}`),
    ...optimistic(client, queryKeys.hr.performance, (list: Review[], target: ReviewRef) =>
      list.filter((r) => r.employeeId !== target.employeeId || r.index !== target.index)
    )
  });
};

export const useNotifications = () =>
  useQuery({
    queryKey: queryKeys.hr.notifications,
    queryFn: (): Promise<Notification[]> => apiGet('/notifications'),
    // these go stale faster than the rest
    staleTime: 60 * 1000
  });

export const useRunNotificationChecks = () => {
  const client = useQueryClient();

  return useMutation({
    mutationFn: () => apiPost('/notifications/refresh', {}),
    onSuccess: () => client.invalidateQueries({ queryKey: queryKeys.hr.notifications })
  });
};

export const useMarkNotificationRead = () => {
  const client = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => apiPut(`/notifications/${id}/read`, {}),
    ...optimistic(client, queryKeys.hr.notifications, (list: Notification[], id: string) =>
      list.map((n) => (n._id === id ? { ...n, read: true } : n))
    )
  });
};

export const useMarkAllNotificationsRead = () => {
  const client = useQueryClient();

  return useMutation({
    mutationFn: () => apiPut('/notifications/read-all', {}),
    ...optimistic<Notification[], void>(client, queryKeys.hr.notifications, (list) =>
      list.map((n) => ({ ...n, read: true }))
    )
  });
};

export const useAuditLog = () =>
  useQuery({
    queryKey: queryKeys.hr.audit,
    queryFn: (): Promise<AuditEntry[]> => apiGet('/audit')
  });

export const useBudgets = (period: string) =>
  useQuery({
    queryKey: queryKeys.hr.budgets(period),
    queryFn: (): Promise<BudgetRow[]> => apiGet(`/budgets?period=${period}`)
  });

interface BudgetEdit {
  department: string;
  budgetAmount: number;
}

export const useSaveBudget = (period: string) => {
  const client = useQueryClient();

  return useMutation({
    mutationFn: ({ department, budgetAmount }: BudgetEdit) =>
      apiPost('/budgets', { department, period, budgetAmount }),
    // work out the new remaining/over so the bar moves with the input
    ...optimistic(
      client,
      queryKeys.hr.budgets(period),
      (rows: BudgetRow[], { department, budgetAmount }: BudgetEdit) =>
        rows.map((row) => {
          if (row.department !== department) return row;

          const remaining = budgetAmount - row.actual;
          return {
            ...row,
            budgetAmount,
            remaining,
            overBudget: remaining < 0,
            usedPercent: budgetAmount > 0 ? (row.actual / budgetAmount) * 100 : 0
          };
        })
    )
  });
};

export const useAttendanceAnalytics = (month: string) =>
  useQuery({
    queryKey: queryKeys.hr.attendance(month),
    queryFn: (): Promise<Analytics> => apiGet(`/attendance/analytics?month=${month}`)
  });
