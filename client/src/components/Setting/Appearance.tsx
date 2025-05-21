import { useState, useEffect } from 'react';
import SettingsIcon from '@mui/icons-material/Settings';
import DarkModeIcon from '@mui/icons-material/DarkMode';
import SaveIcon from '@mui/icons-material/Save';
import { Button, Tooltip, TextField } from '@mui/material';
import { motion } from 'framer-motion';
import AccountCircleIcon from '@mui/icons-material/AccountCircle';
import { initializeTheme } from '../../utils/themeManager';
import RestartAltIcon from '@mui/icons-material/RestartAlt';
import FormatColorFillIcon from '@mui/icons-material/FormatColorFill';
import ColorLensIcon from '@mui/icons-material/ColorLens';
import PaletteIcon from '@mui/icons-material/Palette';

const Appearance = () => {
  const [theme, setTheme] = useState(() => localStorage.getItem('theme') || 'light');
  const [textColor, setTextColor] = useState(() => localStorage.getItem('textColor') || '#EEEEEE');
  const [bgColor, setBgColor] = useState(() => localStorage.getItem('bgColor') || '#1A1A1D');
  const [borderColor, setBorderColor] = useState(() => localStorage.getItem('borderColor') || '#536493');

  useEffect(() => {
    localStorage.setItem('theme', theme);
    localStorage.setItem('textColor', textColor);
    localStorage.setItem('bgColor', bgColor);
    localStorage.setItem('borderColor', borderColor);
    document.documentElement.classList.remove('light', 'dark');
    document.documentElement.classList.add(theme);
    document.documentElement.style.setProperty('--text-color', textColor);
    document.documentElement.style.setProperty('--bg-color', bgColor);
    document.documentElement.style.setProperty('--border-color', borderColor);
  }, [theme, textColor, bgColor, borderColor]);

  const handleSave = () => {
    alert('Settings saved successfully!');
  };

  const handleResetThemes = () => {
    setTheme('light');
    setTextColor('#EEEEEE');
    setBgColor('#1A1A1D');
    setBorderColor('#536493');
  };

  // Preview component that shows theme changes in real-time
  const ThemePreview = () => (
    <div className="preview-container p-4 rounded-2xl border-2" style={{ borderColor: borderColor }}>
      <div 
        className="w-full h-32 rounded-xl p-4 flex flex-col justify-between"
        style={{ backgroundColor: bgColor, color: textColor }}
      >
        <div>
          <h4 className="text-lg font-medium">Theme Preview</h4>
          <p className="text-sm opacity-80">This is how your theme will look</p>
        </div>
        <div className="flex justify-end">
          <div className="bg-opacity-30 px-3 py-1 rounded-lg text-sm" style={{ backgroundColor: borderColor }}>
            Sample Button
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="space-y-8">
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5 }}
      >
        <div className="flex flex-col sm:flex-row gap-6 mb-8">
          <div className="flex-1">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 rounded-lg bg-indigo-500/20">
                <PaletteIcon className="text-indigo-400" />
              </div>
              <h2 className="text-2xl font-semibold bg-gradient-to-r from-white to-indigo-200 bg-clip-text text-transparent">
                Theme Customization
              </h2>
            </div>
            <p className="text-gray-400 mb-4">
              Personalize your interface with colors that match your style and improve readability.
            </p>
            
            {/* Dark Mode Toggle */}
            <div className="flex items-center gap-4 p-4 bg-white/5 backdrop-blur-sm rounded-xl border border-white/10 mb-6">
              <DarkModeIcon className="text-blue-400" />
              <div className="flex-1">
                <h3 className="text-white font-medium">Dark Mode</h3>
                <p className="text-gray-400 text-sm">Switch between light and dark themes</p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={theme === 'dark'}
                  onChange={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
                  className="sr-only peer"
                />
                <div className="w-14 h-7 bg-gray-600 rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-6 after:w-6 after:transition-all peer-checked:bg-blue-500"></div>
              </label>
            </div>
          </div>
          
          {/* Preview Box */}
          <motion.div 
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="sm:w-64 flex-shrink-0"
          >
            <ThemePreview />
          </motion.div>
        </div>
      </motion.div>

      {/* Color Pickers Section */}
      <motion.div 
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.1, duration: 0.5 }}
        className="grid grid-cols-1 md:grid-cols-3 gap-6"
      >
        {/* Text Color Picker */}
        <div className="bg-gradient-to-br from-gray-800/50 to-gray-900/50 rounded-2xl overflow-hidden border border-white/10 shadow-lg">
          <div className="px-5 py-4 border-b border-white/5 flex items-center gap-2">
            <ColorLensIcon className="text-blue-400" />
            <h3 className="font-medium text-white">Text Color</h3>
          </div>
          <div className="p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div className="w-10 h-10 rounded-lg" style={{ backgroundColor: textColor }}></div>
              <div className="bg-black/30 px-3 py-1.5 rounded-lg">
                <span className="font-mono text-sm text-gray-300">{textColor}</span>
              </div>
            </div>
            <input
              type="color"
              value={textColor}
              onChange={(e) => setTextColor(e.target.value)}
              className="w-full h-12 rounded-lg cursor-pointer bg-transparent border-2 border-white/10 focus:border-blue-500 transition-all"
            />
          </div>
        </div>

        {/* Background Color Picker */}
        <div className="bg-gradient-to-br from-gray-800/50 to-gray-900/50 rounded-2xl overflow-hidden border border-white/10 shadow-lg">
          <div className="px-5 py-4 border-b border-white/5 flex items-center gap-2">
            <FormatColorFillIcon className="text-indigo-400" />
            <h3 className="font-medium text-white">Background</h3>
          </div>
          <div className="p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div className="w-10 h-10 rounded-lg" style={{ backgroundColor: bgColor }}></div>
              <div className="bg-black/30 px-3 py-1.5 rounded-lg">
                <span className="font-mono text-sm text-gray-300">{bgColor}</span>
              </div>
            </div>
            <input
              type="color"
              value={bgColor}
              onChange={(e) => setBgColor(e.target.value)}
              className="w-full h-12 rounded-lg cursor-pointer bg-transparent border-2 border-white/10 focus:border-blue-500 transition-all"
            />
          </div>
        </div>

        {/* Border Color Picker */}
        <div className="bg-gradient-to-br from-gray-800/50 to-gray-900/50 rounded-2xl overflow-hidden border border-white/10 shadow-lg">
          <div className="px-5 py-4 border-b border-white/5 flex items-center gap-2">
            <SettingsIcon className="text-purple-400" />
            <h3 className="font-medium text-white">Border Color</h3>
          </div>
          <div className="p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div className="w-10 h-10 rounded-lg" style={{ backgroundColor: borderColor }}></div>
              <div className="bg-black/30 px-3 py-1.5 rounded-lg">
                <span className="font-mono text-sm text-gray-300">{borderColor}</span>
              </div>
            </div>
            <input
              type="color"
              value={borderColor}
              onChange={(e) => setBorderColor(e.target.value)}
              className="w-full h-12 rounded-lg cursor-pointer bg-transparent border-2 border-white/10 focus:border-blue-500 transition-all"
            />
          </div>
        </div>
      </motion.div>

      {/* Action Buttons */}
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.2, duration: 0.5 }}
        className="flex flex-col sm:flex-row gap-4 justify-between pt-6 border-t border-white/10"
      >
        <Button
          variant="outlined"
          onClick={handleResetThemes}
          startIcon={<RestartAltIcon />}
          className="bg-white/5 border border-white/20 hover:bg-white/10 text-gray-200 px-6 py-2 rounded-xl"
        >
          Reset to Default
        </Button>
        
        <Button
          variant="contained"
          onClick={handleSave}
          startIcon={<SaveIcon />}
          className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white px-6 py-2 rounded-xl shadow-lg shadow-blue-500/20"
        >
          Save Changes
        </Button>
      </motion.div>
    </div>
  );
};

export default Appearance;