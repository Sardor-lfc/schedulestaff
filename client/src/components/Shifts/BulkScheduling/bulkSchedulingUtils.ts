import dayjs from 'dayjs';
import { BulkShiftData } from './types';

export const exportShiftsToCSV = (shifts: BulkShiftData[]) => {
  if (shifts.length === 0) return;

  const headers = ['Employee', 'Company', 'Email', 'Date', 'Start Time', 'End Time', 'Priority', 'Notes'];
  const rows = shifts.map(s => [
    s.employee,
    s.company,
    s.email,
    s.date,
    s.startTime,
    s.endTime,
    s.priority,
    s.notes || ''
  ]);

  const csv = [
    headers.join(','),
    ...rows.map(row => row.map(field => `"${field}"`).join(','))
  ].join('\n');

  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  if (link.download === undefined) return;

  const url = URL.createObjectURL(blob);
  link.setAttribute('href', url);
  link.setAttribute('download', `bulk_shifts_${dayjs().format('YYYY-MM-DD')}.csv`);
  link.style.visibility = 'hidden';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};
