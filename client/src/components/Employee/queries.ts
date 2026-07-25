import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Employee } from '../../types/employee';
import { queryKeys } from '../../lib/reactQuery';
import { optimistic } from '../../lib/optimistic';
import { EmployeeService } from './services';
import { EmployeeFilters } from './types';

// every filter combination gets its own cache entry
const cacheKey = (filters: EmployeeFilters) =>
  queryKeys.employees.filtered({ ...filters });

export const useFilteredEmployees = (filters: EmployeeFilters) =>
  useQuery({
    queryKey: cacheKey(filters),
    queryFn: (): Promise<Employee[]> => EmployeeService.fetchEmployees(filters)
  });

// names only, for the company dropdowns on the sidebar and the form
export const useCompanyNames = () =>
  useQuery({
    queryKey: [...queryKeys.companies.all, 'names'],
    queryFn: (): Promise<string[]> => EmployeeService.fetchCompanies(),
    staleTime: 10 * 60 * 1000
  });

// the card goes as soon as you confirm, and comes back if the server says no
export const useDeleteEmployee = (filters: EmployeeFilters) => {
  const client = useQueryClient();

  return useMutation({
    mutationFn: (employeeId: string) => EmployeeService.deleteEmployee(employeeId),
    ...optimistic(client, cacheKey(filters), (list: Employee[], id: string) =>
      list.filter((e) => e._id !== id)
    )
  });
};

interface SaveArgs {
  existing: Employee | null;   // null when adding someone new
  data: Employee;
  file?: File | null;
}

// create and edit both land here. a save affects every page, so clear all of them.
export const useSaveEmployee = () => {
  const client = useQueryClient();

  return useMutation({
    mutationFn: ({ existing, data, file }: SaveArgs) =>
      existing
        ? EmployeeService.updateEmployee(existing._id, data, file)
        : EmployeeService.createEmployee(data, file),
    onSuccess: () => client.invalidateQueries({ queryKey: queryKeys.employees.all })
  });
};

export const useUpdateEmployeeDetails = () => {
  const client = useQueryClient();

  return useMutation({
    mutationFn: (employee: Employee) => EmployeeService.updateEmployeeJSON(employee._id, employee),
    onSuccess: () => client.invalidateQueries({ queryKey: queryKeys.employees.all })
  });
};
