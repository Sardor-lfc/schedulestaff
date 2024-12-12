import React, { useState, useEffect } from 'react';
import SettingsIcon from '@mui/icons-material/Settings';
import NotificationsIcon from '@mui/icons-material/Notifications';
import SecurityIcon from '@mui/icons-material/Security';
import LanguageIcon from '@mui/icons-material/Language';
import DarkModeIcon from '@mui/icons-material/DarkMode';
import EmailIcon from '@mui/icons-material/Email';
import SaveIcon from '@mui/icons-material/Save';
import { Button, Tooltip, TextField } from '@mui/material';
import { motion } from 'framer-motion';
import AccountCircleIcon from '@mui/icons-material/AccountCircle';
import DeleteIcon from '@mui/icons-material/Delete';
import { useContext } from 'react';
import GlobalContext from '../Shifts/context/GlobalContext';

const SettingsPage = () => {
  const [notifications, setNotifications] = useState(() => localStorage.getItem('notifications') === 'true');
  const [emailAlerts, setEmailAlerts] = useState(() => localStorage.getItem('emailAlerts') === 'true');
  const [language, setLanguage] = useState(() => localStorage.getItem('language') || 'english');
  const [theme, setTheme] = useState(() => localStorage.getItem('theme') || 'light');
  const [primaryColor, setPrimaryColor] = useState('#3b82f6');
  const [secondaryColor, setSecondaryColor] = useState('#1e3a8a');
  const [textColor, setTextColor] = useState(() => localStorage.getItem('textColor') || '#FFFFFF');
  const [bgColor, setBgColor] = useState(() => localStorage.getItem('bgColor') || '#1e3a8a');
  const [borderColor, setBorderColor] = useState(() => localStorage.getItem('borderColor') || '#3A3A3C');

  useEffect(() => {
    localStorage.setItem('notifications', notifications.toString());
    localStorage.setItem('emailAlerts', emailAlerts.toString());
    localStorage.setItem('language', language);
    localStorage.setItem('theme', theme);
    localStorage.setItem('textColor', textColor);
    localStorage.setItem('bgColor', bgColor);
    localStorage.setItem('borderColor', borderColor);
    document.documentElement.classList.remove('light', 'dark');
    document.documentElement.classList.add(theme);
    document.documentElement.style.setProperty('--text-color', textColor);
    document.documentElement.style.setProperty('--bg-color', bgColor);
    document.documentElement.style.setProperty('--border-color', borderColor);
  }, [notifications, emailAlerts, language, theme, textColor, bgColor, borderColor]);

  const handleSave = () => {
    alert('Settings saved successfully!');
  };

  const handleResetThemes = () => {
    setTheme('light');
    setPrimaryColor('#3b82f6');
    setSecondaryColor('#1e3a8a');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900">
      <div className="max-w-7xl mx-auto p-4 sm:p-6 lg:p-8">
        {/* Header */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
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
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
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

          {/* Appearance Panel */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-gray-800/50 rounded-2xl p-6 backdrop-blur-sm border border-gray-700/50 shadow-xl"
          >
            <div className="flex items-center gap-3 mb-6">
              <DarkModeIcon className="text-blue-500" />
              <h2 className="text-xl font-semibold">Appearance</h2>
            </div>
            <div className="space-y-4">
            
              <div className="flex items-center gap-3">
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={theme === 'dark'}
                    onChange={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
                    className="sr-only peer"
                  />
                  <div className="w-14 h-7 bg-gray-600 rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-6 after:w-6 after:transition-all peer-checked:bg-blue-500"></div>
                </label>
                <span className="text-gray-400">Toggle Dark Mode</span>
              </div>
              <Button
                variant="outlined"
                onClick={handleResetThemes}
                className="mt-4 text-white border-white hover:bg-white hover:text-gray-800"
              >
                Reset Themes
              </Button>
              <div className="space-y-6">
                {/* Text Color Picker */}
                <div className="bg-gray-700/20 rounded-2xl p-6 hover:bg-gray-700/30 transition-all">
                  <div className="flex items-center justify-between mb-3">
                    <label className="text-gray-300 font-medium">Text Color</label>
                    <div className="bg-gray-800 px-3 py-1.5 rounded-lg">
                      <span className="font-mono text-sm text-gray-300">{textColor}</span>
                    </div>
                  </div>
                  <input
                    type="color"
                    value={textColor}
                    onChange={(e) => setTextColor(e.target.value)}
                    className="w-full h-12 rounded-lg cursor-pointer bg-transparent border-2 border-gray-600 focus:border-blue-500 transition-all"
                  />
                </div>

                {/* Background Color Picker */}
                <div className="bg-gray-700/20 rounded-2xl p-6 hover:bg-gray-700/30 transition-all">
                  <div className="flex items-center justify-between mb-3">
                    <label className="text-gray-300 font-medium">Background Color</label>
                    <div className="bg-gray-800 px-3 py-1.5 rounded-lg">
                      <span className="font-mono text-sm text-gray-300">{bgColor}</span>
                    </div>
                  </div>
                  <input
                    type="color"
                    value={bgColor}
                    onChange={(e) => setBgColor(e.target.value)}
                    className="w-full h-12 rounded-lg cursor-pointer bg-transparent border-2 border-gray-600 focus:border-blue-500 transition-all"
                  />
                </div>

                {/* Border Color Picker */}
                <div className="bg-gray-700/20 rounded-2xl p-6 hover:bg-gray-700/30 transition-all">
                  <div className="flex items-center justify-between mb-3">
                    <label className="text-gray-300 font-medium">Border Color</label>
                    <div className="bg-gray-800 px-3 py-1.5 rounded-lg">
                      <span className="font-mono text-sm text-gray-300">{borderColor}</span>
                    </div>
                  </div>
                  <input
                    type="color"
                    value={borderColor}
                    onChange={(e) => setBorderColor(e.target.value)}
                    className="w-full h-12 rounded-lg cursor-pointer bg-transparent border-2 border-gray-600 focus:border-blue-500 transition-all"
                  />
                </div>
              </div>
            </div>
          </motion.div>

          {/* Delete Account Section */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-red-800/50 rounded-2xl p-6 backdrop-blur-sm border border-gray-700/50 shadow-xl mt-6"
          >
            <div className="flex items-center gap-3 mb-6">
              <DeleteIcon className="text-red-500" />
              <h2 className="text-xl font-semibold">Delete Account</h2>
            </div>
            <p className="text-gray-400">Accounts can't be recovered</p>
            <Button
              variant="contained"
              color="error"
              className="mt-4"
              onClick={() => alert('Account deleted!')}
            >
              Delete Account
            </Button>
          </motion.div>
        </div>

        {/* Save Button */}
        <motion.div 
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-6 flex justify-end"
        >
          <Button
            variant="contained"
            onClick={handleSave}
            className="bg-blue-600 hover:bg-blue-700 transform hover:scale-105 transition-all text-white px-8 py-3 rounded-xl shadow-lg shadow-blue-500/30"
            startIcon={<SaveIcon />}
          >
            Save Changes
          </Button>
        </motion.div>
      </div>
    </div>
  );
};

export default SettingsPage;