import React from 'react';
import { ChevronDown } from 'lucide-react';

interface RecurringOptionsProps {
  isRecurring: boolean;
  recurringPattern: 'daily' | 'weekly' | 'monthly';
  recurringEndDate: string;
  eventDate: string;
  onPatternChange: (pattern: 'daily' | 'weekly' | 'monthly') => void;
  onEndDateChange: (endDate: string) => void;
}

const RecurringOptions: React.FC<RecurringOptionsProps> = ({
  isRecurring,
  recurringPattern,
  recurringEndDate,
  eventDate,
  onPatternChange,
  onEndDateChange
}) => {
  if (!isRecurring) return null;

  return (
    <div className="p-6 bg-gradient-to-r from-blue-50/30 to-indigo-50/20 border border-blue-100/50 rounded-2xl">
      <h4 className="text-sm font-semibold text-gray-900 mb-6 tracking-tight">Recurring Schedule Configuration</h4>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-4">
          <label className="block text-sm font-semibold text-gray-900 tracking-tight">Repeat Pattern</label>
          <div className="relative">
            <select
              value={recurringPattern}
              onChange={(e) => onPatternChange(e.target.value as 'daily' | 'weekly' | 'monthly')}
              className="w-full px-5 py-4 bg-white border border-gray-200/50 rounded-2xl focus:outline-none focus:ring-2 focus:ring-black/20 focus:border-black text-sm font-medium appearance-none transition-all duration-200"
            >
              <option value="daily">Daily</option>
              <option value="weekly">Weekly</option>
              <option value="monthly">Monthly</option>
            </select>
            <ChevronDown className="absolute right-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400 pointer-events-none" />
          </div>
        </div>
        <div className="space-y-4">
          <label className="block text-sm font-semibold text-gray-900 tracking-tight">End Date</label>
          <input
            type="date"
            value={recurringEndDate}
            onChange={(e) => onEndDateChange(e.target.value)}
            min={eventDate}
            className="w-full px-5 py-4 bg-white border border-gray-200/50 rounded-2xl focus:outline-none focus:ring-2 focus:ring-black/20 focus:border-black text-sm font-medium transition-all duration-200"
          />
        </div>
      </div>
    </div>
  );
};

export default RecurringOptions;