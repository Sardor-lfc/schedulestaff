import React, { useContext } from 'react';
import { FaBriefcase, FaEnvelope, FaUserTie, FaUserClock, FaBuilding } from 'react-icons/fa';
import { BsPersonCheckFill, BsPersonXFill } from 'react-icons/bs';
import { Employee } from '../../types/employee';
import { Tooltip, IconButton } from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';
import EditIcon from '@mui/icons-material/Edit';
import FilterTiltShiftIcon from '@mui/icons-material/FilterTiltShift';
import EmailIcon from '@mui/icons-material/Email';
import BusinessIcon from '@mui/icons-material/Business';
import WorkIcon from '@mui/icons-material/Work';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import VerifiedIcon from '@mui/icons-material/Verified';
import ManIcon from '@mui/icons-material/Man';
import WomanIcon from '@mui/icons-material/Woman';
import PersonIcon from '@mui/icons-material/Person';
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
  // Get the total hours for this specific employee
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
    <div className="group bg-white/70 backdrop-blur-xl rounded-3xl shadow-xl shadow-slate-200/50 border border-white/50 overflow-hidden hover:shadow-2xl hover:shadow-slate-300/50 transition-all duration-500 hover:-translate-y-1 mb-4">
      {/* Employee Header */}
      <div className="relative p-6 pb-4 bg-gradient-to-r from-slate-50 to-blue-50">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className="relative">
              <div className="w-16 h-16 rounded-2xl overflow-hidden bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center shadow-lg shadow-blue-500/25">
                {picture ? (
                  <img
                    src={picture ? `${process.env.REACT_APP_CLIENT_LOCALHOST_URL}/${picture}` : '/default-avatar.png'}
                    alt={name || 'Employee'}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      e.currentTarget.src = '/default-avatar.png';
                    }}
                  />
                ) : (
                  <>
                    {gender?.toLowerCase() === 'male' ? (
                      <ManIcon className="text-4xl text-white" />
                    ) : gender?.toLowerCase() === 'female' ? (
                      <WomanIcon className="text-4xl text-white" />
                    ) : (
                      <PersonIcon className="text-4xl text-white" />
                    )}
                  </>
                )}
              </div>
              <div className={`absolute -bottom-1 -right-1 w-6 h-6 rounded-full border-2 border-white shadow-lg bg-gradient-to-r ${getStatusColor(isAvailable)}`}>
                {isAvailable ? (
                  <BsPersonCheckFill className="w-3 h-3 text-white m-1" />
                ) : (
                  <BsPersonXFill className="w-3 h-3 text-white m-1" />
                )}
              </div>
            </div>
            
            <div className="flex-1">
              <div className="flex items-center space-x-2 mb-1">
                <h3 className="text-xl font-bold text-slate-800">{name || 'Unnamed Employee'}</h3>
                <VerifiedIcon className="w-5 h-5 text-blue-500" />
              </div>
              <p className="text-slate-600 font-medium text-sm">{_id.slice(0, 8)}</p>
            </div>
          </div>

          {/* Status Badge */}
          <div className={`px-4 py-2 rounded-full text-sm font-semibold bg-gradient-to-r ${getStatusColor(isAvailable)} text-white shadow-lg`}>
            {isAvailable ? 'Available' : 'Unavailable'}
          </div>
        </div>
      </div>

      {/* Employee Details Grid */}
      <div className="p-6 pt-4">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          {/* Position */}
          <div className="bg-blue-50 rounded-xl p-4 border border-blue-100">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-gradient-to-r from-blue-500 to-blue-600 rounded-lg">
                <WorkIcon className="w-4 h-4 text-white" />
              </div>
              <div>
                <p className="text-xs text-blue-600 font-semibold uppercase tracking-wide">Position</p>
                <p className="text-slate-800 font-medium">{position || 'No Position'}</p>
              </div>
            </div>
          </div>

          {/* Company */}
          <div className="bg-green-50 rounded-xl p-4 border border-green-100">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-gradient-to-r from-green-500 to-green-600 rounded-lg">
                <BusinessIcon className="w-4 h-4 text-white" />
              </div>
              <div>
                <p className="text-xs text-green-600 font-semibold uppercase tracking-wide">Company</p>
                <p className="text-slate-800 font-medium">{company || 'No Company'}</p>
              </div>
            </div>
          </div>

          {/* Email */}
          <div className="bg-purple-50 rounded-xl p-4 border border-purple-100">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-gradient-to-r from-purple-500 to-purple-600 rounded-lg">
                <EmailIcon className="w-4 h-4 text-white" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-xs text-purple-600 font-semibold uppercase tracking-wide">Email</p>
                <p className="text-slate-800 font-medium text-sm truncate">{email || 'No Email'}</p>
              </div>
            </div>
          </div>

          {/* Total Hours */}
          <div className="bg-orange-50 rounded-xl p-4 border border-orange-100">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-gradient-to-r from-orange-500 to-orange-600 rounded-lg">
                <AccessTimeIcon className="w-4 h-4 text-white" />
              </div>
              <div>
                <p className="text-xs text-orange-600 font-semibold uppercase tracking-wide">Total Hours</p>
                <p className="text-slate-800 font-medium">{totalHours} hrs</p>
              </div>
            </div>
          </div>
        </div>

        {/* Gender Badge */}
        <div className="flex items-center justify-between mb-6">
          <div className={`inline-flex items-center px-4 py-2 rounded-full text-sm font-semibold bg-gradient-to-r ${getGenderColor(gender || '')} text-white shadow-lg`}>
            <FaUserTie className="w-4 h-4 mr-2" />
            {gender || 'Not Specified'}
          </div>
          
          {/* Working Hours Progress */}
          <div className="flex items-center space-x-3">
            <span className="text-sm font-medium text-slate-600">Workload:</span>
            <div className="w-32 bg-slate-200 rounded-full h-2">
              <div 
                className="bg-gradient-to-r from-blue-500 to-purple-600 h-2 rounded-full transition-all duration-500"
                style={{ width: `${Math.min((totalHours / 40) * 100, 100)}%` }}
              ></div>
            </div>
            <span className="text-sm font-medium text-slate-800">{Math.round((totalHours / 40) * 100)}%</span>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex justify-center space-x-3">
          <button
            onClick={onSchedule}
            className="group flex items-center space-x-2 px-6 py-3 bg-gradient-to-r from-blue-500 to-blue-600 text-white font-semibold rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1"
          >
            <FilterTiltShiftIcon className="w-5 h-5" />
            <span>Schedule</span>
          </button>
          
          <button
            onClick={onEdit}
            className="group flex items-center space-x-2 px-6 py-3 bg-gradient-to-r from-amber-500 to-orange-600 text-white font-semibold rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1"
          >
            <EditIcon className="w-5 h-5" />
            <span>Edit</span>
          </button>
          
          <button
            onClick={onDelete}
            className="group flex items-center space-x-2 px-6 py-3 bg-gradient-to-r from-red-500 to-red-600 text-white font-semibold rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1"
          >
            <DeleteIcon className="w-5 h-5" />
            <span>Delete</span>
          </button>
        </div>
      </div>

      {/* Hover Effect Overlay */}
      <div className="absolute inset-0 bg-gradient-to-r from-blue-500/0 via-purple-500/0 to-pink-500/0 opacity-0 group-hover:opacity-5 transition-opacity duration-500 rounded-3xl pointer-events-none"></div>
    </div>
  );
}
