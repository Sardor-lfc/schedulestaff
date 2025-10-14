// User registration data
export interface RegisterData {
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  bio?: string;
  password: string;
}

// Login credentials
export interface LoginCredentials {
  username: string;
  password: string;
}

// Reset password data
export interface ResetPasswordData {
  token: string;
  newPassword: string;
}

// User info returned from auth
export interface UserInfo {
  _id: string;
  email: string;
  username: string;
  firstName?: string;
  lastName?: string;
  fullName?: string;
  authProvider: string;
  [key: string]: any;
}

// Auth error types
export type AuthErrorType =
  | 'google_auth_failed'
  | 'github_auth_failed'
  | 'no_user_found'
  | 'callback_error'
  | 'unknown';
