import React, { useState } from 'react';
import Appearance from './Appearance';
import DeleteAccount from './DeleteAccount';

const Setting = () => {
  const [activeTab, setActiveTab] = useState('appearance');

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 to-gray-800">
      {/* Navigation Bar */}
      <div className="border-b border-gray-700">
        <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex space-x-8 py-4">
            <button
              onClick={() => setActiveTab('appearance')}
              className={`flex items-center space-x-2 px-3 py-2 rounded-lg transition-colors ${
                activeTab === 'appearance'
                  ? 'bg-blue-600 text-white'
                  : 'text-gray-300 hover:bg-gray-700'
              }`}
            >
              <span className="flex items-center justify-center w-6 h-6 rounded-full bg-opacity-50 text-sm font-medium bg-gray-700">
                1
              </span>
              <span>Appearance</span>
            </button>
            <button
              onClick={() => setActiveTab('delete')}
              className={`flex items-center space-x-2 px-3 py-2 rounded-lg transition-colors ${
                activeTab === 'delete'
                  ? 'bg-blue-600 text-white'
                  : 'text-gray-300 hover:bg-gray-700'
              }`}
            >
              <span className="flex items-center justify-center w-6 h-6 rounded-full bg-opacity-50 text-sm font-medium bg-gray-700">
                2
              </span>
              <span>Delete Account</span>
            </button>
          </div>
        </nav>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {activeTab === 'appearance' ? <Appearance /> : <DeleteAccount />}
      </div>
    </div>
  );
};

export default Setting;
