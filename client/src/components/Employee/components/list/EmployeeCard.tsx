import React, { memo } from 'react';
import { Calendar, Edit3, Eye, Trash2, Building2 } from 'lucide-react';
import { Employee } from '../../../../types/employee';
import { Button } from '../../../ui/button';

interface EmployeeCardProps {
  employee: Employee;
  actionLoading: string | null;
  onViewProfile: (employee: Employee) => void;
  onSchedule: (employee: Employee) => void;
  onEdit: (employee: Employee) => void;
  onDelete: (employeeId: string) => void;
}

// Memoized to prevent unnecessary re-renders
const EmployeeCard: React.FC<EmployeeCardProps> = memo(({
  employee,
  actionLoading,
  onViewProfile,
  onSchedule,
  onEdit,
  onDelete
}) => {
  return (
    <div
      key={employee._id}
      className="bg-white border border-gray-100 rounded-lg p-6 hover:border-gray-200 transition-colors"
    >
      <div className="flex items-start space-x-4">
        <div className="w-12 h-12 rounded-full bg-gray-100 flex items-center justify-center flex-shrink-0">
          {employee.picture ? (
            <img
              src={employee.picture}
              alt={employee.name}
              className="w-full h-full object-cover rounded-full"
            />
          ) : (
            <span className="text-gray-600 font-medium text-lg">
              {employee.name?.charAt(0)?.toUpperCase() || 'U'}
            </span>
          )}
        </div>
        <div className="flex-1 min-w-0">
          <h4 className="text-base font-medium text-gray-900 truncate">{employee.name}</h4>
          <p className="text-sm text-gray-600 truncate">{employee.position}</p>
          <p className="text-sm text-gray-500 truncate mt-1">{employee.email}</p>
        </div>
      </div>

      <div className="mt-4 pt-4 border-t border-gray-100">
        <div className="flex items-center space-x-2 text-sm text-gray-600 mb-2">
          <Building2 className="w-4 h-4" />
          <span className="truncate">{employee.company}</span>
        </div>
        <div className="flex items-center space-x-2 text-sm text-gray-600">
          <span className="truncate">{employee.gender}</span>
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
          >
            <Edit3 className="w-4 h-4 mr-1" />
            Edit
          </Button>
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
          className="text-red-600 hover:text-red-700 hover:bg-red-50"
        >
          {actionLoading === employee._id ? (
            <div className="w-4 h-4 border-2 border-red-600 border-t-transparent rounded-full animate-spin" />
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
    prevProps.employee.company === nextProps.employee.company
  );
});

EmployeeCard.displayName = 'EmployeeCard';

export default EmployeeCard;
export { EmployeeCard };