export const initializeTheme = () => {
  // Get saved values from localStorage or use defaults
  const theme = localStorage.getItem('theme') || 'light';
  const textColor = localStorage.getItem('textColor') || '#1e293b';
  const bgColor = localStorage.getItem('bgColor') || '#ffffff';
  const borderColor = localStorage.getItem('borderColor') || '#e2e8f0';

  // Determine the actual theme to apply
  let appliedTheme = theme;
  if (theme === 'auto') {
    // Check system preference
    const isDarkMode = window.matchMedia('(prefers-color-scheme: dark)').matches;
    appliedTheme = isDarkMode ? 'dark' : 'light';
  }

  // Apply theme to document
  document.documentElement.classList.remove('light', 'dark');
  document.documentElement.classList.add(appliedTheme);

  // Set CSS variables
  document.documentElement.style.setProperty('--text-color', textColor);
  document.documentElement.style.setProperty('--bg-color', bgColor);
  document.documentElement.style.setProperty('--border-color', borderColor);

  return { theme, textColor, bgColor, borderColor };
}; 