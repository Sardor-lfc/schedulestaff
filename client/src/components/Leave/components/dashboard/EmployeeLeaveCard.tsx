import React from 'react';
import { Calendar, UserX, Trash2 } from 'lucide-react';
import { Employee } from '../../../../types/employee';

interface LeaveData {
  _id: string;
  employeeId: string;
  startDate: Date;
  endDate: Date;
  type: string;
  description: string;
  annualAllowance: number;
  usedDays: number;
}

interface EmployeeLeaveCardProps {
  employee: Employee;
  employeeLeave?: LeaveData;
  employeeLeaves: LeaveData[];
  remainingDays: number;
  onDeleteLeave: (leaveId: string) => void;
}

const EmployeeLeaveCard: React.FC<EmployeeLeaveCardProps> = ({
  employee,
  employeeLeave,
  employeeLeaves,
  remainingDays,
  onDeleteLeave
}) => {
  const usedPercentage = employeeLeave ? (employeeLeave.usedDays / employeeLeave.annualAllowance) * 100 : 0;

  const formatDate = (date: Date | string) => {
    return new Date(date).toLocaleDateString();
  };

  const getLeaveTypeColor = (type: string) => {
    switch (type) {
      case 'vacation':
        return 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400';
      case 'sick':
        return 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400';
      case 'personal':
        return 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400';
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400';
    }
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden hover:shadow-md transition-shadow duration-200">
      <div className="p-6">
        {/* Employee Header */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 mb-6">
          <div className="flex items-center space-x-4">
            <div className="relative">
              <div className="w-14 h-14 rounded-xl bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center text-blue-600 dark:text-blue-400 text-xl font-bold font-['Poppins',_sans-serif]">
                {employee.name.charAt(0)}
              </div>
              <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-green-500 rounded-full border-2 border-white dark:border-gray-800"></div>
            </div>
            <div>
              <h3 className="text-xl font-bold text-gray-900 dark:text-white font-['Poppins',_sans-serif] tracking-tight">{employee.name}</h3>
              <p className="text-gray-600 dark:text-gray-400 font-medium font-['Inter',_system-ui,_sans-serif]">{employee.position}</p>
            </div>
          </div>

          {/* Leave Statistics */}
          <div className="grid grid-cols-3 gap-4">
            <div className="text-center p-3 bg-blue-50 dark:bg-blue-900/20 rounded-xl border border-blue-200 dark:border-blue-800">
              <p className="text-xs text-blue-600 dark:text-blue-400 font-medium mb-1 font-['Inter',_system-ui,_sans-serif]">Allowance</p>
              <p className="text-lg font-semibold text-blue-700 dark:text-blue-300 font-['Poppins',_sans-serif]">{employeeLeave?.annualAllowance || "0"}</p>
            </div>
            <div className="text-center p-3 bg-orange-50 dark:bg-orange-900/20 rounded-xl border border-orange-200 dark:border-orange-800">
              <p className="text-xs text-orange-600 dark:text-orange-400 font-medium mb-1 font-['Inter',_system-ui,_sans-serif]">Used</p>
              <p className="text-lg font-semibold text-orange-700 dark:text-orange-300 font-['Poppins',_sans-serif]">{employeeLeave?.usedDays || 0}</p>
            </div>
            <div className="text-center p-3 bg-green-50 dark:bg-green-900/20 rounded-xl border border-green-200 dark:border-green-800">
              <p className="text-xs text-green-600 dark:text-green-400 font-medium mb-1 font-['Inter',_system-ui,_sans-serif]">Remaining</p>
              <p className="text-lg font-semibold text-green-700 dark:text-green-300 font-['Poppins',_sans-serif]">{remainingDays}</p>
            </div>
          </div>
        </div>

        {/* Progress Bar */}
        {employeeLeave && (
          <div className="mb-6">
            <div className="flex justify-between items-center mb-2">
              <span className="text-sm font-medium text-gray-700 dark:text-gray-300 font-['Inter',_system-ui,_sans-serif]">Leave Usage</span>
              <span className="text-sm font-semibold text-gray-900 dark:text-white font-['Poppins',_sans-serif]">{usedPercentage.toFixed(1)}%</span>
            </div>
            <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
              <div
                className={`h-full rounded-full transition-all duration-300 ${
                  usedPercentage > 80 ? 'bg-red-500' :
                  usedPercentage > 60 ? 'bg-yellow-500' :
                  'bg-green-500'
                }`}
                style={{ width: `${Math.min(usedPercentage, 100)}%` }}
              ></div>
            </div>
          </div>
        )}

        {/* Leave History */}
        {employeeLeaves && employeeLeaves.length > 0 && (
          <div>
            <h4 className="text-lg font-bold text-gray-900 dark:text-white mb-4 flex items-center font-['Poppins',_sans-serif] tracking-tight">
              <Calendar className="w-5 h-5 mr-2 text-blue-600 dark:text-blue-400" />
              Leave History
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {employeeLeaves.map((leave) => {
                const days = Math.ceil((new Date(leave.endDate).getTime() - new Date(leave.startDate).getTime()) / (1000 * 60 * 60 * 24) + 1);

                return (
                  <div
                    key={leave._id}
                    className="group relative p-4 rounded-xl border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-700/50 hover:shadow-sm transition-all duration-200"
                  >
                    <div className="flex justify-between items-start mb-3">
                      <span className={`inline-flex items-center px-2 py-1 rounded-lg text-xs font-medium font-['Inter',_system-ui,_sans-serif] ${getLeaveTypeColor(leave.type)}`}>
                        {leave.type.charAt(0).toUpperCase() + leave.type.slice(1)}
                      </span>
                      <div className="flex items-center space-x-2">
                        <span className="px-2 py-1 bg-gray-200 dark:bg-gray-600 text-gray-700 dark:text-gray-300 rounded text-xs font-medium font-['Inter',_system-ui,_sans-serif]">
                          {days} day{days !== 1 ? 's' : ''}
                        </span>
                        <button
                          onClick={() => onDeleteLeave(leave._id)}
                          className="p-1 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded transition-colors duration-200 opacity-0 group-hover:opacity-100"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                    <p className="text-sm font-medium text-gray-900 dark:text-white mb-2 font-['Inter',_system-ui,_sans-serif]">
                      {formatDate(leave.startDate)} → {formatDate(leave.endDate)}
                    </p>
                    {leave.description && (
                      <p className="text-xs text-gray-600 dark:text-gray-400 line-clamp-2 font-['Inter',_system-ui,_sans-serif]">
                        {leave.description}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {(!employeeLeaves || employeeLeaves.length === 0) && (
          <div className="text-center py-8">
            <UserX className="w-12 h-12 text-gray-300 dark:text-gray-600 mx-auto mb-3" />
            <p className="text-gray-500 dark:text-gray-400 font-['Inter',_system-ui,_sans-serif]">No leave history available</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default EmployeeLeaveCard;