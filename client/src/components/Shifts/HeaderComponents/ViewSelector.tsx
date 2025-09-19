import React from 'react';
import { Grid3X3, CalendarDays, Calendar } from 'lucide-react';

interface ViewSelectorProps {
  calendarView: 'month' | 'week' | 'day';
  onViewChange: (view: 'month' | 'week' | 'day') => void;
}

const ViewSelector: React.FC<ViewSelectorProps> = ({ calendarView, onViewChange }) => {
  return (
    <div className="flex items-center bg-gray-50/80 rounded-2xl p-1">
      <button
        onClick={() => onViewChange('month')}
        className={`inline-flex items-center px-5 py-2.5 text-sm font-semibold rounded-xl transition-all duration-200 ${
          calendarView === 'month'
            ? 'bg-white text-black shadow-sm'
            : 'text-gray-500 hover:text-black'
        }`}
      >
        <Grid3X3 className="w-4 h-4 mr-2.5" />
        Month
      </button>
      <button
        onClick={() => onViewChange('week')}
        className={`inline-flex items-center px-5 py-2.5 text-sm font-semibold rounded-xl transition-all duration-200 ${
          calendarView === 'week'
            ? 'bg-white text-black shadow-sm'
            : 'text-gray-500 hover:text-black'
        }`}
      >
        <CalendarDays className="w-4 h-4 mr-2.5" />
        Week
      </button>
      <button
        onClick={() => onViewChange('day')}
        className={`inline-flex items-center px-5 py-2.5 text-sm font-semibold rounded-xl transition-all duration-200 ${
          calendarView === 'day'
            ? 'bg-white text-black shadow-sm'
            : 'text-gray-500 hover:text-black'
        }`}
      >
        <Calendar className="w-4 h-4 mr-2.5" />
        Day
      </button>
    </div>
  );
};

export default ViewSelector;