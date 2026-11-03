import { QueryClient, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiDelete, apiGet, apiPost } from '../../utils/api';
import { queryKeys } from '../../lib/reactQuery';
import { optimistic } from '../../lib/optimistic';
import { Coords } from '../../utils/geolocation';
import { MyShifts, TimeLog, WeeklySummary } from './types';

export const useTimeLogs = () =>
  useQuery({
    queryKey: queryKeys.timeLogs.all,
    queryFn: (): Promise<TimeLog[]> => apiGet('/time-logs?limit=200'),
    // people punch in and out while this page sits open
    staleTime: 30 * 1000
  });

export const useWeeklySummary = () =>
  useQuery({
    queryKey: queryKeys.timeLogs.weeklySummary,
    queryFn: (): Promise<WeeklySummary> => apiGet('/time-logs/weekly-summary'),
    staleTime: 30 * 1000
  });

export const useMyShifts = (employee: string) =>
  useQuery({
    queryKey: queryKeys.timeLogs.forEmployee(employee),
    queryFn: (): Promise<MyShifts> =>
      apiGet(`/time-logs/my-shifts?employee=${encodeURIComponent(employee)}`),
    enabled: !!employee,
    staleTime: 30 * 1000
  });

// every punch changes both the entries and the weekly totals
function refreshTimeCaches(client: QueryClient) {
  client.invalidateQueries({ queryKey: queryKeys.timeLogs.all });
  client.invalidateQueries({ queryKey: queryKeys.timeLogs.weeklySummary });
}

export const useClockOut = () => {
  const client = useQueryClient();

  return useMutation({
    mutationFn: ({ logId, coords }: { logId: string; coords?: Coords }) =>
      apiPost(`/time-logs/${logId}/clock-out`, coords ? { coords } : {}),
    onSuccess: () => refreshTimeCaches(client)
  });
};

interface BreakToggle {
  logId: string;
  onBreak: boolean;
}

const clockTime = () => new Date().toTimeString().slice(0, 5);

function withBreakToggled(log: TimeLog, onBreak: boolean): TimeLog {
  const breaks = [...(log.breaks || [])];

  if (!onBreak) {
    return { ...log, breaks: [...breaks, { _id: 'pending', start: clockTime(), end: null, paid: false }] };
  }

  const open = breaks.findIndex((b) => !b.end);
  if (open >= 0) breaks[open] = { ...breaks[open], end: clockTime() };

  return { ...log, breaks };
}

// one button does both, so this just opens or closes the last break
export const useToggleBreak = () => {
  const client = useQueryClient();

  return useMutation({
    mutationFn: ({ logId, onBreak }: BreakToggle) =>
      apiPost(`/time-logs/${logId}/${onBreak ? 'break-end' : 'break-start'}`, {}),
    ...optimistic(client, queryKeys.timeLogs.all, (logs: TimeLog[], { logId, onBreak }: BreakToggle) =>
      logs.map((log) => (log._id === logId ? withBreakToggled(log, onBreak) : log))
    ),
    onSuccess: () => client.invalidateQueries({ queryKey: queryKeys.timeLogs.weeklySummary })
  });
};

export const useDeleteTimeLog = () => {
  const client = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => apiDelete(`/time-logs/${id}`),
    ...optimistic(client, queryKeys.timeLogs.all, (logs: TimeLog[], id: string) =>
      logs.filter((l) => l._id !== id)
    ),
    onSuccess: () => client.invalidateQueries({ queryKey: queryKeys.timeLogs.weeklySummary })
  });
};

export interface ManualEntry {
  employeeName: string;
  employeeEmail: string;
  date: string;
  clockIn: string;
  clockOut: string;
  breakMinutes: number;
}

export const useAddManualEntry = () => {
  const client = useQueryClient();

  return useMutation({
    mutationFn: (body: ManualEntry) => apiPost('/time-logs', body),
    onSuccess: () => refreshTimeCaches(client)
  });
};

export const useStartShift = (employee: string) => {
  const client = useQueryClient();

  return useMutation({
    mutationFn: ({ shiftId, coords }: { shiftId: string; coords: Coords }) =>
      apiPost('/time-logs/clock-in', { shiftId, coords }),
    onSuccess: () => {
      refreshTimeCaches(client);
      client.invalidateQueries({ queryKey: queryKeys.timeLogs.forEmployee(employee) });
    }
  });
};
