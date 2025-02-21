export const initializeTheme = () => {
  // Get saved values from localStorage or use defaults
  const theme = localStorage.getItem('theme') || 'light';
  const textColor = localStorage.getItem('textColor') || '#EEEEEE';
  const bgColor = localStorage.getItem('bgColor') || '#1A1A1D';
  const borderColor = localStorage.getItem('borderColor') || '#536493';

  // Apply theme to document
  document.documentElement.classList.remove('light', 'dark');
  document.documentElement.classList.add(theme);
  
  // Set CSS variables
  document.documentElement.style.setProperty('--text-color', textColor);
  document.documentElement.style.setProperty('--bg-color', bgColor);
  document.documentElement.style.setProperty('--border-color', borderColor);

  return { theme, textColor, bgColor, borderColor };
}; 