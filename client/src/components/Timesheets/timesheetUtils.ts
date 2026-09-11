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

export { weekOf, shiftWeek } from '../../utils/localDate';
