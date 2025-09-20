// Utility to clear old localStorage data when switching to API
export const clearOldShiftData = () => {
  try {
    // Remove old shift-related localStorage keys
    const keysToRemove = [
      'savedEvents',
      'shiftTemplates',
      'dashboardSettings',
      'calendarView',
      'labels',
      'employeeAvailability'
    ];

    keysToRemove.forEach(key => {
      localStorage.removeItem(key);
    });

    console.log('Cleared old localStorage shift data');
  } catch (error) {
    console.error('Failed to clear localStorage:', error);
  }
};

// Call this function when user logs in to ensure clean state
export const initializeUserSession = () => {
  clearOldShiftData();
  console.log('User session initialized - localStorage cleared');
};