import { useQuery } from '@tanstack/react-query';
import { queryKeys } from '../lib/reactQuery';
import { apiGetAll } from '../utils/api';
import { Employee } from '../types/employee';

// re-exported so pages get the hook and the type from one import
export type { Employee };

// The whole roster. Half the app needs it for a dropdown, so they share one cache.
export const useEmployees = () =>
  useQuery({
    queryKey: queryKeys.employees.all,
    queryFn: (): Promise<Employee[]> => apiGetAll('/employees')
  });
