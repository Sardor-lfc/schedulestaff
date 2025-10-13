import { useState, useEffect, useCallback } from 'react';
import { Employee } from '../../../types/employee';
import { EmployeeService } from '../services';
import { extractUniqueFilterOptions } from '../utils';
import { EmployeeFilters, FilterOptions, UseEmployeesReturn } from '../types';
import { API_DEBOUNCE_DELAY, FILTER_ALL } from '../constants';

// Manages employee state and operations
export const useEmployees = (): UseEmployeesReturn => {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [employeeCount, setEmployeeCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState<EmployeeFilters>({
    company: FILTER_ALL,
    gender: FILTER_ALL,
    role: FILTER_ALL,
  });
  const [filterOptions, setFilterOptions] = useState<FilterOptions>({
    companies: [FILTER_ALL],
    genders: [FILTER_ALL],
    roles: [FILTER_ALL],
  });
  const [availableCompanies, setAvailableCompanies] = useState<string[]>([]);

  // Fetches employees with filters applied
  const getAllEmployees = useCallback(async () => {
    const controller = new AbortController();
    setLoading(true);

    try {
      const data = await EmployeeService.fetchEmployees(filters);

      if (!controller.signal.aborted) {
        setEmployees(data);
        setEmployeeCount(data.length);
        updateFilterOptions(data);
      }
    } catch (error: unknown) {
      if (error instanceof Error && error.name === 'AbortError') return;
      console.error('Error fetching employees:', error);
      setEmployees([]);
      setEmployeeCount(0);
    } finally {
      if (!controller.signal.aborted) {
        setLoading(false);
      }
    }
  }, [filters.company, filters.gender, filters.role]);

  // Updates filter dropdowns from loaded data
  const updateFilterOptions = (employees: Employee[]) => {
    const options = extractUniqueFilterOptions(employees, availableCompanies);
    setFilterOptions(options);
  };

  // Deletes employee and updates list
  const deleteEmployee = async (employeeId: string): Promise<boolean> => {
    try {
      const success = await EmployeeService.deleteEmployee(employeeId);

      if (success) {
        setEmployees((prevEmployees) =>
          prevEmployees.filter((emp) => emp._id !== employeeId)
        );
        setEmployeeCount((prevCount) => prevCount - 1);
      }

      return success;
    } catch (error) {
      console.error('Error deleting employee:', error);
      return false;
    }
  };

  // Loads companies for filter dropdown
  const fetchCompanies = async () => {
    try {
      const companyNames = await EmployeeService.fetchCompanies();
      setAvailableCompanies([FILTER_ALL, ...companyNames]);
      setFilterOptions(prev => ({
        ...prev,
        companies: [FILTER_ALL, ...companyNames]
      }));
    } catch (error) {
      console.error('Error fetching companies:', error);
    }
  };

  // Debounces fetch when filters change
  useEffect(() => {
    const debounceTimer = setTimeout(() => {
      getAllEmployees();
    }, API_DEBOUNCE_DELAY);

    return () => {
      clearTimeout(debounceTimer);
    };
  }, [getAllEmployees]);

  // Loads companies on mount
  useEffect(() => {
    fetchCompanies();
  }, []);

  return {
    employees,
    setEmployees,
    employeeCount,
    loading,
    filters,
    setFilters,
    filterOptions,
    availableCompanies,
    getAllEmployees,
    deleteEmployee,
  };
};