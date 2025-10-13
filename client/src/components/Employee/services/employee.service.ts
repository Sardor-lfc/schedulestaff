import { Employee } from '../../../types/employee';
import { buildFilterQueryString, prepareEmployeeFormData } from '../utils';
import {
  EmployeeFetchError,
  EmployeeNotFoundError,
  EmployeeSaveError,
  EmployeeDeleteError
} from '../errors';

const API_BASE_URL = process.env.REACT_APP_SERVER_URL;

// Add credentials to all requests
const getRequestConfig = (options: RequestInit = {}): RequestInit => ({
  credentials: 'include',
  ...options
});

// Handles all employee API calls
export class EmployeeService {
  // Get all employees, optionally filtered
  static async fetchEmployees(filters?: {
    company?: string;
    gender?: string;
    role?: string;
  }): Promise<Employee[]> {
    try {
      const queryString = filters ? buildFilterQueryString(filters) : '';
      const url = `${API_BASE_URL}/employees${queryString}`;

      const response = await fetch(url, getRequestConfig());

      if (!response.ok) {
        throw new EmployeeFetchError(
          `Failed to fetch employees: ${response.statusText}`,
          response.status
        );
      }

      return response.json();
    } catch (error) {
      if (error instanceof EmployeeFetchError) {
        throw error;
      }
      throw new EmployeeFetchError('Network error while fetching employees');
    }
  }

  // Get one employee by ID
  static async fetchEmployeeById(employeeId: string): Promise<Employee> {
    try {
      const url = `${API_BASE_URL}/employees/${employeeId}`;

      const response = await fetch(url, getRequestConfig());

      if (response.status === 404) {
        throw new EmployeeNotFoundError(employeeId);
      }

      if (!response.ok) {
        throw new EmployeeFetchError(
          `Failed to fetch employee: ${response.statusText}`,
          response.status
        );
      }

      return response.json();
    } catch (error) {
      if (error instanceof EmployeeNotFoundError || error instanceof EmployeeFetchError) {
        throw error;
      }
      throw new EmployeeFetchError('Network error while fetching employee');
    }
  }

  // Create new employee
  static async createEmployee(
    employeeData: Employee,
    file?: File | null
  ): Promise<Employee> {
    const formData = prepareEmployeeFormData(employeeData, file);
    const url = `${API_BASE_URL}/employees`;

    const response = await fetch(
      url,
      getRequestConfig({
        method: 'POST',
        body: formData
      })
    );

    if (!response.ok) {
      throw new Error(`Failed to create employee: ${response.status}`);
    }

    return response.json();
  }

  // Update employee with file upload
  static async updateEmployee(
    employeeId: string,
    employeeData: Employee,
    file?: File | null
  ): Promise<Employee> {
    const formData = prepareEmployeeFormData(employeeData, file);
    const url = `${API_BASE_URL}/employees/${employeeId}`;

    const response = await fetch(
      url,
      getRequestConfig({
        method: 'PUT',
        body: formData
      })
    );

    if (!response.ok) {
      throw new Error(`Failed to update employee: ${response.status}`);
    }

    return response.json();
  }

  // Update employee with JSON (no file upload)
  static async updateEmployeeJSON(
    employeeId: string,
    employeeData: Employee
  ): Promise<Employee> {
    const url = `${API_BASE_URL}/employees/${employeeId}`;

    const response = await fetch(
      url,
      getRequestConfig({
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(employeeData)
      })
    );

    if (!response.ok) {
      throw new Error(`Failed to update employee: ${response.status}`);
    }

    return response.json();
  }

  // Delete employee
  static async deleteEmployee(employeeId: string): Promise<boolean> {
    try {
      const url = `${API_BASE_URL}/employees/${employeeId}`;

      const response = await fetch(
        url,
        getRequestConfig({
          method: 'DELETE'
        })
      );

      if (response.status === 404) {
        throw new EmployeeNotFoundError(employeeId);
      }

      if (!response.ok) {
        throw new EmployeeDeleteError(employeeId, response.status);
      }

      return true;
    } catch (error) {
      if (error instanceof EmployeeNotFoundError || error instanceof EmployeeDeleteError) {
        throw error;
      }
      throw new EmployeeDeleteError(employeeId);
    }
  }

  // Get all company names for dropdowns
  static async fetchCompanies(): Promise<string[]> {
    const url = `${API_BASE_URL}/companyshow`;

    const response = await fetch(url, getRequestConfig());

    if (!response.ok) {
      throw new Error(`Failed to fetch companies: ${response.status}`);
    }

    const data = await response.json();

    if (!Array.isArray(data)) {
      throw new Error('Invalid company data format');
    }

    return data.map((company: any) => company.companyName);
  }
}
