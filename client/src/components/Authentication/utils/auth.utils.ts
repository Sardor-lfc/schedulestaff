import { EMAIL_REGEX, PASSWORD_MIN_LENGTH } from '../constants';

export const isValidEmail = (email: string): boolean => {
  return EMAIL_REGEX.test(email);
};

export const isValidPassword = (password: string): boolean => {
  return password.length >= PASSWORD_MIN_LENGTH;
};

export const passwordsMatch = (password: string, confirmPassword: string): boolean => {
  return password === confirmPassword;
};

// pulls the ?error= param from the URL after OAuth redirect
export const getOAuthErrorFromUrl = (): string | null => {
  const params = new URLSearchParams(window.location.search);
  return params.get('error');
};

// removes query params from the URL bar without reloading
export const clearUrlParams = (): void => {
  window.history.replaceState({}, '', window.location.pathname);
};

// returns false if any string field is empty
export const validateRequiredFields = (fields: Record<string, any>): boolean => {
  return Object.values(fields).every(value => {
    if (typeof value === 'string') {
      return value.trim().length > 0;
    }
    return value !== null && value !== undefined;
  });
};
