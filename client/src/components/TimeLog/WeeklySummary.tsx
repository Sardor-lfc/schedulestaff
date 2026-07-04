import React from 'react';
import { WeeklySummary } from './types';

interface Props {
  summary: WeeklySummary | null;
}

// bar colour: green if under target, red once they've gone over
function barColor(hours: number, target: number | null): string {
  if (target && hours > target) return '#dc2626';
  return '#2563eb';
}

const WeeklySummaryTable = ({ summary }: Props) => {
  if (!summary || summary.byEmployee.length === 0) {
    return (
      <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-8 text-center">
        <p className="text-gray-500 dark:text-gray-400">No hours logged this week yet</p>
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden">
      <div className="flex items-center justify-between px-5 py-4 border-b border-gray-200 dark:border-gray-700">
        <h3 className="font-semibold text-gray-900 dark:text-white">
          Weekly hours ({summary.week.start} to {summary.week.end})
        </h3>
        <span className="text-sm font-medium text-gray-500 dark:text-gray-400">
          {summary.totalHours}h total
        </span>
      </div>

      <div className="divide-y divide-gray-100 dark:divide-gray-700">
        {summary.byEmployee.map((row) => {
          // scale the bar against the target, or 40h when there's no target
          const scale = row.target || 40;
          const width = Math.min(100, (row.hours / scale) * 100);
          return (
            <div key={row.name} className="px-5 py-3">
              <div className="flex items-center justify-between mb-1.5">
                <div className="flex items-center gap-2">
                  <span className="font-medium text-gray-900 dark:text-white">{row.name}</span>
                  {row.workType && (
                    <span className="text-xs text-gray-400 dark:text-gray-500">{row.workType}</span>
                  )}
                  {row.openEntries > 0 && (
                    <span className="text-xs px-1.5 py-0.5 rounded bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-400">
                      on the clock
                    </span>
                  )}
                </div>
                <span className="text-sm font-semibold text-gray-900 dark:text-white">
                  {row.hours}h
                  {row.target ? <span className="text-gray-400 font-normal"> / {row.target}h</span> : null}
                </span>
              </div>
              <div className="h-2 bg-gray-100 dark:bg-gray-700 rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full transition-all"
                  style={{ width: `${width}%`, backgroundColor: barColor(row.hours, row.target) }}
                />
              </div>
              {row.overTarget > 0 && (
                <p className="text-xs text-red-600 dark:text-red-400 mt-1">
                  {row.overTarget}h over target
                </p>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default WeeklySummaryTable;
