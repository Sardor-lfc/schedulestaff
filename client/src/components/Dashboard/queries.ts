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

export interface ForecastBlock {
  start: string;
  end: string;
  headcount: number;
}

export interface ForecastDay {
  date: string;
  dayOfWeek: number;
  holiday: string | null;
  peak: number;
  staffHours: number;
  blocks: ForecastBlock[];
}

export interface ForecastBudget {
  weeklyAmount: number;
  averageRate: number;
  staffHours: number;
  estimatedCost: number;
  horizonDays: number;
  over: number;
}

export interface ForecastCoverage {
  range: { start: string; end: string };
  source: string;
  method: string;
  observedDays: number;
  days: ForecastDay[];
  warnings: string[];
  budget: ForecastBudget;
}

export interface RiskyShift {
  shiftId: string;
  employee: string;
  date: string;
  risk: number;
  band: string;
  reasons: string[];
  time: string | null;
  timeEnd: string | null;
  position: string;
  confirmation: string;
}

export interface UpcomingRisk {
  source: string;
  trainedAt?: string;
  shifts: RiskyShift[];
}

export const useForecastCoverage = () =>
  useQuery({
    queryKey: queryKeys.forecast.coverage,
    queryFn: (): Promise<ForecastCoverage> => apiGet('/forecast/coverage'),
    retry: false
  });

export const useUpcomingRisk = (days: number) =>
  useQuery({
    queryKey: queryKeys.risk.upcoming(days),
    queryFn: (): Promise<UpcomingRisk> => apiGet(`/risk/upcoming?days=${days}`),
    retry: false
  });
