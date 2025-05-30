import { useState, useEffect } from 'react';
import DarkModeIcon from '@mui/icons-material/DarkMode';
import LightModeIcon from '@mui/icons-material/LightMode';
import SaveIcon from '@mui/icons-material/Save';
import RestartAltIcon from '@mui/icons-material/RestartAlt';
import FormatColorFillIcon from '@mui/icons-material/FormatColorFill';
import ColorLensIcon from '@mui/icons-material/ColorLens';
import PaletteIcon from '@mui/icons-material/Palette';
import PreviewIcon from '@mui/icons-material/Preview';
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';
import { motion } from 'framer-motion';

const Appearance = () => {
  const [theme, setTheme] = useState(() => localStorage.getItem('theme') || 'light');
  const [textColor, setTextColor] = useState(() => localStorage.getItem('textColor') || '#1e293b');
  const [bgColor, setBgColor] = useState(() => localStorage.getItem('bgColor') || '#ffffff');
  const [borderColor, setBorderColor] = useState(() => localStorage.getItem('borderColor') || '#e2e8f0');

  // Predefined theme presets
  const themePresets = [
    {
      name: 'Light Mode',
      theme: 'light',
      textColor: '#1e293b',
      bgColor: '#ffffff',
      borderColor: '#e2e8f0'
    },
    {
      name: 'Dark Mode',
      theme: 'dark',
      textColor: '#f8fafc',
      bgColor: '#0f172a',
      borderColor: '#334155'
    },
    {
      name: 'Ocean Blue',
      theme: 'dark',
      textColor: '#e0f2fe',
      bgColor: '#0c4a6e',
      borderColor: '#0284c7'
    },
    {
      name: 'Forest Green',
      theme: 'dark',
      textColor: '#f0fdf4',
      bgColor: '#14532d',
      borderColor: '#16a34a'
    },
    {
      name: 'Royal Purple',
      theme: 'dark',
      textColor: '#faf5ff',
      bgColor: '#581c87',
      borderColor: '#a855f7'
    },
    {
      name: 'Sunset Orange',
      theme: 'dark',
      textColor: '#fff7ed',
      bgColor: '#9a3412',
      borderColor: '#ea580c'
    }
  ];

  useEffect(() => {
    // Apply theme changes immediately
    localStorage.setItem('theme', theme);
    localStorage.setItem('textColor', textColor);
    localStorage.setItem('bgColor', bgColor);
    localStorage.setItem('borderColor', borderColor);
    
    // Update CSS variables
    document.documentElement.classList.remove('light', 'dark');
    document.documentElement.classList.add(theme);
    document.documentElement.style.setProperty('--text-color', textColor);
    document.documentElement.style.setProperty('--bg-color', bgColor);
    document.documentElement.style.setProperty('--border-color', borderColor);
  }, [theme, textColor, bgColor, borderColor]);

  const handlePresetApply = (preset: typeof themePresets[0]) => {
    setTheme(preset.theme);
    setTextColor(preset.textColor);
    setBgColor(preset.bgColor);
    setBorderColor(preset.borderColor);
  };

  const handleSave = () => {
    // Additional save operations if needed
    const notification = document.createElement('div');
    notification.className = 'fixed top-4 right-4 bg-green-500 text-white px-6 py-3 rounded-lg shadow-lg z-50';
    notification.textContent = 'Theme settings saved successfully!';
    document.body.appendChild(notification);
    setTimeout(() => document.body.removeChild(notification), 3000);
  };

  const handleResetThemes = () => {
    setTheme('light');
    setTextColor('#1e293b');
    setBgColor('#ffffff');
    setBorderColor('#e2e8f0');
  };

  // Live Preview Component
  const LivePreview = () => (
    <div className="space-y-4">
      <div 
        className="w-full rounded-2xl p-6 border-2 transition-all duration-300"
        style={{ 
          backgroundColor: bgColor, 
          color: textColor, 
          borderColor: borderColor 
        }}
      >
        <div className="flex items-center space-x-3 mb-4">
          <div 
            className="w-10 h-10 rounded-lg flex items-center justify-center"
            style={{ backgroundColor: borderColor + '40' }}
          >
            <PreviewIcon style={{ color: textColor }} />
          </div>
          <div>
            <h4 className="text-lg font-bold" style={{ color: textColor }}>Live Preview</h4>
            <p className="text-sm opacity-80" style={{ color: textColor }}>See your changes in real-time</p>
          </div>
        </div>
        
        <div className="space-y-3">
          <div 
            className="p-3 rounded-lg border"
            style={{ borderColor: borderColor + '60', backgroundColor: borderColor + '20' }}
          >
            <p className="font-medium" style={{ color: textColor }}>Sample Content</p>
            <p className="text-sm opacity-75" style={{ color: textColor }}>This is how your interface will appear</p>
          </div>
          
          <div className="flex space-x-2">
            <button 
              className="px-4 py-2 rounded-lg font-medium transition-all duration-200 hover:opacity-80"
              style={{ 
                backgroundColor: borderColor, 
                color: theme === 'dark' ? '#ffffff' : '#000000'
              }}
            >
              Primary Button
            </button>
            <button 
              className="px-4 py-2 rounded-lg font-medium border transition-all duration-200 hover:opacity-80"
              style={{ 
                borderColor: borderColor, 
                color: textColor,
                backgroundColor: 'transparent'
              }}
            >
              Secondary
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="space-y-8">
      {/* Header */}
      <motion.div 
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center"
      >
        <h2 className="text-3xl font-bold bg-gradient-to-r from-slate-800 via-blue-600 to-indigo-600 bg-clip-text text-transparent mb-2">
          Theme Customization
        </h2>
        <p className="text-slate-600 text-lg">
          Personalize your interface with colors and themes that match your style
        </p>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Controls Section */}
        <div className="space-y-6">
          {/* Dark Mode Toggle */}
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-gradient-to-br from-blue-50 to-indigo-100 rounded-2xl p-6 border border-blue-200/50"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <div className="p-3 bg-gradient-to-r from-blue-500 to-indigo-600 rounded-xl shadow-lg">
                  {theme === 'dark' ? 
                    <DarkModeIcon className="text-white" /> : 
                    <LightModeIcon className="text-white" />
                  }
                </div>
                <div>
                  <h3 className="text-lg font-bold text-slate-800">Theme Mode</h3>
                  <p className="text-slate-600 text-sm">Switch between light and dark themes</p>
                </div>
              </div>
              <div className="flex items-center space-x-3">
                <span className="text-sm font-medium text-slate-600">Light</span>
                <button
                  onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
                  className={`relative inline-flex h-8 w-16 items-center rounded-full transition-colors duration-300 ${
                    theme === 'dark' ? 'bg-blue-600' : 'bg-slate-300'
                  }`}
                >
                  <span
                    className={`inline-block h-6 w-6 transform rounded-full bg-white shadow-lg transition-transform duration-300 ${
                      theme === 'dark' ? 'translate-x-9' : 'translate-x-1'
                    }`}
                  />
                </button>
                <span className="text-sm font-medium text-slate-600">Dark</span>
              </div>
            </div>
          </motion.div>

          {/* Color Pickers */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Text Color */}
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="bg-gradient-to-br from-emerald-50 to-teal-100 rounded-2xl p-4 border border-emerald-200/50"
            >
              <div className="flex items-center space-x-2 mb-3">
                <ColorLensIcon className="text-emerald-600" />
                <h4 className="font-bold text-emerald-800">Text Color</h4>
              </div>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div 
                    className="w-8 h-8 rounded-lg border-2 border-white shadow-sm"
                    style={{ backgroundColor: textColor }}
                  ></div>
                  <span className="text-xs font-mono text-emerald-700 bg-emerald-100 px-2 py-1 rounded">
                    {textColor}
                  </span>
                </div>
                <input
                  type="color"
                  value={textColor}
                  onChange={(e) => setTextColor(e.target.value)}
                  className="w-full h-10 rounded-lg cursor-pointer border-2 border-emerald-200 focus:border-emerald-400 transition-colors"
                />
              </div>
            </motion.div>

            {/* Background Color */}
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="bg-gradient-to-br from-purple-50 to-pink-100 rounded-2xl p-4 border border-purple-200/50"
            >
              <div className="flex items-center space-x-2 mb-3">
                <FormatColorFillIcon className="text-purple-600" />
                <h4 className="font-bold text-purple-800">Background</h4>
              </div>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div 
                    className="w-8 h-8 rounded-lg border-2 border-white shadow-sm"
                    style={{ backgroundColor: bgColor }}
                  ></div>
                  <span className="text-xs font-mono text-purple-700 bg-purple-100 px-2 py-1 rounded">
                    {bgColor}
                  </span>
                </div>
                <input
                  type="color"
                  value={bgColor}
                  onChange={(e) => setBgColor(e.target.value)}
                  className="w-full h-10 rounded-lg cursor-pointer border-2 border-purple-200 focus:border-purple-400 transition-colors"
                />
              </div>
            </motion.div>

            {/* Border Color */}
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="bg-gradient-to-br from-orange-50 to-amber-100 rounded-2xl p-4 border border-orange-200/50"
            >
              <div className="flex items-center space-x-2 mb-3">
                <PaletteIcon className="text-orange-600" />
                <h4 className="font-bold text-orange-800">Borders</h4>
              </div>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div 
                    className="w-8 h-8 rounded-lg border-2 border-white shadow-sm"
                    style={{ backgroundColor: borderColor }}
                  ></div>
                  <span className="text-xs font-mono text-orange-700 bg-orange-100 px-2 py-1 rounded">
                    {borderColor}
                  </span>
                </div>
                <input
                  type="color"
                  value={borderColor}
                  onChange={(e) => setBorderColor(e.target.value)}
                  className="w-full h-10 rounded-lg cursor-pointer border-2 border-orange-200 focus:border-orange-400 transition-colors"
                />
              </div>
            </motion.div>
          </div>

          {/* Theme Presets */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="bg-gradient-to-br from-slate-50 to-blue-100 rounded-2xl p-6 border border-slate-200/50"
          >
            <div className="flex items-center space-x-2 mb-4">
              <AutoAwesomeIcon className="text-slate-600" />
              <h4 className="font-bold text-slate-800">Quick Presets</h4>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              {themePresets.map((preset, index) => (
                <button
                  key={index}
                  onClick={() => handlePresetApply(preset)}
                  className="group p-3 rounded-xl border-2 border-transparent hover:border-blue-300 transition-all duration-200 hover:shadow-md"
                  style={{ backgroundColor: preset.bgColor + '20' }}
                >
                  <div className="flex items-center space-x-2 mb-2">
                    <div 
                      className="w-4 h-4 rounded-full border border-white"
                      style={{ backgroundColor: preset.textColor }}
                    ></div>
                    <div 
                      className="w-4 h-4 rounded-full border border-white"
                      style={{ backgroundColor: preset.bgColor }}
                    ></div>
                    <div 
                      className="w-4 h-4 rounded-full border border-white"
                      style={{ backgroundColor: preset.borderColor }}
                    ></div>
                  </div>
                  <p className="text-xs font-medium text-slate-700 group-hover:text-blue-700 transition-colors">
                    {preset.name}
                  </p>
                </button>
              ))}
            </div>
          </motion.div>
        </div>

        {/* Live Preview Section */}
        <motion.div 
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.6 }}
          className="space-y-6"
        >
          <div className="bg-gradient-to-br from-indigo-50 to-purple-100 rounded-2xl p-6 border border-indigo-200/50">
            <div className="flex items-center space-x-2 mb-4">
              <PreviewIcon className="text-indigo-600" />
              <h4 className="font-bold text-indigo-800">Live Preview</h4>
            </div>
            <LivePreview />
          </div>
        </motion.div>
      </div>

      {/* Action Buttons */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.7 }}
        className="flex flex-col sm:flex-row gap-4 justify-between pt-6 border-t border-slate-200"
      >
        <button
          onClick={handleResetThemes}
          className="flex items-center space-x-2 px-6 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium rounded-xl transition-all duration-200 hover:shadow-md"
        >
          <RestartAltIcon />
          <span>Reset to Default</span>
        </button>
        
        <button
          onClick={handleSave}
          className="flex items-center space-x-2 px-6 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-medium rounded-xl shadow-lg hover:shadow-xl transition-all duration-200"
        >
          <SaveIcon />
          <span>Save Changes</span>
        </button>
      </motion.div>
    </div>
  );
};

export default Appearance;