import { useState, useEffect } from 'react';
import { Moon, Sun, Save, RotateCcw, Palette, Monitor, Check } from 'lucide-react';
import { useUserContext } from '../../UserContext';
import { apiGet, apiPut } from '../../utils/api';
import { showNotification } from './settingsHelpers';
import { API_ENDPOINTS, MESSAGES, THEME_DEFAULTS } from './settingsConstants';

const THEME_OPTIONS = [
  {
    id: 'light',
    label: 'Light Mode',
    description: 'Clean and bright interface',
    icon: Sun,
    iconBg: 'bg-yellow-100',
    iconColor: 'text-yellow-600',
    previewBg: 'bg-gray-50',
    previewBars: ['bg-gray-200', 'bg-gray-300 w-3/4', 'bg-blue-200 w-1/2'],
    containerStyle: 'border-gray-200 bg-white hover:border-gray-300',
  },
  {
    id: 'dark',
    label: 'Dark Mode',
    description: 'Easy on the eyes',
    icon: Moon,
    iconBg: 'bg-blue-900',
    iconColor: 'text-blue-400',
    previewBg: 'bg-gray-700',
    previewBars: ['bg-gray-600', 'bg-gray-500 w-3/4', 'bg-blue-600 w-1/2'],
    containerStyle: 'border-gray-600 bg-gray-800 hover:border-gray-500',
  },
  {
    id: 'auto',
    label: 'System',
    description: 'Match device settings',
    icon: Monitor,
    iconBg: 'bg-gradient-to-r from-yellow-100 to-blue-900',
    iconColor: 'text-gray-700',
    previewBg: 'bg-gradient-to-r from-gray-100 to-gray-700',
    previewBars: [
      'bg-gradient-to-r from-gray-300 to-gray-600',
      'bg-gradient-to-r from-gray-400 to-gray-500 w-3/4',
      'bg-gradient-to-r from-blue-300 to-blue-600 w-1/2',
    ],
    containerStyle: 'border-gray-300 bg-gradient-to-br from-white to-gray-800 hover:border-gray-400',
  },
];

const Appearance = () => {
  const context = useUserContext();
  const userInfo = context?.userInfo;

  const [theme, setTheme] = useState(() => localStorage.getItem('theme') || 'light');
  const [loading, setLoading] = useState(false);
  const [preferencesLoaded, setPreferencesLoaded] = useState(false);

  // Load saved theme from user profile
  useEffect(() => {
    const loadUserPreferences = async () => {
      if (!userInfo || preferencesLoaded) return;

      try {
        const userData = await apiGet(API_ENDPOINTS.profile);
        if (userData.theme) {
          setTheme(userData.theme);
          localStorage.setItem('theme', userData.theme);
        }
        setPreferencesLoaded(true);
      } catch (error) {
        console.error('Failed to load user preferences:', error);
        setPreferencesLoaded(true);
      }
    };

    loadUserPreferences();
  }, [userInfo, preferencesLoaded]);

  // Apply theme when it changes
  useEffect(() => {
    localStorage.setItem('theme', theme);

    const defaults = theme === 'dark' ? THEME_DEFAULTS.dark
      : theme === 'auto' && window.matchMedia('(prefers-color-scheme: dark)').matches ? THEME_DEFAULTS.dark
      : THEME_DEFAULTS.light;

    localStorage.setItem('textColor', defaults.textColor);
    localStorage.setItem('bgColor', defaults.bgColor);
    localStorage.setItem('borderColor', defaults.borderColor);

    let appliedTheme = theme;
    if (theme === 'auto') {
      appliedTheme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    }

    document.documentElement.classList.remove('light', 'dark');
    document.documentElement.classList.add(appliedTheme);
    document.documentElement.style.setProperty('--text-color', defaults.textColor);
    document.documentElement.style.setProperty('--bg-color', defaults.bgColor);
    document.documentElement.style.setProperty('--border-color', defaults.borderColor);
  }, [theme]);

  const handleSave = async () => {
    if (!userInfo) {
      showNotification(MESSAGES.loginRequired, 'warning');
      return;
    }

    setLoading(true);
    try {
      await apiPut(API_ENDPOINTS.profile, { theme });
      showNotification(MESSAGES.themesSaved, 'success');
    } catch (error) {
      console.error('Failed to save theme preferences:', error);
      showNotification(MESSAGES.themesSaveFailed, 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setTheme('light');
  };

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      {/* Header */}
      <div className="text-center space-y-3">
        <div className="flex items-center justify-center space-x-3 mb-4">
          <div className="p-3 bg-blue-50 dark:bg-blue-900/20 rounded-2xl">
            <Palette className="w-6 h-6 text-blue-600 dark:text-blue-400" />
          </div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Appearance Settings</h1>
        </div>
        <p className="text-lg text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
          Choose a theme for your workspace
        </p>
      </div>

      {/* Theme Selection */}
      <div className="bg-gradient-to-r from-gray-50 to-blue-50 dark:from-gray-800 dark:to-blue-900/20 rounded-3xl p-8 border border-gray-200 dark:border-gray-700">
        <div className="text-center mb-8">
          <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-2">Choose Your Theme</h2>
          <p className="text-gray-600 dark:text-gray-400">Select the theme that best suits your preference</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl mx-auto">
          {THEME_OPTIONS.map((option) => {
            const IconComponent = option.icon;
            const isActive = theme === option.id;

            return (
              <button
                key={option.id}
                onClick={() => setTheme(option.id)}
                className={`relative p-6 rounded-2xl border-2 transition-all duration-300 hover:scale-105 ${
                  isActive
                    ? 'border-blue-500 shadow-lg ring-4 ring-blue-100 dark:ring-blue-900/50'
                    : option.containerStyle
                } ${option.id === 'dark' ? 'bg-gray-800' : ''}`}
              >
                {isActive && (
                  <div className="absolute -top-2 -right-2 w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center">
                    <Check className="w-4 h-4 text-white" />
                  </div>
                )}
                <div className="text-center space-y-4">
                  <div className={`w-16 h-16 mx-auto ${option.iconBg} rounded-2xl flex items-center justify-center`}>
                    <IconComponent className={`w-8 h-8 ${option.iconColor}`} />
                  </div>
                  <div>
                    <h3 className={`text-lg font-semibold ${option.id === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                      {option.label}
                    </h3>
                    <p className={`text-sm mt-1 ${option.id === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                      {option.description}
                    </p>
                  </div>
                  <div className={`${option.previewBg} rounded-xl p-3 space-y-2`}>
                    {option.previewBars.map((barClass, idx) => (
                      <div key={idx} className={`h-2 ${barClass} rounded`}></div>
                    ))}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex flex-col sm:flex-row gap-4 justify-center pt-8">
        <button
          onClick={handleReset}
          className="flex items-center justify-center space-x-3 px-8 py-4 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-300 font-semibold rounded-2xl transition-all duration-200 hover:shadow-md hover:scale-105"
        >
          <RotateCcw className="w-5 h-5" />
          <span>Reset to Default</span>
        </button>

        <button
          onClick={handleSave}
          disabled={loading}
          className="flex items-center justify-center space-x-3 px-8 py-4 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-semibold rounded-2xl shadow-md hover:shadow-lg transition-all duration-200 hover:scale-105 disabled:cursor-not-allowed disabled:hover:scale-100"
        >
          <Save className="w-5 h-5" />
          <span>{loading ? 'Saving...' : 'Save Changes'}</span>
        </button>
      </div>
    </div>
  );
};

export default Appearance;
