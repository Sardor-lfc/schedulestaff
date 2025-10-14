import { EMAIL_REGEX, PASSWORD_MIN_LENGTH } from '../constants';

// Validates email format
export const isValidEmail = (email: string): boolean => {
  return EMAIL_REGEX.test(email);
};

// Validates password length
export const isValidPassword = (password: string): boolean => {
  return password.length >= PASSWORD_MIN_LENGTH;
};

// Checks if passwords match
export const passwordsMatch = (password: string, confirmPassword: string): boolean => {
  return password === confirmPassword;
};

// Gets OAuth error message from URL params
export const getOAuthErrorFromUrl = (): string | null => {
  const params = new URLSearchParams(window.location.search);
  return params.get('error');
};

// Clears URL params without reload
export const clearUrlParams = (): void => {
  const newUrl = window.location.pathname;
  window.history.replaceState({}, '', newUrl);
};

// Validates required fields
export const validateRequiredFields = (fields: Record<string, any>): boolean => {
  return Object.values(fields).every(value => {
    if (typeof value === 'string') {
      return value.trim().length > 0;
    }
    return value !== null && value !== undefined;
  });
};

// Formats user's full name
export const formatFullName = (firstName: string, lastName: string): string => {
  return `${firstName} ${lastName}`.trim();
};
