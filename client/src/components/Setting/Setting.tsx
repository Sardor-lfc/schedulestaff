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
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-black" style={{ backgroundColor: 'var(--bg-color)', color: 'var(--text-color)' }}>
      {/* Decorative Background Elements */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden z-0 opacity-30">
        <div className="absolute -top-40 -left-40 w-80 h-80 bg-purple-700 rounded-full filter blur-3xl"></div>
        <div className="absolute top-1/2 -right-20 w-60 h-60 bg-blue-600 rounded-full filter blur-3xl"></div>
        <div className="absolute -bottom-40 left-1/3 w-80 h-80 bg-pink-600 rounded-full filter blur-3xl"></div>
      </div>

      <div className="relative z-10">
        {/* Header */}
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="border-b border-white/10 backdrop-blur-lg"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <div className="flex items-center gap-6">
              <div className="relative">
                <div className="absolute inset-0 bg-blue-500 rounded-2xl blur-lg opacity-70"></div>
                <div className="relative p-4 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-2xl shadow-lg">
                  <Settings className="text-white text-3xl" />
                </div>
              </div>
              <div>
                <h1 className="text-4xl font-bold bg-gradient-to-r from-white via-blue-200 to-indigo-200 bg-clip-text text-transparent drop-shadow-sm">
                  Settings
                </h1>
                <p className="text-blue-300 mt-1 text-lg font-light tracking-wide">Customize your experience</p>
              </div>
            </div>
          </div>
        </motion.div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="flex flex-col lg:flex-row gap-10">
            {/* Sidebar Navigation */}
            <motion.div 
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.1 }}
              className="lg:w-72"
            >
              <div className="bg-gray-900/40 rounded-3xl backdrop-blur-xl border border-white/10 shadow-2xl overflow-hidden">
                <div className="px-3 py-6">
                  {menuItems.map((item) => (
                    <motion.button
                      key={item.id}
                      onClick={() => setActiveTab(item.id)}
                      className={`w-full group mb-3 last:mb-0 ${
                        activeTab === item.id 
                          ? 'bg-gradient-to-r from-blue-600 to-indigo-500 text-white' 
                          : 'text-gray-300 hover:bg-white/5'
                      } rounded-2xl transition-all duration-300 ease-in-out`}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                    >
                      <div className="flex items-center p-4">
                        <span className={`flex items-center justify-center w-12 h-12 rounded-xl ${
                          activeTab === item.id ? 'bg-white/20' : 'bg-black/20'
                        } text-sm font-mono font-bold`}>
                          {item.number}
                        </span>
                        <div className="ml-4 flex items-center">
                          {item.icon}
                          <span className="ml-3 font-medium">{item.label}</span>
                        </div>
                        <motion.div
                          initial={false}
                          animate={{ 
                            rotate: activeTab === item.id ? 90 : 0,
                            x: activeTab === item.id ? 5 : 0 
                          }}
                          transition={{ duration: 0.2 }}
                          className="ml-auto text-gray-400"
                        >
                          →
                        </motion.div>
                      </div>
                    </motion.button>
                  ))}
                </div>
                
                {/* Decorative element */}
                <div className="h-20 bg-gradient-to-r from-blue-600/20 to-purple-600/20 flex items-center justify-center">
                  <p className="text-white/50 text-xs tracking-widest">POWERED BY TAILWIND</p>
                </div>
              </div>
            </motion.div>

            {/* Main Content */}
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="flex-1"
            >
              <div className="bg-gray-900/40 rounded-3xl backdrop-blur-xl border border-white/10 shadow-2xl overflow-hidden">
                <div className="p-8">
                  {activeTab === 'appearance' ? <Appearance /> : <DeleteAccount />}
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Setting;
