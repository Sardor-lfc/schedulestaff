import React from 'react';
import { Clock } from 'lucide-react';
import dayjs from 'dayjs';

interface ConflictWarningProps {
  conflicts: any[];
}

const ConflictWarning: React.FC<ConflictWarningProps> = ({ conflicts }) => {
  if (conflicts.length === 0) return null;

  return (
    <div className="p-5 bg-gradient-to-r from-red-50/80 to-orange-50/40 border border-red-100/50 rounded-2xl">
      <div className="flex items-start space-x-4">
        <div className="flex items-center justify-center w-8 h-8 bg-red-500/10 rounded-xl mt-0.5">
          <span className="text-red-600 text-sm font-bold">!</span>
        </div>
        <div className="flex-1">
          <h4 className="text-red-800 font-semibold text-sm tracking-tight">Scheduling Conflicts Detected</h4>
          <ul className="text-red-700 text-sm mt-3 space-y-2">
            {conflicts.map((conflict, index) => (
              <li key={index} className="flex items-center space-x-2 p-2 bg-white/60 rounded-lg">
                <Clock className="w-4 h-4 text-red-500" />
                <span className="font-medium">
                  {dayjs(conflict.date).format('MMM DD')} • {conflict.time} - {conflict.timeEnd}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
};

export default ConflictWarning;