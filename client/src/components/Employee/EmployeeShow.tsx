import React, { useContext } from 'react';
import { Employee } from '../../types/employee';
import { Trash2, Edit3, Calendar, Mail, Building2, Briefcase, Clock, CheckCircle, XCircle } from 'lucide-react';
import { Button } from '../ui/button';
import { cn } from '../../lib/utils';
import GlobalContext from '../Shifts/context/GlobalContext';

interface EmployeeShowProps extends Partial<Employee> {
  _id: string;
  hoursWorked?: number;
  isAvailable?: boolean;
  onEdit: () => void;
  onDelete: () => void;
  onSchedule: () => void;
}

export function EmployeeShow({
  _id,
  name,
  position,
  gender,
  email,
  picture,
  company,
  hoursWorked = 0,
  isAvailable = true,
  onEdit,
  onDelete,
  onSchedule
}: EmployeeShowProps): JSX.Element {
  const { employeeHours } = useContext(GlobalContext);
  const totalHours = name && typeof employeeHours === 'object' && employeeHours.hasOwnProperty(name) 
    ? employeeHours[name as keyof typeof employeeHours] 
    : 0;

  const getGenderColor = (gender: string | undefined) => {
    switch (gender?.toLowerCase()) {
      case 'male':
        return 'from-blue-400 to-blue-600';
      case 'female':
        return 'from-pink-400 to-pink-600';
      default:
        return 'from-purple-400 to-purple-600';
    }
  };

  const getStatusColor = (isAvailable: boolean) => {
    return isAvailable ? 'from-emerald-400 to-emerald-600' : 'from-red-400 to-red-600';
  };

  return (
    <div className="bg-white border border-gray-100 rounded-lg p-6 hover:border-gray-200 transition-colors">
      {/* Employee Header */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center space-x-4">
          <div className="relative">
            <div className="w-16 h-16 rounded-full bg-gray-100 overflow-hidden flex items-center justify-center">
              {picture ? (
                <img
                  src={picture ? `${process.env.REACT_APP_SERVER_URL}/${picture}` : '/default-avatar.png'}
                  alt={name || 'Employee'}
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    e.currentTarget.src = '/default-avatar.png';
                  }}
                />
              ) : (
                <span className="text-gray-600 font-semibold text-xl">
                  {name?.charAt(0)?.toUpperCase() || 'U'}
                </span>
              )}
            </div>
            <div className={`absolute -bottom-1 -right-1 w-5 h-5 rounded-full border-2 border-white ${
              isAvailable ? 'bg-green-500' : 'bg-red-500'
            }`}>
              {isAvailable ? (
                <CheckCircle className="w-3 h-3 text-white" />
              ) : (
                <XCircle className="w-3 h-3 text-white" />
              )}
            </div>
          </div>

          <div className="flex-1">
            <h3 className="text-lg font-semibold text-gray-900">{name || 'Unnamed Employee'}</h3>
            <p className="text-sm text-gray-600">{position || 'No position'}</p>
            <p className="text-xs text-gray-500 mt-1">{_id.slice(0, 8)}</p>
          </div>
        </div>

        {/* Status Badge */}
        <div className={`px-3 py-1 rounded-full text-xs font-medium ${
          isAvailable
            ? 'bg-green-100 text-green-800'
            : 'bg-red-100 text-red-800'
        }`}>
          {isAvailable ? 'Available' : 'Unavailable'}
        </div>
      </div>

      {/* Employee Details Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {/* Company */}
        <div className="flex items-center space-x-3">
          <Building2 className="w-4 h-4 text-gray-400" />
          <div>
            <p className="text-xs text-gray-500 font-medium">Company</p>
            <p className="text-sm text-gray-900">{company || 'No Company'}</p>
          </div>
        </div>

        {/* Email */}
        <div className="flex items-center space-x-3">
          <Mail className="w-4 h-4 text-gray-400" />
          <div className="min-w-0 flex-1">
            <p className="text-xs text-gray-500 font-medium">Email</p>
            <p className="text-sm text-gray-900 truncate">{email || 'No Email'}</p>
          </div>
        </div>

        {/* Gender */}
        <div className="flex items-center space-x-3">
          <div className="w-4 h-4 rounded-full bg-gray-300"></div>
          <div>
            <p className="text-xs text-gray-500 font-medium">Gender</p>
            <p className="text-sm text-gray-900">{gender || 'Not specified'}</p>
          </div>
        </div>

        {/* Total Hours */}
        <div className="flex items-center space-x-3">
          <Clock className="w-4 h-4 text-gray-400" />
          <div>
            <p className="text-xs text-gray-500 font-medium">Total Hours</p>
            <p className="text-sm text-gray-900">{totalHours} hrs</p>
          </div>
        </div>
      </div>

        {/* Working Hours Progress */}
        <div className="mb-6">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-gray-600">Workload</span>
            <span className="text-sm font-medium text-gray-900">{Math.round((totalHours / 40) * 100)}%</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div
              className="bg-gray-900 h-2 rounded-full transition-all duration-500"
              style={{ width: `${Math.min((totalHours / 40) * 100, 100)}%` }}
            ></div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex justify-between items-center pt-4 border-t border-gray-100">
          <div className="flex space-x-2">
            <Button
              size="sm"
              variant="outline"
              onClick={onSchedule}
              className="flex items-center space-x-1"
            >
              <Calendar className="w-4 h-4" />
              <span>Schedule</span>
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={onEdit}
              className="flex items-center space-x-1"
            >
              <Edit3 className="w-4 h-4" />
              <span>Edit</span>
            </Button>
          </div>
          <Button
            size="sm"
            variant="ghost"
            onClick={onDelete}
            className="text-red-600 hover:text-red-700 hover:bg-red-50"
          >
            <Trash2 className="w-4 h-4" />
          </Button>
        </div>
    </div>
  );
}
