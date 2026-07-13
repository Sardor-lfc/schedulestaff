import { ApprovalStatus } from './types';

export function money(amount: number): string {
  return '$' + amount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

// "30m" reads better than "0.5h" for a break
export function breakLabel(minutes: number): string {
  if (!minutes) return '—';
  if (minutes < 60) return `${minutes}m`;
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return rest ? `${hours}h ${rest}m` : `${hours}h`;
}

export const statusBadge: Record<ApprovalStatus, string> = {
  pending: 'bg-yellow-50 dark:bg-yellow-900/20 text-yellow-700 dark:text-yellow-400',
  approved: 'bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400',
  rejected: 'bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-400'
};

// the sunday-to-saturday week a date falls in, same as the server works it out
export function weekOf(date: Date): { from: string; to: string } {
  const start = new Date(date);
  start.setDate(date.getDate() - date.getDay());
  const end = new Date(start);
  end.setDate(start.getDate() + 6);

  const fmt = (d: Date) => d.toISOString().split('T')[0];
  return { from: fmt(start), to: fmt(end) };
}

// jump forward or back a week from the one starting on `from`
export function shiftWeek(from: string, weeks: number): { from: string; to: string } {
  const [year, month, day] = from.split('-').map(Number);
  const anchor = new Date(year, month - 1, day + weeks * 7);
  return weekOf(anchor);
}
