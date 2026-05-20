import React from 'react';
import { ChevronDown, Building } from 'lucide-react';
import { Employee } from '../../../types/employee';

interface Props {
  employees: Employee[];
  selectedEmployee: string;
  onChange: (id: string) => void;
}

const EmployeePicker = ({ employees, selectedEmployee, onChange }: Props) => {
  const selectedData = employees.find(emp => emp._id === selectedEmployee);

  return (
    <div className="bg-gray-50 dark:bg-gray-900 rounded-xl p-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label className="block text-sm font-medium text-gray-900 dark:text-white mb-3">Select Employee</label>
          <div className="relative">
            <select
              value={selectedEmployee}
              onChange={(e) => onChange(e.target.value)}
              className="w-full px-4 py-3 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-black dark:focus:ring-blue-400 focus:border-black dark:focus:border-blue-400 text-sm text-gray-900 dark:text-white appearance-none"
            >
              <option value="">Choose an employee...</option>
              {employees.map((employee) => (
                <option key={employee._id} value={employee._id}>
                  {employee.name} - {employee.company}
                </option>
              ))}
            </select>
            <ChevronDown className="absolute right-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
          </div>
        </div>

        {selectedData && (
          <div>
            <label className="block text-sm font-medium text-gray-900 dark:text-white mb-3">Employee Details</label>
            <div className="p-4 bg-gray-50/50 dark:bg-gray-800/50 rounded-xl border border-gray-100 dark:border-gray-700">
              <div className="flex items-center space-x-2 mb-2">
                <Building className="w-4 h-4 text-gray-500 dark:text-gray-400" />
                <span className="text-sm font-medium text-gray-900 dark:text-white">{selectedData.company}</span>
              </div>
              <div className="text-sm text-gray-600 dark:text-gray-400">{selectedData.email}</div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default EmployeePicker;
