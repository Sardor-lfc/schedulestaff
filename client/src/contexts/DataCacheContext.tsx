import React, { createContext, useContext, useState, useCallback, useRef, ReactNode } from 'react';

interface Employee {
  _id: string;
  name: string;
  position: string;
  company: string;
  gender: string;
  email: string;
  picture: string;
}

interface Company {
  _id: string;
  companyName: string;
  companyCity: string;
  companyRegisteredDate: string;
  companyCategory: string;
  companyPhoto?: string;
  companyDate?: string;
}

interface CacheEntry<T> {
  data: T;
  timestamp: number;
}

interface DataCacheContextType {
  getEmployees: () => Promise<Employee[]>;
  getCompanies: () => Promise<Company[]>;
  invalidateEmployees: () => void;
  invalidateCompanies: () => void;
  invalidateAll: () => void;
}

const DataCacheContext = createContext<DataCacheContextType | null>(null);

// Cache duration: 5 minutes (300000 ms)
const CACHE_DURATION = 300000;

export const DataCacheProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [employeesCache, setEmployeesCache] = useState<CacheEntry<Employee[]> | null>(null);
  const [companiesCache, setCompaniesCache] = useState<CacheEntry<Company[]> | null>(null);

  // Use refs to track ongoing requests and prevent duplicate fetches
  const employeesFetchRef = useRef<Promise<Employee[]> | null>(null);
  const companiesFetchRef = useRef<Promise<Company[]> | null>(null);
  const abortControllersRef = useRef<{ employees?: AbortController; companies?: AbortController }>({});

  const isCacheValid = <T,>(cache: CacheEntry<T> | null): boolean => {
    if (!cache) return false;
    return Date.now() - cache.timestamp < CACHE_DURATION;
  };

  const getEmployees = useCallback(async (): Promise<Employee[]> => {
    // Return cached data if valid
    if (isCacheValid(employeesCache)) {
      return employeesCache!.data;
    }

    // If there's an ongoing fetch, return that promise
    if (employeesFetchRef.current) {
      return employeesFetchRef.current;
    }

    // Abort any previous request
    if (abortControllersRef.current.employees) {
      abortControllersRef.current.employees.abort();
    }

    // Create new abort controller
    const controller = new AbortController();
    abortControllersRef.current.employees = controller;

    // Create new fetch promise
    const fetchPromise = (async () => {
      try {
        const response = await fetch(`${process.env.REACT_APP_SERVER_URL}/employees`, {
          signal: controller.signal,
          credentials: 'include',
        });

        if (!response.ok) throw new Error('Failed to fetch employees');

        const data: Employee[] = await response.json();

        // Update cache
        setEmployeesCache({
          data,
          timestamp: Date.now(),
        });

        return data;
      } catch (error: any) {
        if (error.name !== 'AbortError') {
          console.error('Error fetching employees:', error);
          throw error;
        }
        // Return cached data if fetch was aborted and cache exists
        return employeesCache?.data || [];
      } finally {
        employeesFetchRef.current = null;
        if (abortControllersRef.current.employees === controller) {
          abortControllersRef.current.employees = undefined;
        }
      }
    })();

    employeesFetchRef.current = fetchPromise;
    return fetchPromise;
  }, [employeesCache]);

  const getCompanies = useCallback(async (): Promise<Company[]> => {
    // Return cached data if valid
    if (isCacheValid(companiesCache)) {
      return companiesCache!.data;
    }

    // If there's an ongoing fetch, return that promise
    if (companiesFetchRef.current) {
      return companiesFetchRef.current;
    }

    // Abort any previous request
    if (abortControllersRef.current.companies) {
      abortControllersRef.current.companies.abort();
    }

    // Create new abort controller
    const controller = new AbortController();
    abortControllersRef.current.companies = controller;

    // Create new fetch promise
    const fetchPromise = (async () => {
      try {
        const response = await fetch(`${process.env.REACT_APP_SERVER_URL}/companyshow`, {
          signal: controller.signal,
          credentials: 'include',
        });

        if (!response.ok) throw new Error('Failed to fetch companies');

        const data: Company[] = await response.json();

        // Update cache
        setCompaniesCache({
          data,
          timestamp: Date.now(),
        });

        return data;
      } catch (error: any) {
        if (error.name !== 'AbortError') {
          console.error('Error fetching companies:', error);
          throw error;
        }
        // Return cached data if fetch was aborted and cache exists
        return companiesCache?.data || [];
      } finally {
        companiesFetchRef.current = null;
        if (abortControllersRef.current.companies === controller) {
          abortControllersRef.current.companies = undefined;
        }
      }
    })();

    companiesFetchRef.current = fetchPromise;
    return fetchPromise;
  }, [companiesCache]);

  const invalidateEmployees = useCallback(() => {
    setEmployeesCache(null);
    if (abortControllersRef.current.employees) {
      abortControllersRef.current.employees.abort();
      abortControllersRef.current.employees = undefined;
    }
    employeesFetchRef.current = null;
  }, []);

  const invalidateCompanies = useCallback(() => {
    setCompaniesCache(null);
    if (abortControllersRef.current.companies) {
      abortControllersRef.current.companies.abort();
      abortControllersRef.current.companies = undefined;
    }
    companiesFetchRef.current = null;
  }, []);

  const invalidateAll = useCallback(() => {
    invalidateEmployees();
    invalidateCompanies();
  }, [invalidateEmployees, invalidateCompanies]);

  return (
    <DataCacheContext.Provider
      value={{
        getEmployees,
        getCompanies,
        invalidateEmployees,
        invalidateCompanies,
        invalidateAll,
      }}
    >
      {children}
    </DataCacheContext.Provider>
  );
};

export const useDataCache = (): DataCacheContextType => {
  const context = useContext(DataCacheContext);
  if (!context) {
    throw new Error('useDataCache must be used within DataCacheProvider');
  }
  return context;
};
