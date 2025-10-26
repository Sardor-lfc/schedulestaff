// Settings-specific constants

// UI-related constants
export const THEME_DEFAULTS = {
  light: {
    theme: 'light',
    textColor: '#000000',
    bgColor: '#ffffff',
    borderColor: '#E5E7EB',
  },
  dark: {
    theme: 'dark',
    textColor: '#ffffff',
    bgColor: '#111827',
    borderColor: '#374151',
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
