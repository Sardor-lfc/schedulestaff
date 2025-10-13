// Base error for employee operations
export class EmployeeError extends Error {
  public statusCode?: number;
  public context?: Record<string, any>;

  constructor(
    message: string,
    statusCode?: number,
    context?: Record<string, any>
  ) {
    super(message);
    this.name = 'EmployeeError';
    this.statusCode = statusCode;
    this.context = context;

    if (Error.captureStackTrace) {
      Error.captureStackTrace(this, EmployeeError);
    }
  }
}

// Employee doesn't exist (404)
export class EmployeeNotFoundError extends EmployeeError {
  constructor(employeeId: string) {
    super(`Employee not found: ${employeeId}`, 404, { employeeId });
    this.name = 'EmployeeNotFoundError';
  }
}

// Invalid employee data
export class EmployeeValidationError extends EmployeeError {
  constructor(message: string, fields?: string[]) {
    super(message, 400, { fields });
    this.name = 'EmployeeValidationError';
  }
}

// Failed to fetch employees
export class EmployeeFetchError extends EmployeeError {
  constructor(message: string, statusCode?: number) {
    super(message, statusCode);
    this.name = 'EmployeeFetchError';
  }
}

// Failed to save employee
export class EmployeeSaveError extends EmployeeError {
  constructor(message: string, statusCode?: number) {
    super(message, statusCode);
    this.name = 'EmployeeSaveError';
  }
}

// Failed to delete employee
export class EmployeeDeleteError extends EmployeeError {
  constructor(employeeId: string, statusCode?: number) {
    super(`Failed to delete employee: ${employeeId}`, statusCode, { employeeId });
    this.name = 'EmployeeDeleteError';
  }
}
