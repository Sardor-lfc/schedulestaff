import React from 'react';
import { Smartphone, ChevronLeft, ChevronRight } from 'lucide-react';
import LogRow from './LogRow';
import { SmsLog } from './types';
import { Skeleton } from '../ui/skeleton';

interface Props {
  logs: SmsLog[];
  loading: boolean;
  page: number;
  totalPages: number;
  onPageChange: (p: number) => void;
}

// same 12 column grid as a real row, so nothing shifts on load
function LogRowSkeleton() {
  return (
    <div className="grid grid-cols-2 md:grid-cols-12 gap-4 px-6 py-4 border-b border-gray-100 dark:border-gray-700">
      <Skeleton className="h-4 md:col-span-2" />
      <Skeleton className="h-4 md:col-span-2" />
      <Skeleton className="h-4 md:col-span-1" />
      <Skeleton className="h-4 md:col-span-3" />
      <Skeleton className="h-4 md:col-span-3" />
      <Skeleton className="h-4 md:col-span-1" />
    </div>
  );
}

function LogsTable({ logs, loading, page, totalPages, onPageChange }: Props) {
  if (loading) {
    return (
      <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden">
        <div className="hidden md:grid grid-cols-12 gap-4 px-6 py-3 bg-gray-50 dark:bg-gray-750 border-b border-gray-200 dark:border-gray-700 text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide">
          <div className="col-span-2">Time</div>
          <div className="col-span-2">From</div>
          <div className="col-span-1">Command</div>
          <div className="col-span-3">Message</div>
          <div className="col-span-3">Response</div>
          <div className="col-span-1">Status</div>
        </div>
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <LogRowSkeleton key={i} />
        ))}
      </div>
    );
  }

  if (logs.length === 0) {
    return (
      <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-12 text-center">
        <Smartphone className="w-12 h-12 text-gray-300 dark:text-gray-600 mx-auto mb-3" />
        <p className="text-gray-500 dark:text-gray-400 text-lg font-medium">No SMS messages yet</p>
        <p className="text-gray-400 dark:text-gray-500 text-sm mt-1">
          Messages will show up here when employees text in
        </p>
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden">
      {/* table header */}
      <div className="hidden md:grid grid-cols-12 gap-4 px-6 py-3 bg-gray-50 dark:bg-gray-750 border-b border-gray-200 dark:border-gray-700 text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide">
        <div className="col-span-2">Time</div>
        <div className="col-span-2">From</div>
        <div className="col-span-1">Command</div>
        <div className="col-span-3">Message</div>
        <div className="col-span-3">Response</div>
        <div className="col-span-1">Status</div>
      </div>

      {logs.map((log) => (
        <LogRow key={log._id} log={log} />
      ))}

      {/* pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between px-6 py-3 border-t border-gray-200 dark:border-gray-700">
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Page {page} of {totalPages}
          </p>
          <div className="flex gap-2">
            <button
              onClick={() => onPageChange(page - 1)}
              disabled={page <= 1}
              className="p-1.5 rounded-lg text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-700 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              onClick={() => onPageChange(page + 1)}
              disabled={page >= totalPages}
              className="p-1.5 rounded-lg text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-700 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default LogsTable;
