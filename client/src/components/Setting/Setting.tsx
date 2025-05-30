import React, { useState } from 'react';
import Appearance from './Appearance';
import DeleteAccount from './DeleteAccount';
import { Settings, Palette, DeleteOutline, DarkMode, ColorLens } from '@mui/icons-material';
import { motion } from 'framer-motion';

const Setting = () => {
  const [activeTab, setActiveTab] = useState('appearance');

  const menuItems = [
    { 
      id: 'appearance', 
      icon: <Palette />, 
      label: 'Theme & Appearance', 
      description: 'Customize colors, dark mode, and visual preferences',
      gradient: 'from-blue-500 to-indigo-600',
      bgGradient: 'from-blue-50 to-indigo-100'
    },
    { 
      id: 'delete', 
      icon: <DeleteOutline />, 
      label: 'Account Security', 
      description: 'Manage account deletion and security settings',
      gradient: 'from-red-500 to-pink-600',
      bgGradient: 'from-red-50 to-pink-100'
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100">
      {/* Floating background elements */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-gradient-to-br from-blue-400/20 to-purple-600/20 rounded-full blur-3xl"></div>
        <div className="absolute top-40 -left-20 w-60 h-60 bg-gradient-to-br from-emerald-400/20 to-blue-500/20 rounded-full blur-3xl"></div>
        <div className="absolute bottom-20 right-20 w-40 h-40 bg-gradient-to-br from-pink-400/20 to-red-500/20 rounded-full blur-3xl"></div>
      </div>

      <div className="relative z-10">
        {/* Header */}
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white/80 backdrop-blur-xl border-b border-white/50 shadow-lg"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <div className="flex items-center space-x-6">
              <div className="relative">
                <div className="absolute inset-0 bg-gradient-to-r from-blue-500 to-indigo-600 rounded-3xl blur-lg opacity-70"></div>
                <div className="relative p-4 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-3xl shadow-xl">
                  <Settings className="text-white text-3xl" />
                </div>
              </div>
              <div>
                <h1 className="text-4xl font-bold bg-gradient-to-r from-slate-800 via-blue-600 to-indigo-600 bg-clip-text text-transparent">
                  Settings
                </h1>
                <p className="text-slate-600 mt-2 text-lg">Customize your experience and preferences</p>
              </div>
            </div>
          </div>
        </motion.div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="flex flex-col lg:flex-row gap-8">
            {/* Sidebar Navigation */}
            <motion.div 
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.1 }}
              className="lg:w-80"
            >
              <div className="bg-white/70 backdrop-blur-xl rounded-3xl shadow-xl border border-white/50 overflow-hidden">
                <div className="p-6 border-b border-white/50">
                  <h3 className="text-xl font-bold text-slate-800 flex items-center space-x-2">
                    <ColorLens className="text-blue-600" />
                    <span>Configuration</span>
                  </h3>
                  <p className="text-slate-600 text-sm mt-1">Manage your account settings</p>
                </div>
                
                <div className="p-4 space-y-3">
                  {menuItems.map((item) => (
                    <motion.button
                      key={item.id}
                      onClick={() => setActiveTab(item.id)}
                      className={`w-full group transition-all duration-300 ease-in-out ${
                        activeTab === item.id 
                          ? 'bg-gradient-to-r from-blue-50 to-indigo-100 border-2 border-blue-200 shadow-lg' 
                          : 'hover:bg-white/60 hover:shadow-md border-2 border-transparent'
                      } rounded-2xl`}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                    >
                      <div className="p-4 text-left">
                        <div className="flex items-start space-x-4">
                          <div className={`p-3 rounded-xl bg-gradient-to-r ${item.gradient} shadow-lg group-hover:shadow-xl transition-shadow duration-300`}>
                            <span className="text-white">{item.icon}</span>
                          </div>
                          <div className="flex-1 min-w-0">
                            <h4 className={`font-semibold ${
                              activeTab === item.id ? 'text-blue-700' : 'text-slate-800'
                            } group-hover:text-blue-700 transition-colors duration-200`}>
                              {item.label}
                            </h4>
                            <p className="text-slate-600 text-sm mt-1 leading-relaxed">
                              {item.description}
                            </p>
                          </div>
                        </div>
                      </div>
                    </motion.button>
                  ))}
                </div>

                {/* Decorative Status */}
                <div className="p-6 border-t border-white/50 bg-gradient-to-r from-emerald-50 to-teal-100">
                  <div className="flex items-center space-x-3">
                    <div className="w-3 h-3 bg-emerald-500 rounded-full animate-pulse"></div>
                    <span className="text-emerald-700 text-sm font-medium">System Status: Online</span>
                  </div>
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
              <div className="bg-white/70 backdrop-blur-xl rounded-3xl shadow-xl border border-white/50 overflow-hidden min-h-[600px]">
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
