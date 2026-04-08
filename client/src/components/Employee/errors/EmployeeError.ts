export class EmployeeError extends Error {
  public statusCode?: number;
  public context?: Record<string, any>;

  constructor(message: string, statusCode?: number, context?: Record<string, any>) {
    super(message);
    this.name = 'EmployeeError';
    this.statusCode = statusCode;
    this.context = context;
  }
}

export class EmployeeNotFoundError extends EmployeeError {
  constructor(employeeId: string) {
    super(`Employee not found: ${employeeId}`, 404, { employeeId });
    this.name = 'EmployeeNotFoundError';
  }
}

export class EmployeeFetchError extends EmployeeError {
  constructor(message: string, statusCode?: number) {
    super(message, statusCode);
    this.name = 'EmployeeFetchError';
  }
}

export class EmployeeDeleteError extends EmployeeError {
  constructor(employeeId: string, statusCode?: number) {
    super(`Failed to delete employee: ${employeeId}`, statusCode, { employeeId });
    this.name = 'EmployeeDeleteError';
  }
}
