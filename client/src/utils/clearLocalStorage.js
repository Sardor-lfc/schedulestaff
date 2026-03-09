const SHIFT_STORAGE_KEYS = [
  'savedEvents',
  'shiftTemplates',
  'dashboardSettings',
  'calendarView',
  'labels',
  'employeeAvailability'
];

export const clearOldShiftData = () => {
  try {
    SHIFT_STORAGE_KEYS.forEach(key => localStorage.removeItem(key));
  } catch (error) {
    console.error('Failed to clear localStorage:', error);
  }
};

// run on login to start with clean local state
export const initializeUserSession = () => {
  clearOldShiftData();
};