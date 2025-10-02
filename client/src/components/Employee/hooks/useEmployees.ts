import { useState, useEffect, useCallback } from 'react';
import { Employee } from '../../../types/employee';

interface FilterState {
  company: string;
  gender: string;
  role: string;
}

interface FilterOptions {
  companies: string[];
  genders: string[];
  roles: string[];
}

export const useEmployees = () => {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [employeeCount, setEmployeeCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState<FilterState>({
    company: 'All',
    gender: 'All',
    role: 'All',
  });
  const [filterOptions, setFilterOptions] = useState<FilterOptions>({
    companies: ['All'],
    genders: ['All'],
    roles: ['All'],
  });
  const [availableCompanies, setAvailableCompanies] = useState<string[]>([]);

  // Memoize getAllEmployees to prevent infinite loops
  const getAllEmployees = useCallback(async () => {
    const controller = new AbortController();
    setLoading(true);
    try {
      let url = `${process.env.REACT_APP_SERVER_URL}/employees`;
      const params = new URLSearchParams();

      if (filters.company !== 'All') params.append('company', filters.company);
      if (filters.gender !== 'All') params.append('gender', filters.gender);
      if (filters.role !== 'All') params.append('position', filters.role);

      if (params.toString()) url += `?${params.toString()}`;

      const response = await fetch(url, {
        signal: controller.signal,
        credentials: 'include', // Include authentication cookies
      });
      if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
      const data: Employee[] = await response.json();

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

    return () => controller.abort();
  }, [filters.company, filters.gender, filters.role]); // Only depends on filter values

  const updateFilterOptions = (employees: Employee[]) => {
    const newFilterOptions = employees.reduce(
      (acc, employee) => {
        acc.genders.add(employee.gender || 'Unknown');
        acc.roles.add(employee.position || 'Unknown');
        return acc;
      },
      {
        companies: new Set(availableCompanies),
        genders: new Set(['All']),
        roles: new Set(['All']),
      }
    );

    setFilterOptions({
      companies: Array.from(newFilterOptions.companies),
      genders: Array.from(newFilterOptions.genders),
      roles: Array.from(newFilterOptions.roles),
    });
  };

  const deleteEmployee = async (employeeId: string) => {
    try {
      const response = await fetch(`${process.env.REACT_APP_SERVER_URL}/employees/${employeeId}`, {
        method: 'DELETE',
        credentials: 'include', // Include authentication cookies
      });
      if (response.ok) {
        setEmployees((prevEmployees) =>
          prevEmployees.filter((emp) => emp._id !== employeeId),
        );
        setEmployeeCount((prevCount) => prevCount - 1);
        return true;
      } else {
        throw new Error('Failed to delete employee');
      }
    } catch (error) {
      console.error('Error deleting employee:', error);
      return false;
    }
  };

  const fetchCompanies = async () => {
    try {
      const response = await fetch(`${process.env.REACT_APP_SERVER_URL}/companyshow`, {
        credentials: 'include', // Include authentication cookies
      });
      const data = await response.json();
      if (Array.isArray(data)) {
        const companyNames = data.map(company => company.companyName);
        setAvailableCompanies(['All', ...companyNames]);
        setFilterOptions(prev => ({
          ...prev,
          companies: ['All', ...companyNames]
        }));
      }
    } catch (error) {
      console.error('Error fetching companies:', error);
    }
  };

  // Debounce the employee fetch to avoid excessive API calls when filters change rapidly
  useEffect(() => {
    const debounceTimer = setTimeout(() => {
      getAllEmployees();
    }, 300); // 300ms debounce delay

    return () => {
      clearTimeout(debounceTimer); // Cleanup on unmount or filter change
    };
  }, [getAllEmployees]); // Now safe because getAllEmployees is memoized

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