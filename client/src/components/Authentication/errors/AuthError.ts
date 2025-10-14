// Base error for auth operations
export class AuthError extends Error {
  public statusCode?: number;
  public context?: Record<string, any>;

  constructor(
    message: string,
    statusCode?: number,
    context?: Record<string, any>
  ) {
    super(message);
    this.name = 'AuthError';
    this.statusCode = statusCode;
    this.context = context;

    if (Error.captureStackTrace) {
      Error.captureStackTrace(this, AuthError);
    }
  }
}

// Login failed
export class LoginError extends AuthError {
  constructor(message: string, statusCode?: number) {
    super(message, statusCode);
    this.name = 'LoginError';
  }
}

// Registration failed
export class RegisterError extends AuthError {
  constructor(message: string, statusCode?: number) {
    super(message, statusCode);
    this.name = 'RegisterError';
  }
}

// Invalid credentials
export class InvalidCredentialsError extends AuthError {
  constructor() {
    super('Invalid username or password', 401);
    this.name = 'InvalidCredentialsError';
  }
}

// Validation failed
export class ValidationError extends AuthError {
  constructor(message: string, fields?: string[]) {
    super(message, 400, { fields });
    this.name = 'ValidationError';
  }
}

// Password reset failed
export class PasswordResetError extends AuthError {
  constructor(message: string, statusCode?: number) {
    super(message, statusCode);
    this.name = 'PasswordResetError';
  }
}

// Invalid/expired token
export class InvalidTokenError extends AuthError {
  constructor() {
    super('Invalid or expired reset token', 400);
    this.name = 'InvalidTokenError';
  }
}

// OAuth error
export class OAuthError extends AuthError {
  constructor(provider: string, message?: string) {
    super(message || `${provider} authentication failed`, 401, { provider });
    this.name = 'OAuthError';
  }
}
