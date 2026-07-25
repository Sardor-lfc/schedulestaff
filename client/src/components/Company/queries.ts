import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiDelete, apiGet } from '../../utils/api';
import { queryKeys } from '../../lib/reactQuery';
import { optimistic } from '../../lib/optimistic';
import { Company } from './CompanyShow/types';
import { CompanyData } from './EditCompany/types';

export const useCompanies = () =>
  useQuery({
    queryKey: queryKeys.companies.all,
    queryFn: (): Promise<Company[]> => apiGet('/companyshow'),
    // companies barely change, so keep them longer than the default
    staleTime: 10 * 60 * 1000
  });

// the edit form needs the job site, which the list endpoint doesn't send
export const useCompany = (companyId?: string) =>
  useQuery({
    queryKey: queryKeys.companies.detail(companyId || ''),
    queryFn: (): Promise<CompanyData> => apiGet(`/companyshow/${companyId}`),
    enabled: !!companyId
  });

export const useDeleteCompany = () => {
  const client = useQueryClient();

  return useMutation({
    mutationFn: (companyId: string) => apiDelete(`/companyshow/${companyId}`),
    ...optimistic(client, queryKeys.companies.all, (list: Company[], id: string) =>
      list.filter((c) => c._id !== id)
    )
  });
};
