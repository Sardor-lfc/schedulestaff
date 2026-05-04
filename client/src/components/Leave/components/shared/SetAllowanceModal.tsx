import React from 'react';
import { Settings, X, Save } from 'lucide-react';
import { Employee } from '../../../../types/employee';

interface SetAllowanceModalProps {
  isOpen: boolean;
  onClose: () => void;
  employees: Employee[];
  selectedEmployee: string;
  setSelectedEmployee: (id: string) => void;
  annualAllowance: number;
  setAnnualAllowance: (allowance: number) => void;
  onSubmit: () => void;
}

const SetAllowanceModal: React.FC<SetAllowanceModalProps> = ({
  isOpen,
  onClose,
  employees,
  selectedEmployee,
  setSelectedEmployee,
  annualAllowance,
  setAnnualAllowance,
  onSubmit
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-2xl w-full max-w-md max-h-[90vh] overflow-hidden flex flex-col">
        <div className="bg-green-600 text-white p-4 sm:p-6 flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center space-x-3 min-w-0">
            <Settings className="w-5 h-5 sm:w-6 sm:h-6 shrink-0" />
            <h2 className="text-lg sm:text-xl font-semibold font-['Poppins',_sans-serif] truncate">Set Leave Allowance</h2>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-green-700 rounded-lg transition-colors duration-200 shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-4 sm:p-6 space-y-6 overflow-y-auto flex-1">
          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-700 dark:text-gray-300 font-['Inter',_system-ui,_sans-serif]">
              Employee
            </label>
            <select
              value={selectedEmployee}
              onChange={(e) => setSelectedEmployee(e.target.value)}
              className="w-full p-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-green-500 font-['Inter',_system-ui,_sans-serif]"
            >
              <option value="">Select an employee</option>
              {employees.map((employee) => (
                <option key={employee._id} value={employee._id}>
                  {employee.name} - {employee.position}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-700 dark:text-gray-300 font-['Inter',_system-ui,_sans-serif]">
              Annual Allowance (days)
            </label>
            <input
              type="number"
              value={annualAllowance}
              onChange={(e) => setAnnualAllowance(Number(e.target.value))}
              placeholder="Enter number of leave days per year"
              className="w-full p-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-green-500 font-['Inter',_system-ui,_sans-serif]"
            />
          </div>

          <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-xl p-4">
            <div className="flex items-start space-x-3">
              <Settings className="w-5 h-5 text-green-600 dark:text-green-400 mt-0.5 flex-shrink-0" />
              <div>
                <h4 className="text-sm font-semibold text-green-800 dark:text-green-300 mb-1 font-['Poppins',_sans-serif]">
                  Leave Allowance Settings
                </h4>
                <p className="text-xs text-green-700 dark:text-green-400 font-['Inter',_system-ui,_sans-serif]">
                  This sets the annual leave allowance for the selected employee.
                  The standard allowance is typically 20-25 days per year.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="p-4 sm:p-6 bg-gray-50 dark:bg-gray-700/50 border-t border-gray-200 dark:border-gray-600 flex flex-col-reverse sm:flex-row sm:justify-end gap-3 shrink-0">
          <button
            onClick={onClose}
            className="px-4 sm:px-6 py-2.5 sm:py-3 text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-600 rounded-xl transition-colors duration-200 font-medium font-['Inter',_system-ui,_sans-serif]"
          >
            Cancel
          </button>
          <button
            onClick={onSubmit}
            className="flex items-center justify-center space-x-2 px-4 sm:px-6 py-2.5 sm:py-3 bg-green-600 hover:bg-green-700 text-white font-medium rounded-xl shadow-sm hover:shadow-md transition-all duration-200 font-['Inter',_system-ui,_sans-serif]"
          >
            <Save className="w-4 h-4" />
            <span>Save Allowance</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default SetAllowanceModal;