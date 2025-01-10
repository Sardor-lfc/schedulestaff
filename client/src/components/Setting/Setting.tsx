import React, { useState } from 'react';
import Appearance from './Appearance';
import DeleteAccount from './DeleteAccount';
import { Settings, Palette, DeleteOutline } from '@mui/icons-material';
import { motion } from 'framer-motion';

const Setting = () => {
  const [activeTab, setActiveTab] = useState('appearance');

  const menuItems = [
    { id: 'appearance', icon: <Palette />, label: 'Appearance', number: '01' },
    { id: 'delete', icon: <DeleteOutline />, label: 'Delete Account', number: '02' }
  ];

  return (
    <div className="min-h-screen  " style={{ backgroundColor: 'var(--bg-color)', color: 'var(--text-color)' }}>
      {/* Header */}
      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="border-b border-gray-700/50 backdrop-blur-sm"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-blue-600 rounded-xl shadow-lg shadow-blue-500/30">
              <Settings className="text-white text-2xl" />
            </div>
            <div>
              <h1 className="text-3xl font-bold bg-gradient-to-r from-white to-gray-300 bg-clip-text text-transparent">
                Settings
              </h1>
              <p className="text-gray-400">Manage your preferences</p>
            </div>
          </div>
        </div>
      </motion.div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Sidebar Navigation */}
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="lg:w-64"
          >
            <div className="bg-gray-800/50 rounded-2xl backdrop-blur-sm border border-gray-700/50 shadow-xl">
              <nav className="p-4">
                {menuItems.map((item) => (
                  <button
                    key={item.id}
                    onClick={() => setActiveTab(item.id)}
                    className={`w-full group mb-2 last:mb-0 ${
                      activeTab === item.id 
                        ? 'bg-blue-600 text-white' 
                        : 'text-gray-300 hover:bg-gray-700/50'
                    } rounded-xl transition-all duration-200`}
                  >
                    <div className="flex items-center p-3">
                      <span className="flex items-center justify-center w-10 h-10 rounded-lg bg-black/20 text-sm font-mono">
                        {item.number}
                      </span>
                      <div className="ml-4 flex items-center">
                        {item.icon}
                        <span className="ml-3">{item.label}</span>
                      </div>
                      <motion.div
                        initial={false}
                        animate={{ rotate: activeTab === item.id ? 90 : 0 }}
                        className="ml-auto text-gray-400"
                      >
                        →
                      </motion.div>
                    </div>
                  </button>
                ))}
              </nav>
            </div>
          </motion.div>

          {/* Main Content */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex-1"
          >
            <div className="bg-gray-800/50 rounded-2xl backdrop-blur-sm border border-gray-700/50 shadow-xl p-6">
              {activeTab === 'appearance' ? <Appearance /> : <DeleteAccount />}
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default Setting;
