// Setting-specific helper functions and constants

// Types for notifications
type NotificationType = 'success' | 'error' | 'warning' | 'info';

// Notification configuration
const NOTIFICATION_CONFIG = {
  success: 'bg-green-500',
  error: 'bg-red-500',
  warning: 'bg-yellow-500',
  info: 'bg-blue-500',
} as const;

const NOTIFICATION_DURATION = 3000;

// Show a toast notification
export const showNotification = (message: string, type: NotificationType = 'info'): void => {
  const notification = document.createElement('div');
  notification.className = `fixed top-4 right-4 ${NOTIFICATION_CONFIG[type]} text-white px-6 py-3 rounded-lg shadow-lg z-50`;
  notification.textContent = message;
  document.body.appendChild(notification);

  setTimeout(() => {
    if (document.body.contains(notification)) {
      document.body.removeChild(notification);
    }
  }, NOTIFICATION_DURATION);
};

// Password validation rules
const PASSWORD_RULES = {
  minLength: 8,
  requireUpperCase: true,
  requireLowerCase: true,
  requireNumbers: true,
} as const;

// Validates password strength
export const validatePassword = (password: string): string | null => {
  if (password.length < PASSWORD_RULES.minLength) {
    return `Password must be at least ${PASSWORD_RULES.minLength} characters long`;
  }

  if (PASSWORD_RULES.requireUpperCase && !/[A-Z]/.test(password)) {
    return 'Password must contain at least one uppercase letter';
  }

  if (PASSWORD_RULES.requireLowerCase && !/[a-z]/.test(password)) {
    return 'Password must contain at least one lowercase letter';
  }

  if (PASSWORD_RULES.requireNumbers && !/\d/.test(password)) {
    return 'Password must contain at least one number';
  }

  return null;
};

// Password requirements description
export const getPasswordRequirements = (): string => {
  return `Must be at least ${PASSWORD_RULES.minLength} characters with uppercase, lowercase, and numbers`;
};
