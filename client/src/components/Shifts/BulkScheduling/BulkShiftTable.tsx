import React from 'react';
import { ChevronDown, Trash2, Calendar, Plus } from 'lucide-react';
import { CalendarEvent } from '../context/GlobalContext';
import { Employee } from '../../../types/employee';
import { BulkShiftData } from './types';

interface Props {
  bulkShifts: BulkShiftData[];
  employees: Employee[];
  conflicts: { [key: number]: CalendarEvent[] };
  onAdd: () => void;
  onRemove: (index: number) => void;
  onUpdate: (index: number, field: keyof BulkShiftData, value: string) => void;
}

const BulkShiftTable = ({ bulkShifts, employees, conflicts, onAdd, onRemove, onUpdate }: Props) => {
  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-100 dark:border-gray-700 shadow-sm">
      <div className="p-6 border-b border-gray-100 dark:border-gray-700">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Manual Entry</h3>
            <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">Add individual shifts one by one</p>
          </div>
          <button
            onClick={onAdd}
            className="inline-flex items-center px-4 py-2.5 text-sm font-medium text-white bg-black hover:bg-gray-800 dark:bg-gray-700 dark:hover:bg-gray-600 rounded-xl transition-all duration-200"
          >
            <Plus className="w-4 h-4 mr-2" />
            Add Shift
          </button>
        </div>
      </div>

      {bulkShifts.length > 0 ? (
        <div className="p-4 sm:p-6">
          <div className="overflow-x-auto -mx-4 sm:mx-0">
            <table className="w-full min-w-[560px] sm:min-w-[640px]">
              <thead>
                <tr className="border-b border-gray-200 dark:border-gray-700">
                  <th className="text-left py-3 px-4 text-sm font-medium text-gray-700 dark:text-gray-300">Employee</th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-gray-700 dark:text-gray-300">Company</th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-gray-700 dark:text-gray-300">Date</th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-gray-700 dark:text-gray-300">Time</th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-gray-700 dark:text-gray-300">Priority</th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-gray-700 dark:text-gray-300">Status</th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-gray-700 dark:text-gray-300">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                {bulkShifts.map((shift, index) => {
                  const hasConflict = conflicts[index] && conflicts[index].length > 0;
                  return (
                    <tr key={index} className="hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
                      <td className="py-3 px-4">
                        <div className="relative">
                          <select
                            value={shift.employee}
                            onChange={(e) => onUpdate(index, 'employee', e.target.value)}
                            className="w-full px-3 py-2 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-black dark:focus:ring-blue-400 focus:border-black dark:focus:border-blue-400 text-sm text-gray-900 dark:text-white appearance-none min-w-[140px]"
                          >
                            <option value="">Select employee...</option>
                            {employees.map((employee) => (
                              <option key={employee._id} value={employee.name}>{employee.name}</option>
                            ))}
                          </select>
                          <ChevronDown className="absolute right-2 top-1/2 transform -translate-y-1/2 w-3 h-3 text-gray-400 pointer-events-none" />
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <input
                          type="text"
                          value={shift.company}
                          onChange={(e) => onUpdate(index, 'company', e.target.value)}
                          className="w-full px-3 py-2 text-sm border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-900 text-gray-900 dark:text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-black dark:focus:ring-blue-400 focus:border-black dark:focus:border-blue-400 placeholder-gray-500 dark:placeholder-gray-400"
                          placeholder="Company"
                        />
                      </td>
                      <td className="py-3 px-4">
                        <input
                          type="date"
                          value={shift.date}
                          onChange={(e) => onUpdate(index, 'date', e.target.value)}
                          className="w-full px-3 py-2 text-sm border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-900 text-gray-900 dark:text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-black dark:focus:ring-blue-400 focus:border-black dark:focus:border-blue-400"
                        />
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex space-x-2">
                          <input
                            type="time"
                            value={shift.startTime}
                            onChange={(e) => onUpdate(index, 'startTime', e.target.value)}
                            className="w-24 px-2 py-2 text-sm border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-900 text-gray-900 dark:text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-black dark:focus:ring-blue-400 focus:border-black dark:focus:border-blue-400"
                          />
                          <input
                            type="time"
                            value={shift.endTime}
                            onChange={(e) => onUpdate(index, 'endTime', e.target.value)}
                            className="w-24 px-2 py-2 text-sm border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-900 text-gray-900 dark:text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-black dark:focus:ring-blue-400 focus:border-black dark:focus:border-blue-400"
                          />
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <div className="relative">
                          <select
                            value={shift.priority}
                            onChange={(e) => onUpdate(index, 'priority', e.target.value)}
                            className="px-3 py-2 text-sm border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-900 text-gray-900 dark:text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-black dark:focus:ring-blue-400 focus:border-black dark:focus:border-blue-400 appearance-none pr-8"
                          >
                            <option value="low">Low</option>
                            <option value="medium">Medium</option>
                            <option value="high">High</option>
                          </select>
                          <ChevronDown className="absolute right-2 top-1/2 transform -translate-y-1/2 w-3 h-3 text-gray-400 pointer-events-none" />
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center space-x-2">
                          <div className={`w-2 h-2 rounded-full ${hasConflict ? 'bg-red-500' : 'bg-green-500'}`}></div>
                          <span className={`text-sm font-medium ${hasConflict ? 'text-red-700 dark:text-red-400' : 'text-green-700 dark:text-green-400'}`}>
                            {hasConflict ? 'Conflicts' : 'Valid'}
                          </span>
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <button
                          onClick={() => onRemove(index)}
                          className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/30 rounded-lg transition-all duration-200"
                          title="Remove shift"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="p-12 text-center">
          <div className="w-16 h-16 bg-gray-50 dark:bg-gray-700 rounded-full flex items-center justify-center mx-auto mb-4">
            <Calendar className="w-8 h-8 text-gray-400" />
          </div>
          <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">No shifts added yet</h4>
          <p className="text-gray-600 dark:text-gray-400 mb-6 max-w-sm mx-auto">
            Click "Add Shift" to start building your schedule manually, or use the template generator above.
          </p>
          <button
            onClick={onAdd}
            className="inline-flex items-center px-6 py-3 text-sm font-medium text-white bg-black hover:bg-gray-800 dark:bg-gray-700 dark:hover:bg-gray-600 rounded-xl transition-all duration-200"
          >
            <Plus className="w-4 h-4 mr-2" />
            Add Your First Shift
          </button>
        </div>
      )}
    </div>
  );
};

export default BulkShiftTable;
