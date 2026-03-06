import { Employee } from '../../../types/employee';

// "John Doe" -> "JD"
export const getEmployeeInitials = (name: string): string => {
  if (!name) return 'U';

  const parts = name.trim().split(' ');
  if (parts.length === 1) {
    return parts[0].charAt(0).toUpperCase();
  }

  return (parts[0].charAt(0) + parts[parts.length - 1].charAt(0)).toUpperCase();
};

// turns filter object into a query string
export const buildFilterQueryString = (filters: {
  company?: string;
  gender?: string;
  role?: string;
}): string => {
  const params = new URLSearchParams();

  if (filters.company && filters.company !== 'All') {
    params.append('company', filters.company);
  }

  if (filters.gender && filters.gender !== 'All') {
    params.append('gender', filters.gender);
  }

  if (filters.role && filters.role !== 'All') {
    params.append('position', filters.role);
  }

  const queryString = params.toString();
  return queryString ? `?${queryString}` : '';
};

// packs employee data into FormData for the API
export const prepareEmployeeFormData = (
  employee: Employee,
  selectedFile?: File | null
): FormData => {
  const formData = new FormData();

  Object.keys(employee).forEach((key) => {
    const value = employee[key as keyof Employee];

    // skip _id and empty values
    if (key === '_id' || value === undefined || value === null) {
      return;
    }

    // convert each type to string for FormData
    if (value instanceof Date) {
      formData.append(key, value.toISOString());
    } else if (typeof value === 'number') {
      formData.append(key, value.toString());
    } else if (typeof value === 'string' || typeof value === 'boolean') {
      formData.append(key, value.toString());
    } else if (!Array.isArray(value) && typeof value !== 'object') {
      formData.append(key, String(value));
    }
    // arrays and objects are handled by the backend
  });

  if (selectedFile) {
    formData.append('file', selectedFile);
  }

  return formData;
};

// pulls unique values for filter dropdowns
export const extractUniqueFilterOptions = (
  employees: Employee[],
  availableCompanies: string[]
) => {
  const uniqueOptions = employees.reduce(
    (acc, employee) => {
      if (employee.gender) {
        acc.genders.add(employee.gender);
      }
      if (employee.position) {
        acc.roles.add(employee.position);
      }
      return acc;
    },
    {
      companies: new Set(availableCompanies),
      genders: new Set(['All']),
      roles: new Set(['All'])
    }
  );

  return {
    companies: Array.from(uniqueOptions.companies),
    genders: Array.from(uniqueOptions.genders),
    roles: Array.from(uniqueOptions.roles)
  };
};

