import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiGet, apiPut } from '../../utils/api';
import { queryKeys } from '../../lib/reactQuery';
import { optimistic } from '../../lib/optimistic';

export interface AvailabilityRequest {
  _id: string;
  employeeName: string;
  employeeEmail: string;
  company: string;
  date: string;
  startTime: string;
  endTime: string;
  batchId: string;
  source: 'sms' | 'web';
  sourcePhone: string;
  rawMessage: string;
  createdAt: string;
}

export const usePendingAvailability = () =>
  useQuery({
    queryKey: queryKeys.availability.pending,
    queryFn: (): Promise<AvailabilityRequest[]> => apiGet('/availability-requests/pending'),
    staleTime: 60 * 1000
  });

const dropFromQueue = (list: AvailabilityRequest[], id: string) => list.filter((r) => r._id !== id);

export const useApproveAvailability = () => {
  const client = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => apiPut(`/availability-requests/${id}/approve`, {}),
    ...optimistic<AvailabilityRequest[], string>(client, queryKeys.availability.pending, dropFromQueue),
    onSuccess: () => {
      // approving books them a shift, so the shift caches are out of date
      client.invalidateQueries({ queryKey: queryKeys.shifts.all });
    }
  });
};

interface Decline {
  id: string;
  note: string;
}

export const useDeclineAvailability = () => {
  const client = useQueryClient();

  return useMutation({
    mutationFn: ({ id, note }: Decline) => apiPut(`/availability-requests/${id}/reject`, { note }),
    ...optimistic(client, queryKeys.availability.pending, (list: AvailabilityRequest[], { id }: Decline) =>
      dropFromQueue(list, id)
    )
  });
};
