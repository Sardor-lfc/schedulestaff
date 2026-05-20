import React, { useState } from 'react';
import { Phone, Calendar, Clock } from 'lucide-react';
import { SmsLog } from './types';

const statusConfig: Record<string, { label: string; className: string }> = {
  success: { label: 'OK', className: 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400' },
  failed: { label: 'Fail', className: 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400' },
  unknown_number: { label: 'Unknown', className: 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-400' },
  parse_error: { label: 'Parse Err', className: 'bg-orange-100 dark:bg-orange-900/30 text-orange-700 dark:text-orange-400' },
  conflict: { label: 'Conflict', className: 'bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-400' },
  info: { label: 'Info', className: 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400' }
};

function LogRow({ log }: { log: SmsLog }) {
  const [expanded, setExpanded] = useState(false);

  const status = statusConfig[log.status] || statusConfig.failed;
  const time = new Date(log.createdAt).toLocaleString();

  return (
    <>
      <div
        onClick={() => setExpanded(!expanded)}
        className="grid grid-cols-1 md:grid-cols-12 gap-2 md:gap-4 px-6 py-4 border-b border-gray-100 dark:border-gray-700/50 hover:bg-gray-50 dark:hover:bg-gray-750 cursor-pointer transition-colors"
      >
        {/* mobile layout */}
        <div className="md:hidden space-y-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Phone className="w-4 h-4 text-gray-400" />
              <span className="text-sm font-medium text-gray-900 dark:text-white">
                {log.employeeName || log.phoneNumber}
              </span>
            </div>
            <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${status.className}`}>
              {status.label}
            </span>
          </div>
          <p className="text-sm text-gray-600 dark:text-gray-300 truncate">{log.messageBody}</p>
          <p className="text-xs text-gray-400 dark:text-gray-500">{time}</p>
        </div>

        {/* desktop layout */}
        <div className="hidden md:block col-span-2 text-sm text-gray-500 dark:text-gray-400">{time}</div>
        <div className="hidden md:block col-span-2">
          <p className="text-sm font-medium text-gray-900 dark:text-white truncate">{log.employeeName || 'Unknown'}</p>
          <p className="text-xs text-gray-400 dark:text-gray-500">{log.phoneNumber}</p>
        </div>
        <div className="hidden md:block col-span-1">
          <span className="text-xs font-mono bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 px-2 py-1 rounded">
            {log.parsedCommand || '?'}
          </span>
        </div>
        <div className="hidden md:block col-span-3 text-sm text-gray-600 dark:text-gray-300 truncate">
          {log.messageBody}
        </div>
        <div className="hidden md:block col-span-3 text-sm text-gray-500 dark:text-gray-400 truncate">
          {log.responseMessage}
        </div>
        <div className="hidden md:block col-span-1">
          <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${status.className}`}>
            {status.label}
          </span>
        </div>
      </div>

      {/* expanded details */}
      {expanded && (
        <div className="px-6 py-4 bg-gray-50 dark:bg-gray-800/50 border-b border-gray-200 dark:border-gray-700 space-y-3">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
            <div>
              <p className="text-gray-400 dark:text-gray-500 text-xs uppercase tracking-wide mb-1">Incoming Message</p>
              <p className="text-gray-900 dark:text-white">{log.messageBody}</p>
            </div>
            <div>
              <p className="text-gray-400 dark:text-gray-500 text-xs uppercase tracking-wide mb-1">Response Sent</p>
              <p className="text-gray-900 dark:text-white whitespace-pre-line">{log.responseMessage}</p>
            </div>
          </div>

          {(log.parsedDate || log.parsedTimeStart) && (
            <div className="flex flex-wrap gap-3 text-sm">
              {log.parsedDate && (
                <span className="flex items-center gap-1 text-gray-600 dark:text-gray-300">
                  <Calendar className="w-3.5 h-3.5" /> {log.parsedDate}
                </span>
              )}
              {log.parsedTimeStart && (
                <span className="flex items-center gap-1 text-gray-600 dark:text-gray-300">
                  <Clock className="w-3.5 h-3.5" /> {log.parsedTimeStart} - {log.parsedTimeEnd}
                </span>
              )}
            </div>
          )}

          {log.errorDetails && (
            <p className="text-sm text-red-600 dark:text-red-400">{log.errorDetails}</p>
          )}
        </div>
      )}
    </>
  );
}

export default LogRow;
