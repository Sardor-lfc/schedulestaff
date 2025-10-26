import React from 'react';
import { Grid3X3, CalendarDays, Calendar } from 'lucide-react';

interface ViewSelectorProps {
  calendarView: 'month' | 'week' | 'day';
  onViewChange: (view: 'month' | 'week' | 'day') => void;
}

const ViewSelector: React.FC<ViewSelectorProps> = ({ calendarView, onViewChange }) => {
  return (
    <div className="flex items-center bg-gray-50/80 dark:bg-gray-900/80 rounded-2xl p-1">
      <button
        onClick={() => onViewChange('month')}
        className={`inline-flex items-center px-5 py-2.5 text-sm font-semibold rounded-xl transition-all duration-200 ${
          calendarView === 'month'
            ? 'bg-white dark:bg-gray-800 text-black dark:text-white shadow-sm'
            : 'text-gray-500 dark:text-gray-400 hover:text-black dark:hover:text-white'
        }`}
      >
        <Grid3X3 className="w-4 h-4 mr-2.5" />
        Month
      </button>
      <button
        onClick={() => onViewChange('week')}
        className={`inline-flex items-center px-5 py-2.5 text-sm font-semibold rounded-xl transition-all duration-200 ${
          calendarView === 'week'
            ? 'bg-white dark:bg-gray-800 text-black dark:text-white shadow-sm'
            : 'text-gray-500 dark:text-gray-400 hover:text-black dark:hover:text-white'
        }`}
      >
        <CalendarDays className="w-4 h-4 mr-2.5" />
        Week
      </button>
      <button
        onClick={() => onViewChange('day')}
        className={`inline-flex items-center px-5 py-2.5 text-sm font-semibold rounded-xl transition-all duration-200 ${
          calendarView === 'day'
            ? 'bg-white dark:bg-gray-800 text-black dark:text-white shadow-sm'
            : 'text-gray-500 dark:text-gray-400 hover:text-black dark:hover:text-white'
        }`}
      >
        <Calendar className="w-4 h-4 mr-2.5" />
        Day
      </button>
    </div>
  );
};

export default ViewSelector;
