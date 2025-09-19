import React from 'react';

interface StatsDisplayProps {
  totalShifts: number;
  todayShifts: number;
}

const StatsDisplay: React.FC<StatsDisplayProps> = ({ totalShifts, todayShifts }) => {
  return (
    <div className="flex items-center space-x-10">
      <div className="flex items-center space-x-3">
        <div className="flex items-center justify-center w-6 h-6 bg-black rounded-xl">
          <div className="w-2 h-2 bg-white rounded-full"></div>
        </div>
        <div className="flex flex-col">
          <span className="text-lg font-semibold text-black">{totalShifts}</span>
          <span className="text-xs text-gray-500 font-medium uppercase tracking-wide">Total Shifts</span>
        </div>
      </div>
      <div className="flex items-center space-x-3">
        <div className="flex items-center justify-center w-6 h-6 bg-gray-400 rounded-xl">
          <div className="w-2 h-2 bg-white rounded-full"></div>
        </div>
        <div className="flex flex-col">
          <span className="text-lg font-semibold text-black">{todayShifts}</span>
          <span className="text-xs text-gray-500 font-medium uppercase tracking-wide">Today</span>
        </div>
      </div>
    </div>
  );
};

export default StatsDisplay;