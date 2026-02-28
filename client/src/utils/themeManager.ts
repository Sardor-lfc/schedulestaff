const THEME_DEFAULTS = {
  light: { textColor: '#000000', bgColor: '#ffffff', borderColor: '#E5E7EB' },
  dark: { textColor: '#ffffff', bgColor: '#111827', borderColor: '#374151' },
};

export const initializeTheme = () => {
  const theme = localStorage.getItem('theme') || 'light';

  let appliedTheme = theme;
  if (theme === 'auto') {
    appliedTheme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }

  const defaults = appliedTheme === 'dark' ? THEME_DEFAULTS.dark : THEME_DEFAULTS.light;

  document.documentElement.classList.remove('light', 'dark');
  document.documentElement.classList.add(appliedTheme);
  document.documentElement.style.setProperty('--text-color', defaults.textColor);
  document.documentElement.style.setProperty('--bg-color', defaults.bgColor);
  document.documentElement.style.setProperty('--border-color', defaults.borderColor);

  return { theme, ...defaults };
};
