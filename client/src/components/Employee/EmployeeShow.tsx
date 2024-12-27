import React, { useContext } from 'react';
import { FaBriefcase, FaEnvelope, FaUserTie, FaUserClock, FaBuilding } from 'react-icons/fa';
import { BsPersonCheckFill, BsPersonXFill } from 'react-icons/bs';
import { Employee } from '../../types/employee';
import { Tooltip, IconButton } from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';
import EditIcon from '@mui/icons-material/Edit';
import FilterTiltShiftIcon from '@mui/icons-material/FilterTiltShift';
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

  const saveColorsToDatabase = async (primaryColor: string, secondaryColor: string) => {
    try {
      await fetch('/user/colors', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          primaryColor,
          secondaryColor,
        }),
      });
      alert('Colors saved successfully!');
    } catch (error) {
      console.error('Error saving colors:', error);
      alert('Failed to save colors.');
    }
  };

  return (
    <div className="p-4 hover:bg-[#2C2C2E] transition-colors ">
      <div className="grid grid-cols-7 gap-4 items-center">
        {/* Employee Column */}
        <div className="col-span-1 flex items-center gap-3">
          <div className="relative">
            <img
              src={picture ? `${process.env.REACT_APP_CLIENT_LOCALHOST_URL}/${picture}` : '/default-avatar.png'}
              alt={name || 'Employee'}
              className="w-12 h-12 rounded-full object-cover border-2 border-[#147CE5]"
              onError={(e) => {
                e.currentTarget.src = '/default-avatar.png';
              }}
            />
            <div className={`absolute -top-1 -right-1 w-4 h-4 rounded-full ${
              isAvailable ? 'bg-green-500' : 'bg-red-500'
            } border-2 border-[#1C1C1E]`} />
          </div>
          <div className="flex flex-col">
            <span className="font-medium font-inter">{name || 'Unnamed Employee'}</span>
            <span className="text-sm text-gray-400 font-inter">{_id.slice(0, 8)}</span>
          </div>
        </div>

        {/* Details Column */}
        <div className="col-span-2">
          <div className="flex flex-col gap-2">
            <div className="flex items-center gap-2 text-base">
              <FaBriefcase className="text-[#147CE5]" />
              <span>{position || 'No Position'}</span>
            </div>
            <div className="flex items-center gap-2 text-base">
              <FaBuilding className="text-[#147CE5]" />
              <span>{company || 'No Company'}</span>
            </div>
          </div>
        </div>

        {/* Contact Column */}
        <div className="col-span-2">
          <div className="flex flex-col gap-2">
            <div className="flex items-center gap-2 text-base">
              <FaEnvelope className="text-[#147CE5]" />
              <span>{email || 'No Email'}</span>
            </div>
            <div className="flex items-center gap-2 text-base">
              <FaUserTie className="text-[#147CE5]" />
              <span>{gender || 'Not Specified'}</span>
            </div>
          </div>
        </div>

        {/* Status Column */}
        <div className="col-span-1">
          <div className="flex flex-col gap-2">
            <div className="flex items-center gap-2 text-base">
              <FaUserClock className="text-[#147CE5]" />
              <span>Total Hours:</span>
              <span>{totalHours} hrs</span>
            </div>
            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
              isAvailable 
                ? 'bg-green-100 text-green-800' 
                : 'bg-red-100 text-red-800'
            }`}>
              {isAvailable ? 'Available' : 'Unavailable'}
            </span>
          </div>
        </div>

        {/* Actions Column */}
        <div className="col-span-1">
          <div className="flex items-center gap-2">
            <Tooltip title="Schedule">
              <IconButton
                onClick={onSchedule}
                className="text-white bg-[#147CE5] hover:bg-[#0B69D2] p-2.5 rounded-full"
              >
                <FilterTiltShiftIcon fontSize="medium" className="text-white text-xl" />
              </IconButton>
            </Tooltip>
            
            <Tooltip title="Edit">
              <IconButton
                onClick={onEdit}
                className="text-white bg-[#FFB340] hover:bg-[#FFA726] p-2.5 rounded-full"
              >
                <EditIcon fontSize="medium" className="text-white text-xl" />
              </IconButton>
            </Tooltip>
            
            <Tooltip title="Delete">
              <IconButton
                onClick={onDelete}
                className="text-white bg-[#FF453A] hover:bg-[#FF3B30] p-2.5 rounded-full"
              >
                <DeleteIcon fontSize="medium" className="text-white text-xl" />
              </IconButton>
            </Tooltip>
          </div>
        </div>
      </div>
    </div>
  );
}
