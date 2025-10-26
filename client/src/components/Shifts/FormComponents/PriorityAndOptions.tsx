import React from 'react';
import { ChevronDown } from 'lucide-react';

interface PriorityAndOptionsProps {
  priority: 'low' | 'medium' | 'high';
  isRecurring: boolean;
  onPriorityChange: (priority: 'low' | 'medium' | 'high') => void;
  onRecurringChange: (isRecurring: boolean) => void;
}

const PriorityAndOptions: React.FC<PriorityAndOptionsProps> = ({
  priority,
  isRecurring,
  onPriorityChange,
  onRecurringChange
}) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      <div className="space-y-4">
        <label className="block text-sm font-semibold text-gray-900 dark:text-white tracking-tight">
          Shift Priority
        </label>
        <div className="relative">
          <select
            value={priority}
            onChange={(e) => onPriorityChange(e.target.value as 'low' | 'medium' | 'high')}
            className="w-full px-5 py-4 bg-gray-50/50 dark:bg-gray-900/50 border border-gray-200/50 dark:border-gray-700/50 rounded-2xl focus:outline-none focus:ring-2 focus:ring-black/20 dark:focus:ring-blue-400/20 focus:border-black dark:focus:border-blue-400 focus:bg-white dark:focus:bg-gray-800 text-sm font-medium appearance-none transition-all duration-200 text-gray-900 dark:text-white"
          >
            <option value="low">Low Priority</option>
            <option value="medium">Medium Priority</option>
            <option value="high">High Priority</option>
          </select>
          <ChevronDown className="absolute right-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400 pointer-events-none" />
        </div>
      </div>

      <div className="space-y-4">
        <label className="block text-sm font-semibold text-gray-900 dark:text-white tracking-tight">
          Scheduling Options
        </label>
        <div className="flex items-center p-4 bg-gray-50/50 dark:bg-gray-900/50 rounded-2xl border border-gray-200/50 dark:border-gray-700/50">
          <input
            type="checkbox"
            id="isRecurring"
            checked={isRecurring}
            onChange={(e) => onRecurringChange(e.target.checked)}
            className="w-5 h-5 text-black dark:text-blue-500 bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-600 rounded-lg focus:ring-black dark:focus:ring-blue-400 focus:ring-2 transition-all duration-200"
          />
          <label htmlFor="isRecurring" className="ml-4 text-sm font-medium text-gray-700 dark:text-gray-300">
            Make this a recurring shift
          </label>
        </div>
      </div>
    </div>
  );
};

export default PriorityAndOptions;
