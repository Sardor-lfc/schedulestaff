import React from 'react';
import { ChevronDown, Building, Mail } from 'lucide-react';
import { Employee } from '../../../types/employee';

interface EmployeeSelectorProps {
  employees: Employee[];
  selectedEmployee: {
    employeeId?: string;
    name: string;
    email: string;
    company: string;
  };
  onEmployeeChange: (employee: { employeeId: string; name: string; email: string; company: string }) => void;
}

const EmployeeSelector: React.FC<EmployeeSelectorProps> = ({
  employees,
  selectedEmployee,
  onEmployeeChange
}) => {
  const handleSelectChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const employee = employees.find(emp => emp._id === e.target.value);
    if (employee) {
      onEmployeeChange({
        employeeId: employee._id,
        name: employee.name,
        email: employee.email,
        company: employee.company
      });
    }
  };

  return (
    <div className="space-y-6">
      {/* Employee Selection - Clean */}
      <div className="space-y-4">
        <label className="block text-sm font-semibold text-gray-900 dark:text-white tracking-tight">
          Select Employee
        </label>
        <div className="relative">
          <select
            value={selectedEmployee.employeeId || employees.find(emp => emp.name === selectedEmployee.name)?._id || ''}
            onChange={handleSelectChange}
            required
            className="w-full px-5 py-4 bg-gray-50/50 dark:bg-gray-900/50 border border-gray-200/50 dark:border-gray-700/50 rounded-xl focus:outline-none focus:ring-2 focus:ring-black/20 dark:focus:ring-blue-400/20 focus:border-black dark:focus:border-blue-400 focus:bg-white dark:focus:bg-gray-800 text-sm font-medium appearance-none transition-all duration-200 text-gray-900 dark:text-white"
          >
            <option value="" disabled>
              Choose an employee...
            </option>
            {employees.map((employee) => (
              <option key={employee._id} value={employee._id}>
                {employee.name} - {employee.company}
              </option>
            ))}
          </select>
          <ChevronDown className="absolute right-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400 pointer-events-none" />
        </div>
      </div>

      {/* Employee Details - Clean Card */}
      {selectedEmployee.company && (
        <div className="p-5 bg-gradient-to-r from-gray-50/50 to-gray-50/30 dark:from-gray-900/50 dark:to-gray-900/30 rounded-xl border border-gray-100/50 dark:border-gray-700/50">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-white dark:bg-gray-800 rounded-xl flex items-center justify-center shadow-sm">
                <Building className="w-4 h-4 text-gray-600 dark:text-gray-400" />
              </div>
              <div>
                <p className="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wide font-medium">Company</p>
                <p className="text-sm font-semibold text-gray-900 dark:text-white mt-0.5">{selectedEmployee.company}</p>
              </div>
            </div>
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-white dark:bg-gray-800 rounded-xl flex items-center justify-center shadow-sm">
                <Mail className="w-4 h-4 text-gray-600 dark:text-gray-400" />
              </div>
              <div>
                <p className="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wide font-medium">Email</p>
                <p className="text-sm font-semibold text-gray-900 dark:text-white mt-0.5">{selectedEmployee.email}</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default EmployeeSelector;
