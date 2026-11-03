import { QueryClient, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiGet, apiGetAll, apiPost } from '../../utils/api';
import { queryKeys } from '../../lib/reactQuery';
import { todayString } from '../../utils/localDate';
import { optimistic } from '../../lib/optimistic';
import { SwapRequest, SwapStats, UpcomingShift } from './types';

export const useSwaps = () =>
  useQuery({
    queryKey: queryKeys.swaps.all,
    queryFn: (): Promise<SwapRequest[]> => apiGet('/swaps'),
    staleTime: 60 * 1000
  });

export const useSwapStats = () =>
  useQuery({
    queryKey: queryKeys.swaps.stats,
    queryFn: (): Promise<SwapStats> => apiGet('/swaps/stats'),
    staleTime: 60 * 1000
  });

// shifts you can still put up: upcoming and not already posted
export const useUpcomingShifts = () =>
  useQuery({
    queryKey: queryKeys.shifts.all,
    queryFn: (): Promise<UpcomingShift[]> => apiGetAll('/shifts'),
    select: (shifts) => {
      const today = todayString();
      return shifts.filter((s) => s.date >= today && !s.swapRequested);
    }
  });

// any swap change also moves the counters at the top of the page
function refreshCounters(client: QueryClient) {
  client.invalidateQueries({ queryKey: queryKeys.swaps.stats });
  client.invalidateQueries({ queryKey: queryKeys.shifts.all });
}

export const useOpenSwap = () => {
  const client = useQueryClient();

  return useMutation({
    mutationFn: (body: { shiftId: string; reason: string }) => apiPost('/swaps', body),
    onSuccess: () => {
      client.invalidateQueries({ queryKey: queryKeys.swaps.all });
      refreshCounters(client);
    }
  });
};

export interface OpenShiftDraft {
  date: string;
  time: string;
  timeEnd: string;
  company: string;
  position: string;
  notes: string;
}

export const usePostOpenShift = () => {
  const client = useQueryClient();

  return useMutation({
    mutationFn: (body: OpenShiftDraft) => apiPost('/swaps/open', body),
    onSuccess: () => {
      client.invalidateQueries({ queryKey: queryKeys.swaps.all });
      refreshCounters(client);
    }
  });
};

interface Assignment {
  swapId: string;
  employeeId: string;
  employeeName: string;
}

export const useAssignSwap = () => {
  const client = useQueryClient();

  return useMutation({
    mutationFn: ({ swapId, employeeId }: Assignment) =>
      apiPost(`/swaps/${swapId}/assign`, { employeeId }),
    // we already know the name, so the card can say filled right away
    ...optimistic(client, queryKeys.swaps.all, (list: SwapRequest[], { swapId, employeeName }: Assignment) =>
      list.map((r) => (r._id === swapId ? { ...r, status: 'filled' as const, filledByName: employeeName } : r))
    ),
    onSuccess: () => refreshCounters(client)
  });
};

export const useCancelSwap = () => {
  const client = useQueryClient();

  return useMutation({
    mutationFn: (swapId: string) => apiPost(`/swaps/${swapId}/cancel`, {}),
    ...optimistic(client, queryKeys.swaps.all, (list: SwapRequest[], swapId: string) =>
      list.map((r) => (r._id === swapId ? { ...r, status: 'cancelled' as const } : r))
    ),
    onSuccess: () => refreshCounters(client)
  });
};

// the server re-scores the candidates, nothing we can guess here
export const useRefreshCandidates = () => {
  const client = useQueryClient();

  return useMutation({
    mutationFn: (swapId: string) => apiPost(`/swaps/${swapId}/refresh`, {}),
    onSuccess: () => client.invalidateQueries({ queryKey: queryKeys.swaps.all })
  });
};
