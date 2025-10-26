import React from 'react';
import { Calendar, Clock } from 'lucide-react';

interface DateTimeSelectorProps {
  eventDate: string;
  time: string;
  timeEnd: string;
  onDateChange: (date: string) => void;
  onTimeChange: (time: string) => void;
  onTimeEndChange: (timeEnd: string) => void;
}

const DateTimeSelector: React.FC<DateTimeSelectorProps> = ({
  eventDate,
  time,
  timeEnd,
  onDateChange,
  onTimeChange,
  onTimeEndChange
}) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      <div className="space-y-4">
        <label className="flex items-center space-x-3 text-sm font-semibold text-gray-900 dark:text-white tracking-tight">
          <div className="w-5 h-5 bg-black/10 dark:bg-white/10 rounded-lg flex items-center justify-center">
            <Calendar className="w-3 h-3 text-black dark:text-white" />
          </div>
          <span>Date</span>
        </label>
        <input
          type="date"
          value={eventDate}
          onChange={(e) => onDateChange(e.target.value)}
          required
          className="w-full px-5 py-4 bg-gray-50/50 dark:bg-gray-900/50 border border-gray-200/50 dark:border-gray-700/50 rounded-2xl focus:outline-none focus:ring-2 focus:ring-black/20 dark:focus:ring-blue-400/20 focus:border-black dark:focus:border-blue-400 focus:bg-white dark:focus:bg-gray-800 text-sm font-medium transition-all duration-200 text-gray-900 dark:text-white"
        />
      </div>

      <div className="space-y-4">
        <label className="flex items-center space-x-3 text-sm font-semibold text-gray-900 dark:text-white tracking-tight">
          <div className="w-5 h-5 bg-black/10 dark:bg-white/10 rounded-lg flex items-center justify-center">
            <Clock className="w-3 h-3 text-black dark:text-white" />
          </div>
          <span>Start Time</span>
        </label>
        <input
          type="time"
          value={time}
          onChange={(e) => onTimeChange(e.target.value)}
          required
          className="w-full px-5 py-4 bg-gray-50/50 dark:bg-gray-900/50 border border-gray-200/50 dark:border-gray-700/50 rounded-2xl focus:outline-none focus:ring-2 focus:ring-black/20 dark:focus:ring-blue-400/20 focus:border-black dark:focus:border-blue-400 focus:bg-white dark:focus:bg-gray-800 text-sm font-medium transition-all duration-200 text-gray-900 dark:text-white"
        />
      </div>

      <div className="space-y-4">
        <label className="flex items-center space-x-3 text-sm font-semibold text-gray-900 dark:text-white tracking-tight">
          <div className="w-5 h-5 bg-black/10 dark:bg-white/10 rounded-lg flex items-center justify-center">
            <Clock className="w-3 h-3 text-black dark:text-white" />
          </div>
          <span>End Time</span>
        </label>
        <input
          type="time"
          value={timeEnd}
          onChange={(e) => onTimeEndChange(e.target.value)}
          required
          className="w-full px-5 py-4 bg-gray-50/50 dark:bg-gray-900/50 border border-gray-200/50 dark:border-gray-700/50 rounded-2xl focus:outline-none focus:ring-2 focus:ring-black/20 dark:focus:ring-blue-400/20 focus:border-black dark:focus:border-blue-400 focus:bg-white dark:focus:bg-gray-800 text-sm font-medium transition-all duration-200 text-gray-900 dark:text-white"
        />
      </div>
    </div>
  );
};

export default DateTimeSelector;
