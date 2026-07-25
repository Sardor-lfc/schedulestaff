import { useMemo, useState } from 'react';
import { extractUniqueFilterOptions } from '../utils';
import { EmployeeFilters, UseEmployeesReturn } from '../types';
import { FILTER_ALL } from '../constants';
import { useCompanyNames, useDeleteEmployee, useFilteredEmployees } from '../queries';

// Employee list state. Each filter combination is cached, so going back is instant.
export const useEmployees = (): UseEmployeesReturn => {
  const [filters, setFilters] = useState<EmployeeFilters>({
    company: FILTER_ALL,
    gender: FILTER_ALL,
    role: FILTER_ALL,
  });

  const employeesQuery = useFilteredEmployees(filters);
  const { data: companyNames = [] } = useCompanyNames();
  const deleteMutation = useDeleteEmployee(filters);

  const employees = useMemo(() => employeesQuery.data || [], [employeesQuery.data]);

  const filterOptions = useMemo(
    () => extractUniqueFilterOptions(employees, [FILTER_ALL, ...companyNames]),
    [employees, companyNames]
  );

  const deleteEmployee = async (employeeId: string): Promise<boolean> => {
    try {
      await deleteMutation.mutateAsync(employeeId);
      return true;
    } catch (error) {
      console.error('Error deleting employee:', error);
      return false;
    }
  };

  return {
    employees,
    employeeCount: employees.length,
    // true on the first load only, after that the cached list is showing
    loading: employeesQuery.isPending,
    filters,
    setFilters,
    filterOptions,
    deleteEmployee,
  };
};
