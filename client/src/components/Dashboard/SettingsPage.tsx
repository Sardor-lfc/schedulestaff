import React, { useState, useEffect } from 'react';
import SettingsIcon from '@mui/icons-material/Settings';
import NotificationsIcon from '@mui/icons-material/Notifications';
import SecurityIcon from '@mui/icons-material/Security';
import LanguageIcon from '@mui/icons-material/Language';

const SettingsPage = () => {
  // Load settings from localStorage on component mount
  const [notifications, setNotifications] = useState(() => {
    return localStorage.getItem('notifications') === 'true';
  });
  
  const [emailAlerts, setEmailAlerts] = useState(() => {
    return localStorage.getItem('emailAlerts') === 'true';
  });
  
  const [language, setLanguage] = useState(() => {
    return localStorage.getItem('language') || 'english';
  });
  
  const [theme, setTheme] = useState(() => {
    return localStorage.getItem('theme') || 'light';
  });

  // Save settings to localStorage whenever they change
  useEffect(() => {
    localStorage.setItem('notifications', notifications.toString());
    localStorage.setItem('emailAlerts', emailAlerts.toString());
    localStorage.setItem('language', language);
    localStorage.setItem('theme', theme);

    // Apply theme to document
    document.documentElement.classList.remove('light', 'dark');
    document.documentElement.classList.add(theme);
  }, [notifications, emailAlerts, language, theme]);

  const handleSave = () => {
    // You can add API calls here to save settings to backend
    alert('Settings saved successfully!');
  };

  return (
    <div className="bg-white rounded-xl shadow-lg">
      <div className="p-6">
        <div className="flex items-center mb-6">
          <SettingsIcon className="text-blue-500 mr-2" />
          <h2 className="text-2xl font-bold text-gray-800">Settings</h2>
        </div>

        {/* Notifications Section */}
        <div className="mb-8">
          <div className="flex items-center mb-4">
            <NotificationsIcon className="text-gray-500 mr-2" />
            <h3 className="text-lg font-semibold text-gray-700">Notifications</h3>
          </div>
          <div className="space-y-4 ml-8">
            <div className="flex items-center justify-between">
              <span className="text-gray-600">Push Notifications</span>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={notifications}
                  onChange={() => setNotifications(!notifications)}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
              </label>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-gray-600">Email Alerts</span>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={emailAlerts}
                  onChange={() => setEmailAlerts(!emailAlerts)}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
              </label>
            </div>
          </div>
        </div>

        {/* Language Section */}
        <div className="mb-8">
          <div className="flex items-center mb-4">
            <LanguageIcon className="text-gray-500 mr-2" />
            <h3 className="text-lg font-semibold text-gray-700">Language & Region</h3>
          </div>
          <div className="ml-8">
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm rounded-md"
            >
              <option value="english">English</option>
              <option value="spanish">Spanish</option>
              <option value="french">French</option>
            </select>
          </div>
        </div>

        {/* Theme Section */}
        <div className="mb-8">
          <div className="flex items-center mb-4">
            <SecurityIcon className="text-gray-500 mr-2" />
            <h3 className="text-lg font-semibold text-gray-700">Appearance</h3>
          </div>
          <div className="ml-8">
            <select
              value={theme}
              onChange={(e) => setTheme(e.target.value)}
              className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm rounded-md"
            >
              <option value="light">Light</option>
              <option value="dark">Dark</option>
              <option value="system">System</option>
            </select>
          </div>
        </div>

        {/* Save Button */}
        <div className="mt-6">
          <button 
            onClick={handleSave}
            className="bg-blue-500 text-white px-4 py-2 rounded-md hover:bg-blue-600 transition-colors"
          >
            Save Changes
          </button>
        </div>
      </div>
    </div>
  );
};

export default SettingsPage; 