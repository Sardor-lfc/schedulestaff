import React from 'react';
import { cn } from '../../lib/utils';

const range = (n: number) => Array.from({ length: n }, (_, i) => i);

// Pulsing grey block. Pass the width and height in className.
export function Skeleton({ className }: { className?: string }) {
  return (
    <div
      aria-hidden
      className={cn('animate-pulse rounded-md bg-gray-200 dark:bg-gray-700', className)}
    />
  );
}

interface TextProps {
  lines?: number;
  className?: string;
}

// Fake paragraph. Last line is shorter so it looks like real text.
export function SkeletonText({ lines = 3, className }: TextProps) {
  return (
    <div className={cn('space-y-2', className)}>
      {range(lines).map((i) => (
        <Skeleton key={i} className={cn('h-3.5', i === lines - 1 ? 'w-2/3' : 'w-full')} />
      ))}
    </div>
  );
}

// Stands in for the white cards used on nearly every page.
export function SkeletonCard({ lines = 2, className }: TextProps) {
  return (
    <div
      className={cn(
        'bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-5',
        className
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <Skeleton className="h-5 w-40" />
        <Skeleton className="h-5 w-20 rounded-full" />
      </div>
      <SkeletonText lines={lines} className="mt-4" />
    </div>
  );
}

export function SkeletonCardList({ count = 3, lines = 2 }: { count?: number; lines?: number }) {
  return (
    <div className="space-y-3">
      {range(count).map((i) => (
        <SkeletonCard key={i} lines={lines} />
      ))}
    </div>
  );
}

// Rows to drop inside a container that already has its own border.
export function SkeletonRows({ count = 5 }: { count?: number }) {
  return (
    <div className="divide-y divide-gray-100 dark:divide-gray-700">
      {range(count).map((i) => (
        <div key={i} className="flex items-center justify-between gap-4 p-4 sm:px-5">
          <div className="flex-1 space-y-2">
            <Skeleton className="h-4 w-1/3" />
            <Skeleton className="h-3 w-1/2" />
          </div>
          <Skeleton className="h-4 w-16" />
        </div>
      ))}
    </div>
  );
}

// Fake table body. Use the same column count as the real table or it will jump.
export function SkeletonTableRows({ rows = 5, columns = 4 }: { rows?: number; columns?: number }) {
  return (
    <>
      {range(rows).map((row) => (
        <tr key={row}>
          {range(columns).map((col) => (
            <td key={col} className="px-5 py-3">
              <Skeleton className={cn('h-4', col === 0 ? 'w-32' : 'w-16')} />
            </td>
          ))}
        </tr>
      ))}
    </>
  );
}

// The row of number tiles at the top of Swaps, SMS, Board and so on.
export function SkeletonStatTiles({ count = 4 }: { count?: number }) {
  return (
    <>
      {range(count).map((i) => (
        <div
          key={i}
          className="bg-white dark:bg-gray-800 rounded-xl p-4 border border-gray-200 dark:border-gray-700"
        >
          <Skeleton className="h-7 w-12" />
          <Skeleton className="h-3.5 w-24 mt-2" />
        </div>
      ))}
    </>
  );
}
