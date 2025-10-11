import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Briefcase, Calendar, Clock } from 'lucide-react';
import { getInitials, getAvatarColor } from './avatarHelpers';

// Modal for viewing detailed employee information
const EmployeeProfileModal = ({ employee, isOpen, onClose }) => {
  if (!isOpen || !employee) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"
        onClick={onClose}
      >
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.9, opacity: 0 }}
          onClick={(e) => e.stopPropagation()}
          className="bg-white dark:bg-gray-800 rounded-lg shadow-xl max-w-md w-full p-6"
        >
          <div className="flex items-start justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
              Employee Profile
            </h3>
            <button
              onClick={onClose}
              className="p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded"
            >
              <X className="w-5 h-5 text-gray-500" />
            </button>
          </div>

          <div className="flex items-center gap-4 mb-6">
            <div
              className="w-16 h-16 rounded-full flex items-center justify-center text-white text-xl font-medium"
              style={{ backgroundColor: getAvatarColor(employee.name) }}
            >
              {getInitials(employee.name)}
            </div>
            <div>
              <h4 className="text-xl font-semibold text-gray-900 dark:text-white">
                {employee.name}
              </h4>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                {employee.position}
              </p>
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex items-center gap-2 text-sm">
              <Briefcase className="w-4 h-4 text-gray-400" />
              <span className="text-gray-600 dark:text-gray-400">Department:</span>
              <span className="text-gray-900 dark:text-white font-medium">
                {employee.department || 'N/A'}
              </span>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <Calendar className="w-4 h-4 text-gray-400" />
              <span className="text-gray-600 dark:text-gray-400">Status:</span>
              <span className={`px-2 py-0.5 rounded text-xs font-medium ${
                employee.employmentStatus === 'Active'
                  ? 'bg-green-100 text-green-700 dark:bg-green-900/20 dark:text-green-400'
                  : 'bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-400'
              }`}>
                {employee.employmentStatus || 'N/A'}
              </span>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <Clock className="w-4 h-4 text-gray-400" />
              <span className="text-gray-600 dark:text-gray-400">Work Type:</span>
              <span className="text-gray-900 dark:text-white font-medium">
                {employee.workType || 'N/A'}
              </span>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

export default EmployeeProfileModal;
