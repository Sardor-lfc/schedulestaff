import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiGet, apiPut } from '../../utils/api';
import { queryKeys } from '../../lib/reactQuery';
import { optimistic } from '../../lib/optimistic';

export interface PendingShift {
  _id: string;
  title: string;   // employee name
  email: string;
  company: string;
  date: string;
  time: string;
  timeEnd: string;
  notes?: string;
}

export const usePendingShifts = () =>
  useQuery({
    queryKey: queryKeys.shifts.pendingApproval,
    queryFn: (): Promise<PendingShift[]> => apiGet('/shifts/pending-approval'),
    // other managers work this queue too, so keep it fresh
    staleTime: 60 * 1000
  });

// a decided shift leaves this list, so drop the card now and put it back on failure
const dropFromQueue = (list: PendingShift[], id: string) => list.filter((s) => s._id !== id);

export const useApproveShift = () => {
  const client = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => apiPut(`/shifts/${id}/approve`, {}),
    ...optimistic<PendingShift[], string>(client, queryKeys.shifts.pendingApproval, dropFromQueue)
  });
};

interface Rejection {
  id: string;
  note: string;
}

export const useRejectShift = () => {
  const client = useQueryClient();

  return useMutation({
    mutationFn: ({ id, note }: Rejection) => apiPut(`/shifts/${id}/reject`, { note }),
    ...optimistic(client, queryKeys.shifts.pendingApproval, (list: PendingShift[], { id }: Rejection) =>
      dropFromQueue(list, id)
    )
  });
};
