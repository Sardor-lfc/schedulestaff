import React, { memo } from 'react';
import { Calendar, Edit3, Eye, Trash2, Building2, KeyRound, UserCheck } from 'lucide-react';
import { Employee } from '../../../../types/employee';
import { Button } from '../../../ui/button';
import { getProfileCompletion, completionColor } from '../profile/profileCompletion';

interface EmployeeCardProps {
  employee: Employee;
  actionLoading: string | null;
  onViewProfile: (employee: Employee) => void;
  onSchedule: (employee: Employee) => void;
  onEdit: (employee: Employee) => void;
  onDelete: (employeeId: string) => void;
  onInvite: (employee: Employee) => void;
}

// Memoized to prevent unnecessary re-renders
const EmployeeCard: React.FC<EmployeeCardProps> = memo(({
  employee,
  actionLoading,
  onViewProfile,
  onSchedule,
  onEdit,
  onDelete,
  onInvite
}) => {
  const completion = getProfileCompletion(employee);

  return (
    <div
      key={employee._id}
      className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl p-6 hover:shadow-md hover:border-gray-300 dark:hover:border-gray-600 transition-all"
    >
      <div className="flex items-start space-x-4">
        <div className="w-14 h-14 rounded-full bg-gradient-to-br from-blue-100 to-blue-200 dark:from-blue-900/40 dark:to-blue-800/40 flex items-center justify-center flex-shrink-0 shadow-sm">
          {employee.picture ? (
            <img
              src={employee.picture}
              alt={employee.name}
              className="w-full h-full object-cover rounded-full"
            />
          ) : (
            <span className="text-blue-700 dark:text-blue-400 font-semibold text-xl">
              {employee.name?.charAt(0)?.toUpperCase() || 'U'}
            </span>
          )}
        </div>
        <div className="flex-1 min-w-0">
          <h4 className="text-lg font-bold text-gray-900 dark:text-white truncate">{employee.name}</h4>
          <p className="text-sm font-semibold text-gray-900 dark:text-gray-300 truncate">{employee.position}</p>
          <p className="text-sm font-medium text-gray-900 dark:text-gray-400 truncate mt-1">{employee.email}</p>
        </div>
      </div>

      <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
        <div className="flex items-center space-x-2 text-sm font-semibold text-gray-900 dark:text-gray-300 mb-2">
          <Building2 className="w-4 h-4 text-gray-700 dark:text-gray-400" />
          <span className="truncate">{employee.company}</span>
        </div>
        <div className="flex items-center space-x-2 text-sm font-semibold text-gray-900 dark:text-gray-300">
          <span className="truncate">{employee.gender}</span>
        </div>
        <div className="mt-3">
          <div className="flex items-center justify-between text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">
            <span>Profile</span>
            <span>{completion.percent}%</span>
          </div>
          <div className="h-1.5 bg-gray-100 dark:bg-gray-700 rounded-full overflow-hidden">
            <div
              className="h-full rounded-full"
              style={{ width: `${completion.percent}%`, backgroundColor: completionColor(completion.percent) }}
            />
          </div>
        </div>
      </div>

      <div className="mt-4 flex justify-between items-center">
        <div className="flex space-x-2">
          <Button
            size="sm"
            variant="outline"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              onViewProfile(employee);
            }}
            className="font-semibold text-gray-900 dark:text-gray-200 border-2 border-gray-300 dark:border-gray-600 hover:bg-gray-100 dark:hover:bg-gray-700"
          >
            <Eye className="w-4 h-4 mr-1" />
            View
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              onSchedule(employee);
            }}
            className="font-semibold text-gray-900 dark:text-gray-200 border-2 border-gray-300 dark:border-gray-600 hover:bg-gray-100 dark:hover:bg-gray-700"
          >
            <Calendar className="w-4 h-4 mr-1" />
            Schedule
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              onEdit(employee);
            }}
            className="font-semibold text-gray-900 dark:text-gray-200 border-2 border-gray-300 dark:border-gray-600 hover:bg-gray-100 dark:hover:bg-gray-700"
          >
            <Edit3 className="w-4 h-4 mr-1" />
            Edit
          </Button>
          {employee.linkedUserId ? (
            <span className="inline-flex items-center px-2 text-sm font-semibold text-green-700 dark:text-green-400">
              <UserCheck className="w-4 h-4 mr-1" />
              Has login
            </span>
          ) : (
            <Button
              size="sm"
              variant="outline"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                onInvite(employee);
              }}
              className="font-semibold text-blue-700 dark:text-blue-300 border-2 border-blue-300 dark:border-blue-700 hover:bg-blue-50 dark:hover:bg-blue-900/20"
            >
              <KeyRound className="w-4 h-4 mr-1" />
              Invite
            </Button>
          )}
        </div>
        <Button
          size="sm"
          variant="ghost"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            onDelete(employee._id);
          }}
          disabled={actionLoading === employee._id}
          className="font-semibold text-red-600 dark:text-red-400 hover:text-red-700 dark:hover:text-red-300 hover:bg-red-50 dark:hover:bg-red-900/20"
        >
          {actionLoading === employee._id ? (
            <div className="w-4 h-4 border-2 border-red-600 dark:border-red-400 border-t-transparent rounded-full animate-spin" />
          ) : (
            <Trash2 className="w-4 h-4" />
          )}
        </Button>
      </div>
    </div>
  );
}, (prevProps, nextProps) => {
  // Custom comparison function for better performance
  return (
    prevProps.employee._id === nextProps.employee._id &&
    prevProps.actionLoading === nextProps.actionLoading &&
    prevProps.employee.name === nextProps.employee.name &&
    prevProps.employee.position === nextProps.employee.position &&
    prevProps.employee.email === nextProps.employee.email &&
    prevProps.employee.company === nextProps.employee.company &&
    prevProps.employee.linkedUserId === nextProps.employee.linkedUserId
  );
});

EmployeeCard.displayName = 'EmployeeCard';

export default EmployeeCard;
export { EmployeeCard };