import React from 'react';
import dayjs from 'dayjs';
import { Trash2 } from 'lucide-react';
import { Employee } from '../../../types/employee';
import { DraftAssignment } from './types';

interface DraftTableProps {
  rows: DraftAssignment[];
  employees: Employee[];
  onChangeEmployee: (index: number, name: string) => void;
  onRemove: (index: number) => void;
}

const DraftTable: React.FC<DraftTableProps> = ({ rows, employees, onChangeEmployee, onRemove }) => {
  const activeEmployees = employees.filter(e => e.employmentStatus === 'Active');

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="text-left text-gray-500 dark:text-gray-400 border-b border-gray-100 dark:border-gray-700">
            <th className="py-2 pr-4 font-medium">Date</th>
            <th className="py-2 pr-4 font-medium">Time</th>
            <th className="py-2 pr-4 font-medium">Position</th>
            <th className="py-2 pr-4 font-medium">Employee</th>
            <th className="py-2 pr-4 font-medium">Why</th>
            <th className="py-2 font-medium"></th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={i} className="border-b border-gray-50 dark:border-gray-700/50">
              <td className="py-2 pr-4 text-gray-900 dark:text-white">{dayjs(row.date).format('ddd, MMM D')}</td>
              <td className="py-2 pr-4 text-gray-700 dark:text-gray-300">{row.time}-{row.timeEnd}</td>
              <td className="py-2 pr-4 text-gray-700 dark:text-gray-300">{row.position || '-'}</td>
              <td className="py-2 pr-4">
                <select
                  value={row.employee}
                  onChange={e => onChangeEmployee(i, e.target.value)}
                  className="rounded-lg border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 px-2 py-1.5 text-gray-900 dark:text-white"
                >
                  <option value="">Skip</option>
                  {activeEmployees.map(emp => (
                    <option key={emp._id} value={emp.name}>{emp.name}</option>
                  ))}
                </select>
              </td>
              <td className="py-2 pr-4 text-gray-500 dark:text-gray-400">{row.reasons.join(', ')}</td>
              <td className="py-2">
                <button onClick={() => onRemove(i)} className="p-1 text-gray-400 hover:text-red-500">
                  <Trash2 className="w-4 h-4" />
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default DraftTable;
