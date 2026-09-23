import { useMutation, useQuery } from '@tanstack/react-query';
import { apiGet, apiPost, apiDelete } from '../../../utils/api';
import { queryKeys } from '../../../lib/reactQuery';
import { ReplanApplyResult, ReplanChange, ReplanPlan, ReplanStart } from './types';

export const useStartReplan = () =>
  useMutation({
    mutationFn: ({ date, shiftIds }: { date: string; shiftIds: string[] }): Promise<ReplanStart> =>
      apiPost('/replan', { date, shiftIds })
  });

export const useReplanPlan = (running: boolean) =>
  useQuery({
    queryKey: queryKeys.replan.current,
    queryFn: (): Promise<ReplanPlan> => apiGet('/replan'),
    enabled: running,
    refetchInterval: running ? 2000 : false,
    staleTime: 0,
    gcTime: 0,
    retry: false
  });

export const useApplyReplan = () =>
  useMutation({
    mutationFn: (changes: ReplanChange[]): Promise<ReplanApplyResult> =>
      apiPost('/replan/apply', {
        changes: changes.map((change) => ({ shiftId: change.shiftId, to: change.to }))
      })
  });

export const useStopReplan = () =>
  useMutation({
    mutationFn: () => apiDelete('/replan')
  });
