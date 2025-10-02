import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { queryKeys } from '../lib/reactQuery';

export interface Employee {
  _id: string;
  name: string;
  position: string;
  company: string;
  gender: string;
  email: string;
  picture?: string;
  hoursWorked?: number;
}

interface EmployeeFilters {
  company?: string;
  gender?: string;
  position?: string;
}

// Fetch employees with optional filters
const fetchEmployees = async (filters?: EmployeeFilters): Promise<Employee[]> => {
  let url = `${process.env.REACT_APP_SERVER_URL}/employees`;

  if (filters) {
    const params = new URLSearchParams();
    if (filters.company && filters.company !== 'All') params.append('company', filters.company);
    if (filters.gender && filters.gender !== 'All') params.append('gender', filters.gender);
    if (filters.position && filters.position !== 'All') params.append('position', filters.position);

    if (params.toString()) url += `?${params.toString()}`;
  }

  const response = await fetch(url, {
    credentials: 'include',
  });

  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`);
  }

  return response.json();
};

// Delete employee
const deleteEmployee = async (employeeId: string): Promise<void> => {
  const response = await fetch(`${process.env.REACT_APP_SERVER_URL}/employees/${employeeId}`, {
    method: 'DELETE',
    credentials: 'include',
  });

  if (!response.ok) {
    throw new Error('Failed to delete employee');
  }
};

// Hook to fetch all employees (no filters)
export const useEmployees = () => {
  return useQuery({
    queryKey: queryKeys.employees.all,
    queryFn: () => fetchEmployees(),
  });
};

// Hook to fetch filtered employees
export const useFilteredEmployees = (filters: EmployeeFilters) => {
  // Convert filters to Record<string, string | undefined> for query key
  const filterRecord: Record<string, string | undefined> = {
    company: filters.company,
    gender: filters.gender,
    position: filters.position,
  };

  return useQuery({
    queryKey: queryKeys.employees.filtered(filterRecord),
    queryFn: () => fetchEmployees(filters),
    enabled: true, // Always enabled, will use cache if available
  });
};

// Hook to delete employee
export const useDeleteEmployee = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteEmployee,
    onSuccess: () => {
      // Invalidate and refetch employees queries
      queryClient.invalidateQueries({ queryKey: queryKeys.employees.all });
    },
  });
};
