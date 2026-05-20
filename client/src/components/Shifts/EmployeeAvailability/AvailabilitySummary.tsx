import React from 'react';
import { EmployeeAvailability as AvailabilityType } from '../context/GlobalContext';

const calculateTotalHours = (entries: AvailabilityType[]) => {
  const availableDays = entries.filter(a => a.isAvailable);
  if (availableDays.length === 0) return 0;

  const totalMinutes = availableDays.reduce((total, day) => {
    const start = new Date(`2000-01-01 ${day.startTime}`);
    const end = new Date(`2000-01-01 ${day.endTime}`);
    return total + (end.getTime() - start.getTime()) / (1000 * 60);
  }, 0);

  return Math.round(totalMinutes / 60);
};

interface Props {
  entries: AvailabilityType[];
}

const AvailabilitySummary = ({ entries }: Props) => {
  const availableCount = entries.filter(a => a.isAvailable).length;
  const unavailableCount = entries.filter(a => !a.isAvailable).length;
  const totalHours = calculateTotalHours(entries);
  const availabilityRate = Math.round((availableCount / 7) * 100);

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 p-6">
      <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Availability Summary</h3>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
        <div>
          <div className="text-2xl font-bold text-green-600 dark:text-green-400">{availableCount}</div>
          <div className="text-sm text-gray-600 dark:text-gray-400">Available Days</div>
        </div>
        <div>
          <div className="text-2xl font-bold text-red-600 dark:text-red-400">{unavailableCount}</div>
          <div className="text-sm text-gray-600 dark:text-gray-400">Unavailable Days</div>
        </div>
        <div>
          <div className="text-2xl font-bold text-black dark:text-white">{totalHours}h</div>
          <div className="text-sm text-gray-600 dark:text-gray-400">Total Hours/Week</div>
        </div>
        <div>
          <div className="text-2xl font-bold text-gray-600 dark:text-gray-400">{availabilityRate}%</div>
          <div className="text-sm text-gray-600 dark:text-gray-400">Availability Rate</div>
        </div>
      </div>
    </div>
  );
};

export default AvailabilitySummary;
