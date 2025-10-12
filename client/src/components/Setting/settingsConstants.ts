// Settings-specific constants

// UI-related constants
export const THEME_DEFAULTS = {
  light: {
    theme: 'light',
    textColor: '#1e293b',
    bgColor: '#ffffff',
    borderColor: '#e2e8f0',
  },
  dark: {
    theme: 'dark',
    textColor: '#f1f5f9',
    bgColor: '#1e293b',
    borderColor: '#334155',
  },
} as const;

// API endpoints
export const API_ENDPOINTS = {
  profile: '/profile',
  deleteAccount: '/delete',
  createPassword: '/profile/create-password',
} as const;

// Messages
export const MESSAGES = {
  profileUpdated: 'Profile updated successfully!',
  profileUpdateFailed: 'Failed to update profile',
  profileLoadFailed: 'Failed to load profile data',
  networkError: 'Network error. Please check your connection and try again.',
  passwordCreated: 'Password created successfully! You can now use it to log in.',
  passwordUpdated: 'Password updated successfully!',
  passwordUpdateFailed: 'Failed to update password',
  allFieldsRequired: 'All password fields are required',
  passwordsDoNotMatch: 'Passwords do not match',
  loginRequired: 'Please login to save your preferences!',
  themesSaved: 'Theme settings saved to your account!',
  themesSaveFailed: 'Failed to save preferences. Try again.',
  accountDeleted: 'Account deleted successfully! Redirecting...',
  accountDeleteFailed: 'Failed to delete account. Please try again.',
} as const;
