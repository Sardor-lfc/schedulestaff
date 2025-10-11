import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MessageCircle, Search, Users, Phone, Video, MoreVertical } from 'lucide-react';

// Header section with title, search, and action buttons
const ChatHeader = ({
  employees,
  selectedCount,
  showSearch,
  setShowSearch,
  searchQuery,
  setSearchQuery,
  isEmployeeSelectorOpen,
  setIsEmployeeSelectorOpen
}) => {
  return (
    <div className="relative bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 px-6 py-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-blue-600 flex items-center justify-center">
            <MessageCircle className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-lg font-semibold text-gray-900 dark:text-white">
              Team Chat
            </h1>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              {employees.length} members • {selectedCount} selected
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowSearch(!showSearch)}
            className={`p-2 rounded-lg transition ${
              showSearch
                ? 'bg-blue-100 dark:bg-blue-900/30 text-blue-600'
                : 'hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-600 dark:text-gray-400'
            }`}
          >
            <Search className="w-5 h-5" />
          </button>

          <button
            onClick={() => setIsEmployeeSelectorOpen(!isEmployeeSelectorOpen)}
            className="relative p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition"
            title="Select recipients"
          >
            <Users className="w-5 h-5 text-gray-600 dark:text-gray-400" />
            {selectedCount > 0 && (
              <div className="absolute -top-1 -right-1 bg-blue-600 text-white text-xs w-5 h-5 rounded-full flex items-center justify-center">
                {selectedCount}
              </div>
            )}
          </button>

          <button className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition">
            <Phone className="w-5 h-5 text-gray-600 dark:text-gray-400" />
          </button>

          <button className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition">
            <Video className="w-5 h-5 text-gray-600 dark:text-gray-400" />
          </button>

          <button className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition">
            <MoreVertical className="w-5 h-5 text-gray-600 dark:text-gray-400" />
          </button>
        </div>
      </div>

      {/* Search Bar */}
      <AnimatePresence>
        {showSearch && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="mt-3"
          >
            <input
              type="text"
              placeholder="Search messages..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full px-4 py-2 text-sm border border-gray-200 dark:border-gray-600 rounded-lg bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default ChatHeader;
