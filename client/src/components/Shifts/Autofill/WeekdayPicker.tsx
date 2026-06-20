import React from 'react';
import { WEEKDAYS } from './autofillUtils';

interface WeekdayPickerProps {
  selected: number[];
  onToggle: (day: number) => void;
}

const WeekdayPicker: React.FC<WeekdayPickerProps> = ({ selected, onToggle }) => (
  <div>
    <span className="text-sm text-gray-700 dark:text-gray-300">Days to fill</span>
    <div className="mt-2 flex flex-wrap gap-2">
      {WEEKDAYS.map((label, day) => (
        <button
          key={day}
          onClick={() => onToggle(day)}
          className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
            selected.includes(day)
              ? 'bg-black text-white dark:bg-gray-600'
              : 'bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-300'
          }`}
        >
          {label}
        </button>
      ))}
    </div>
  </div>
);

export default WeekdayPicker;
