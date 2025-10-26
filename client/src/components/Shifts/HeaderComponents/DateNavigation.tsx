import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface DateNavigationProps {
  dateDisplay: string;
  onPrevious: () => void;
  onNext: () => void;
  onToday: () => void;
}

const DateNavigation: React.FC<DateNavigationProps> = ({
  dateDisplay,
  onPrevious,
  onNext,
  onToday
}) => {
  return (
    <div className="flex items-center space-x-8">
      <div className="flex items-center bg-gray-50/80 dark:bg-gray-900/80 rounded-2xl p-1">
        <button
          onClick={onPrevious}
          className="p-3 hover:bg-white dark:hover:bg-gray-800 hover:shadow-sm rounded-xl transition-all duration-200"
        >
          <ChevronLeft className="w-5 h-5 text-gray-600 dark:text-gray-400" />
        </button>
        <button
          onClick={onNext}
          className="p-3 hover:bg-white dark:hover:bg-gray-800 hover:shadow-sm rounded-xl transition-all duration-200"
        >
          <ChevronRight className="w-5 h-5 text-gray-600 dark:text-gray-400" />
        </button>
      </div>

      <div className="flex items-center space-x-5">
        <h2 className="text-3xl font-semibold text-gray-900 dark:text-white tracking-tight">
          {dateDisplay}
        </h2>
        <button
          onClick={onToday}
          className="px-4 py-2 text-sm text-gray-500 dark:text-gray-400 hover:text-black dark:hover:text-white hover:bg-gray-50/80 dark:hover:bg-gray-900/80 rounded-xl transition-all duration-200 font-semibold tracking-tight"
        >
          Today
        </button>
      </div>
    </div>
  );
};

export default DateNavigation;
