import React, { useState, useEffect } from 'react';
import SettingsIcon from '@mui/icons-material/Settings';
import NotificationsIcon from '@mui/icons-material/Notifications';
import SecurityIcon from '@mui/icons-material/Security';
import LanguageIcon from '@mui/icons-material/Language';
import DarkModeIcon from '@mui/icons-material/DarkMode';
import EmailIcon from '@mui/icons-material/Email';
import SaveIcon from '@mui/icons-material/Save';
import { Button, Tooltip } from '@mui/material';

const SettingsPage = () => {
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

  useEffect(() => {
    localStorage.setItem('notifications', notifications.toString());
    localStorage.setItem('emailAlerts', emailAlerts.toString());
    localStorage.setItem('language', language);
    localStorage.setItem('theme', theme);

    document.documentElement.classList.remove('light', 'dark');
    document.documentElement.classList.add(theme);
  }, [notifications, emailAlerts, language, theme]);

  const handleSave = () => {
    alert('Settings saved successfully!');
  };

  return (
    <div className="w-full h-screen bg-[#000000] bg-opacity-95 text-white">
      <div className="w-full h-full p-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8 bg-[#1C1C1E] p-6 rounded-xl shadow-lg w-full">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-[#147CE5] rounded-lg">
              <SettingsIcon className="text-white text-2xl" />
            </div>
            <div>
              <h1 className="text-2xl font-bold">Settings</h1>
              <p className="text-gray-400 text-sm">Manage your preferences</p>
            </div>
          </div>
        </div>

        {/* Settings Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 w-full">
          {/* Notifications Section */}
          <div className="bg-[#1C1C1E] rounded-xl p-6 shadow-lg h-full">
            <div className="flex items-center gap-3 mb-6">
              <NotificationsIcon className="text-[#147CE5]" />
              <h2 className="text-xl font-semibold">Notifications</h2>
            </div>
            
            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 bg-[#2C2C2E] rounded-lg">
                <div className="flex items-center gap-3">
                  <NotificationsIcon className="text-[#147CE5]" />
                  <div>
                    <p className="font-medium">Push Notifications</p>
                    <p className="text-sm text-gray-400">Get notified about important updates</p>
                  </div>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={notifications}
                    onChange={() => setNotifications(!notifications)}
                    className="sr-only peer"
                  />
                  <div className="w-14 h-7 bg-[#3A3A3C] rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-6 after:w-6 after:transition-all peer-checked:bg-[#147CE5]"></div>
                </label>
              </div>

              <div className="flex items-center justify-between p-4 bg-[#2C2C2E] rounded-lg">
                <div className="flex items-center gap-3">
                  <EmailIcon className="text-[#147CE5]" />
                  <div>
                    <p className="font-medium">Email Alerts</p>
                    <p className="text-sm text-gray-400">Receive email notifications</p>
                  </div>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={emailAlerts}
                    onChange={() => setEmailAlerts(!emailAlerts)}
                    className="sr-only peer"
                  />
                  <div className="w-14 h-7 bg-[#3A3A3C] rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-6 after:w-6 after:transition-all peer-checked:bg-[#147CE5]"></div>
                </label>
              </div>
            </div>
          </div>

          {/* Language Section */}
          <div className="bg-[#1C1C1E] rounded-xl p-6 shadow-lg h-full">
            <div className="flex items-center gap-3 mb-6">
              <LanguageIcon className="text-[#147CE5]" />
              <h2 className="text-xl font-semibold">Language & Region</h2>
            </div>
            
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              className="w-full bg-[#2C2C2E] text-white rounded-lg px-4 py-3 border border-[#3A3A3C] focus:ring-2 focus:ring-[#147CE5] focus:border-[#147CE5] outline-none"
            >
              <option value="english">English (US)</option>
              <option value="spanish">Español</option>
              <option value="french">Français</option>
            </select>
          </div>

          {/* Theme Section */}
          <div className="bg-[#1C1C1E] rounded-xl p-6 shadow-lg h-full">
            <div className="flex items-center gap-3 mb-6">
              <DarkModeIcon className="text-[#147CE5]" />
              <h2 className="text-xl font-semibold">Appearance</h2>
            </div>
            
            <select
              value={theme}
              onChange={(e) => setTheme(e.target.value)}
              className="w-full bg-[#2C2C2E] text-white rounded-lg px-4 py-3 border border-[#3A3A3C] focus:ring-2 focus:ring-[#147CE5] focus:border-[#147CE5] outline-none"
            >
              <option value="light">Light Mode</option>
              <option value="dark">Dark Mode</option>
              <option value="system">System Default</option>
            </select>
          </div>

          {/* Security Section */}
          <div className="bg-[#1C1C1E] rounded-xl p-6 shadow-lg h-full">
            <div className="flex items-center gap-3 mb-6">
              <SecurityIcon className="text-[#147CE5]" />
              <h2 className="text-xl font-semibold">Security</h2>
            </div>
            
            <div className="space-y-4">
              <button className="w-full bg-[#2C2C2E] text-white rounded-lg px-4 py-3 text-left hover:bg-[#3A3A3C] transition-colors">
                Change Password
              </button>
              <button className="w-full bg-[#2C2C2E] text-white rounded-lg px-4 py-3 text-left hover:bg-[#3A3A3C] transition-colors">
                Two-Factor Authentication
              </button>
            </div>
          </div>
        </div>

        {/* Save Button - Fixed at bottom */}
        <div className="fixed bottom-0 left-0 right-0 bg-[#1C1C1E] p-4 border-t border-[#3A3A3C]">
          <div className="max-w-7xl mx-auto flex justify-end">
            <Tooltip title="Save Changes">
              <Button
                variant="contained"
                onClick={handleSave}
                className="bg-[#147CE5] hover:bg-[#0B69D2] transform hover:scale-105 transition-all text-white px-8 py-3"
                startIcon={<SaveIcon />}
              >
                Save Changes
              </Button>
            </Tooltip>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SettingsPage;