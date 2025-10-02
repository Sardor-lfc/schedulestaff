import { useQuery } from '@tanstack/react-query';
import { queryKeys } from '../lib/reactQuery';

export interface Company {
  _id: string;
  companyName: string;
  companyCity: string;
  companyRegisteredDate: string;
  companyCategory: string;
  companyPhoto?: string;
  companyDate?: string;
}

// Fetch companies
const fetchCompanies = async (): Promise<Company[]> => {
  const response = await fetch(`${process.env.REACT_APP_SERVER_URL}/companyshow`, {
    credentials: 'include',
  });

  if (!response.ok) {
    throw new Error('Failed to fetch companies');
  }

  const data = await response.json();
  return Array.isArray(data) ? data : [];
};

// Hook to fetch all companies
export const useCompanies = () => {
  return useQuery({
    queryKey: queryKeys.companies.all,
    queryFn: fetchCompanies,
  });
};
