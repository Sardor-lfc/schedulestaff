import React from 'react';
import dayjs from 'dayjs';
import { AlertTriangle } from 'lucide-react';
import { UnfilledSlot } from './types';

interface UnfilledListProps {
  slots: UnfilledSlot[];
}

const UnfilledList: React.FC<UnfilledListProps> = ({ slots }) => {
  if (slots.length === 0) return null;

  return (
    <div>
      <h4 className="text-sm font-semibold text-gray-900 dark:text-white mb-2">Couldn't fill</h4>
      <ul className="space-y-1 text-sm text-gray-600 dark:text-gray-400">
        {slots.map((u, i) => (
          <li key={i} className="flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 mt-0.5 text-amber-500 shrink-0" />
            <span>
              {dayjs(u.date).format('ddd, MMM D')} {u.time}-{u.timeEnd}
              {u.position ? ` (${u.position})` : ''} - {u.reason}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default UnfilledList;
