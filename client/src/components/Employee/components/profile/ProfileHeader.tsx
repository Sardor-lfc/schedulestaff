import React from 'react';
import { Edit3, X } from 'lucide-react';
import { Button } from '../../../ui/button';
import { Employee } from '../../../../types/employee';
import { getEmploymentStatusColor } from './profileHelpers';
import { getProfileCompletion, completionColor } from './profileCompletion';

interface Props {
  employee: Employee;
  isSaving: boolean;
  readOnly: boolean;
  onClose: () => void;
}

const ProfileHeader = ({ employee, isSaving, readOnly, onClose }: Props) => {
  const completion = getProfileCompletion(employee);

  return (
    <div className="flex items-center justify-between p-6 border-b border-gray-100">
      <div className="flex items-center space-x-4">
        <div className="w-16 h-16 rounded-full bg-gray-100 overflow-hidden flex items-center justify-center">
          {employee.picture ? (
            <img
              src={`${process.env.REACT_APP_SERVER_URL}/${employee.picture}`}
              alt={employee.name}
              className="w-full h-full object-cover"
              onError={(e) => { e.currentTarget.src = '/default-avatar.png'; }}
            />
          ) : (
            <span className="text-gray-600 font-semibold text-2xl">
              {employee.name?.charAt(0)?.toUpperCase() || 'U'}
            </span>
          )}
        </div>
        <div>
          <h2 className="text-2xl font-semibold text-gray-900">{employee.name}</h2>
          <p className="text-gray-600">{employee.position}</p>
          <div className="flex items-center space-x-2 mt-1">
            <span className={`px-2 py-1 text-xs font-medium rounded-full ${getEmploymentStatusColor(employee.employmentStatus)}`}>
              {employee.employmentStatus}
            </span>
            <span className="text-sm text-gray-500">
              ID: {employee.employeeId || employee._id.slice(0, 8)}
            </span>
            {isSaving && (
              <span className="text-xs text-blue-600 flex items-center">
                <span className="animate-pulse">● Saving...</span>
              </span>
            )}
          </div>
          <div className="flex items-center space-x-2 mt-2 w-64 max-w-full">
            <div className="flex-1 h-2 bg-gray-100 rounded-full overflow-hidden">
              <div
                className="h-full rounded-full transition-all"
                style={{ width: `${completion.percent}%`, backgroundColor: completionColor(completion.percent) }}
              />
            </div>
            <span className="text-xs font-medium text-gray-600 whitespace-nowrap">
              {completion.percent}% complete
            </span>
          </div>
        </div>
      </div>
      <div className="flex items-center space-x-2">
        {!readOnly && (
          <Button size="sm" variant="outline">
            <Edit3 className="w-4 h-4 mr-1" />
            Edit Profile
          </Button>
        )}
        <button
          onClick={onClose}
          className="p-2 text-gray-400 hover:text-gray-600 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
};

export default ProfileHeader;
