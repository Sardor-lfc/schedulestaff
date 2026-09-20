import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiCall, apiGet } from '../../utils/api';
import { queryKeys } from '../../lib/reactQuery';
import { optimistic } from '../../lib/optimistic';

export interface DayCost {
  date: string;
  cost: number;
}

export interface EmployeeCost {
  name: string;
  hours: number;
  rate: number;
  hasRate: boolean;
  cost: number;
}

export interface LaborCost {
  week: { start: string; end: string };
  budget: number;
  totalCost: number;
  straightCost: number;
  overtimePremium: number;
  overBudget: number;
  byDay: DayCost[];
  byEmployee: EmployeeCost[];
  unratedCount: number;
}

export const useLaborCost = () =>
  useQuery({
    queryKey: queryKeys.shifts.laborCost,
    queryFn: (): Promise<LaborCost> => apiGet('/shifts/labor-cost')
  });

export type AlertSeverity = 'high' | 'medium' | 'low';

export type AlertType =
  | 'no_coverage'
  | 'open_shift'
  | 'on_leave'
  | 'unavailable'
  | 'short_rest'
  | 'overtime'
  | 'unpublished';

export interface CoverageAlert {
  type: AlertType;
  severity: AlertSeverity;
  date: string;
  employee: string | null;
  message: string;
}

export interface CoverageAlerts {
  window: { from: string; to: string; days: number };
  counts: Record<AlertSeverity, number>;
  total: number;
  alerts: CoverageAlert[];
}

export const useCoverageAlerts = (days: number) =>
  useQuery({
    queryKey: queryKeys.coverage.alerts(days),
    queryFn: (): Promise<CoverageAlerts> => apiGet(`/coverage/alerts?days=${days}`)
  });

// the bar and the over/under line come straight off the number they typed
export const useSaveWeeklyBudget = () => {
  const client = useQueryClient();

  return useMutation({
    mutationFn: (value: number) =>
      apiCall('/dashboard/settings/budget.weeklyAmount', {
        method: 'PATCH',
        body: JSON.stringify({ value })
      }),
    ...optimistic(client, queryKeys.shifts.laborCost, (data: LaborCost, budget: number) => ({
      ...data,
      budget,
      overBudget: Math.max(0, data.totalCost - budget)
    }))
  });
};
