// Set REACT_APP_SERVER_URL in .env, no silent fallback
export const SERVER_URL = process.env.REACT_APP_SERVER_URL;
export const API_BASE_URL = `${SERVER_URL}/api/v1`;

// OAuth error types from URL params
export const OAUTH_ERROR_TYPES = {
  GOOGLE_FAILED: 'google_auth_failed',
  GITHUB_FAILED: 'github_auth_failed',
  NO_USER: 'no_user_found',
  CALLBACK_ERROR: 'callback_error'
} as const;

// OAuth error messages
export const OAUTH_ERROR_MESSAGES = {
  [OAUTH_ERROR_TYPES.GOOGLE_FAILED]: 'Google authentication failed. Please try again.',
  [OAUTH_ERROR_TYPES.GITHUB_FAILED]: 'GitHub authentication failed. Please try again.',
  [OAUTH_ERROR_TYPES.NO_USER]: 'Authentication completed but no user data found.',
  [OAUTH_ERROR_TYPES.CALLBACK_ERROR]: 'An error occurred during authentication.',
  default: 'Authentication failed. Please try again.'
} as const;

// Validation rules. Has to match the server (api/utils/password.js) - this was
// 6 while the server rejected anything under 8, so the form said a 6 character
// password was fine and then the request failed.
export const PASSWORD_MIN_LENGTH = 8;
export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Reset link expiry time
export const RESET_LINK_EXPIRY_HOURS = 1;

// Auth provider types
export const AUTH_PROVIDERS = {
  LOCAL: 'local',
  GOOGLE: 'google',
  GITHUB: 'github',
  GUEST: 'guest'
} as const;

// Routes
export const AUTH_ROUTES = {
  LOGIN: '/login',
  REGISTER: '/register',
  DASHBOARD: '/dashboard',
  FORGOT_PASSWORD: '/forgot-password',
  RESET_PASSWORD: '/reset-password',
  GOOGLE_AUTH: `${SERVER_URL}/auth/google`,
  GITHUB_AUTH: `${SERVER_URL}/auth/github`,
  GUEST_AUTH: `${API_BASE_URL}/auth/guest`
} as const;
