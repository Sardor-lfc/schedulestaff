import React, { useState, useEffect } from 'react';
import SettingsIcon from '@mui/icons-material/Settings';
import NotificationsIcon from '@mui/icons-material/Notifications';
import SecurityIcon from '@mui/icons-material/Security';
import LanguageIcon from '@mui/icons-material/Language';
import DarkModeIcon from '@mui/icons-material/DarkMode';
import EmailIcon from '@mui/icons-material/Email';
import SaveIcon from '@mui/icons-material/Save';
import { Button, Tooltip } from '@mui/material';
import { motion } from 'framer-motion';
import AccountCircleIcon from '@mui/icons-material/AccountCircle';
import KeyIcon from '@mui/icons-material/Key';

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

  const fadeIn = {
    initial: { opacity: 0, y: 20 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.5 }
  };

  return (
    <div className="w-full min-h-screen bg-gradient-to-br from-gray-900 to-gray-800 text-white">
      <div className="max-w-7xl mx-auto p-6 lg:p-8">
        {/* Header */}
        <motion.div 
          {...fadeIn}
          className="flex items-center justify-between mb-8 bg-gray-800/50 p-6 rounded-2xl backdrop-blur-sm border border-gray-700/50 shadow-xl"
        >
          <div className="flex items-center gap-4">
            <div className="p-3 bg-blue-600 rounded-xl shadow-lg shadow-blue-500/30">
              <SettingsIcon className="text-white text-2xl" />
            </div>
            <div>
              <h1 className="text-3xl font-bold bg-gradient-to-r from-white to-gray-300 bg-clip-text text-transparent">
                Settings
              </h1>
              <p className="text-gray-400">Customize your experience</p>
            </div>
          </div>
          <AccountCircleIcon className="text-4xl text-gray-400 hover:text-white transition-colors" />
        </motion.div>

        {/* Settings Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Notifications Panel */}
          <motion.div 
            {...fadeIn}
            className="bg-gray-800/50 rounded-2xl p-6 backdrop-blur-sm border border-gray-700/50 shadow-xl"
          >
            <div className="flex items-center gap-3 mb-6">
              <NotificationsIcon className="text-blue-500" />
              <h2 className="text-xl font-semibold">Notifications</h2>
            </div>
            
            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 bg-gray-700/50 rounded-lg">
                <div className="flex items-center gap-3">
                  <NotificationsIcon className="text-blue-500" />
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
                  <div className="w-14 h-7 bg-gray-600 rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-6 after:w-6 after:transition-all peer-checked:bg-blue-500"></div>
                </label>
              </div>

              <div className="flex items-center justify-between p-4 bg-gray-700/50 rounded-lg">
                <div className="flex items-center gap-3">
                  <EmailIcon className="text-blue-500" />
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
                  <div className="w-14 h-7 bg-gray-600 rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-6 after:w-6 after:transition-all peer-checked:bg-blue-500"></div>
                </label>
              </div>
            </div>
          </motion.div>

          {/* Language Panel */}
          <motion.div 
            {...fadeIn}
            className="bg-gray-800/50 rounded-2xl p-6 backdrop-blur-sm border border-gray-700/50 shadow-xl"
          >
            <div className="flex items-center gap-3 mb-6">
              <LanguageIcon className="text-blue-500" />
              <h2 className="text-xl font-semibold">Language & Region</h2>
            </div>
            
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              className="w-full bg-gray-700/50 text-white rounded-lg px-4 py-3 border border-gray-600/50 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
            >
              <option value="english">English (US)</option>
              <option value="spanish">Español</option>
              <option value="french">Français</option>
            </select>
          </motion.div>

          {/* Theme Panel */}
          <motion.div 
            {...fadeIn}
            className="bg-gray-800/50 rounded-2xl p-6 backdrop-blur-sm border border-gray-700/50 shadow-xl"
          >
            <div className="flex items-center gap-3 mb-6">
              <DarkModeIcon className="text-blue-500" />
              <h2 className="text-xl font-semibold">Appearance</h2>
            </div>
            
            <select
              value={theme}
              onChange={(e) => setTheme(e.target.value)}
              className="w-full bg-gray-700/50 text-white rounded-lg px-4 py-3 border border-gray-600/50 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
            >
              <option value="light">Light Mode</option>
              <option value="dark">Dark Mode</option>
              <option value="system">System Default</option>
            </select>
          </motion.div>

          {/* Security Panel */}
          <motion.div 
            {...fadeIn}
            className="bg-gray-800/50 rounded-2xl p-6 backdrop-blur-sm border border-gray-700/50 shadow-xl"
          >
            <div className="flex items-center gap-3 mb-6">
              <SecurityIcon className="text-blue-500" />
              <h2 className="text-xl font-semibold">Security</h2>
            </div>
            
            <div className="space-y-4">
              <button className="w-full group flex items-center justify-between bg-gray-700/50 rounded-xl px-4 py-3 hover:bg-gray-600/50 transition-all">
                <div className="flex items-center gap-3">
                  <KeyIcon className="text-blue-500" />
                  <span>Change Password</span>
                </div>
                <span className="text-gray-400 group-hover:translate-x-2 transition-transform">→</span>
              </button>
              
              <button className="w-full group flex items-center justify-between bg-gray-700/50 rounded-xl px-4 py-3 hover:bg-gray-600/50 transition-all">
                <div className="flex items-center gap-3">
                  <SecurityIcon className="text-blue-500" />
                  <span>Two-Factor Authentication</span>
                </div>
                <span className="text-gray-400 group-hover:translate-x-2 transition-transform">→</span>
              </button>
            </div>
          </motion.div>
        </div>

        {/* Save Button */}
        <motion.div 
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          className="fixed bottom-0 left-0 right-0 bg-gray-800/90 backdrop-blur-md border-t border-gray-700/50"
        >
          <div className="max-w-7xl mx-auto p-4 flex justify-end">
            <Button
              variant="contained"
              onClick={handleSave}
              className="bg-blue-600 hover:bg-blue-700 transform hover:scale-105 transition-all text-white px-8 py-3 rounded-xl shadow-lg shadow-blue-500/30"
              startIcon={<SaveIcon />}
            >
              Save Changes
            </Button>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default SettingsPage;