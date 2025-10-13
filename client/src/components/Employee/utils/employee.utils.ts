import { Employee } from '../../../types/employee';

// Get initials from name (e.g. "John Doe" -> "JD")
export const getEmployeeInitials = (name: string): string => {
  if (!name) return 'U';

  const parts = name.trim().split(' ');
  if (parts.length === 1) {
    return parts[0].charAt(0).toUpperCase();
  }

  return (parts[0].charAt(0) + parts[parts.length - 1].charAt(0)).toUpperCase();
};

// Convert FormData to object for debugging
export const formDataToObject = (formData: FormData): Record<string, any> => {
  const obj: Record<string, any> = {};
  formData.forEach((value, key) => {
    obj[key] = value;
  });
  return obj;
};

// Build query string from filters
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

// Prepare employee data for API submission
export const prepareEmployeeFormData = (
  employee: Employee,
  selectedFile?: File | null
): FormData => {
  const formData = new FormData();

  Object.keys(employee).forEach((key) => {
    const value = employee[key as keyof Employee];

    // Skip _id and undefined/null values
    if (key === '_id' || value === undefined || value === null) {
      return;
    }

    // Handle different types appropriately
    if (value instanceof Date) {
      formData.append(key, value.toISOString());
    } else if (typeof value === 'number') {
      formData.append(key, value.toString());
    } else if (typeof value === 'string' || typeof value === 'boolean') {
      formData.append(key, value.toString());
    } else if (!Array.isArray(value) && typeof value !== 'object') {
      formData.append(key, String(value));
    }
    // Skip arrays and complex objects (handled separately in the backend)
  });

  if (selectedFile) {
    formData.append('file', selectedFile);
  }

  return formData;
};

// Get unique values for filter dropdowns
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

// Check if employee has required fields
export const validateEmployeeData = (employee: Partial<Employee>): boolean => {
  return Boolean(
    employee.name &&
    employee.email &&
    employee.position
  );
};

// Format employee data with fallbacks
export const formatEmployeeDisplay = (employee: Employee) => {
  return {
    displayName: employee.name || 'Unknown',
    displayPosition: employee.position || 'No Position',
    displayCompany: employee.company || 'No Company',
    displayEmail: employee.email || 'No Email'
  };
};
