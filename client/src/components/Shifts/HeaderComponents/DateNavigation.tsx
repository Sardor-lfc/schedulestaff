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
    <div className="flex flex-wrap items-center gap-3 sm:gap-6 lg:gap-8">
      <div className="flex items-center bg-gray-50/80 dark:bg-gray-900/80 rounded-xl p-1">
        <button
          onClick={onPrevious}
          className="p-2 sm:p-3 hover:bg-white dark:hover:bg-gray-800 hover:shadow-sm rounded-xl transition-all duration-200"
        >
          <ChevronLeft className="w-5 h-5 text-gray-600 dark:text-gray-400" />
        </button>
        <button
          onClick={onNext}
          className="p-2 sm:p-3 hover:bg-white dark:hover:bg-gray-800 hover:shadow-sm rounded-xl transition-all duration-200"
        >
          <ChevronRight className="w-5 h-5 text-gray-600 dark:text-gray-400" />
        </button>
      </div>

      <div className="flex items-center gap-3 sm:gap-5 min-w-0">
        <h2 className="text-lg sm:text-2xl lg:text-3xl font-semibold text-gray-900 dark:text-white tracking-tight truncate">
          {dateDisplay}
        </h2>
        <button
          onClick={onToday}
          className="px-3 sm:px-4 py-1.5 sm:py-2 text-sm text-gray-500 dark:text-gray-400 hover:text-black dark:hover:text-white hover:bg-gray-50/80 dark:hover:bg-gray-900/80 rounded-xl transition-all duration-200 font-semibold tracking-tight shrink-0"
        >
          Today
        </button>
      </div>
    </div>
  );
};

export default DateNavigation;
