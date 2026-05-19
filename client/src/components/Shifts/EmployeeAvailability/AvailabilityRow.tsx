import React from 'react';
import { CheckCircle, XCircle, Clock, Edit, Save, X } from 'lucide-react';
import { EmployeeAvailability as AvailabilityType } from '../context/GlobalContext';

interface Props {
  dayValue: number;
  dayLabel: string;
  availability?: AvailabilityType;
  isEditing: boolean;
  tempAvailability: AvailabilityType | null;
  onTempChange: (next: AvailabilityType | null) => void;
  onStartEdit: () => void;
  onSaveEdit: () => void;
  onCancelEdit: () => void;
  onToggleAvailable: () => void;
  onAdd: () => void;
}

const AvailabilityRow = ({
  dayLabel,
  availability,
  isEditing,
  tempAvailability,
  onTempChange,
  onStartEdit,
  onSaveEdit,
  onCancelEdit,
  onToggleAvailable,
  onAdd
}: Props) => {
  return (
    <div className="flex items-center justify-between p-4 border border-gray-100 dark:border-gray-700 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-700 transition-all duration-200">
      <div className="flex items-center space-x-4">
        <div className="w-20 text-sm font-medium text-gray-900 dark:text-white">{dayLabel}</div>

        {availability ? (
          <div className="flex items-center space-x-4">
            <div className={`flex items-center space-x-2 ${
              availability.isAvailable ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'
            }`}>
              {availability.isAvailable ? <CheckCircle className="w-5 h-5" /> : <XCircle className="w-5 h-5" />}
              <span className="text-sm font-medium">
                {availability.isAvailable ? 'Available' : 'Unavailable'}
              </span>
            </div>

            {availability.isAvailable && (
              <div className="flex items-center space-x-2">
                <Clock className="w-4 h-4 text-gray-500 dark:text-gray-400" />
                {isEditing ? (
                  <div className="flex items-center space-x-2">
                    <input
                      type="time"
                      value={tempAvailability?.startTime || ''}
                      onChange={(e) => onTempChange(tempAvailability ? { ...tempAvailability, startTime: e.target.value } : null)}
                      className="px-3 py-2 text-sm border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-900 text-gray-900 dark:text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-black dark:focus:ring-blue-400 focus:border-black dark:focus:border-blue-400"
                    />
                    <span className="text-gray-500 dark:text-gray-400">to</span>
                    <input
                      type="time"
                      value={tempAvailability?.endTime || ''}
                      onChange={(e) => onTempChange(tempAvailability ? { ...tempAvailability, endTime: e.target.value } : null)}
                      className="px-3 py-2 text-sm border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-900 text-gray-900 dark:text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-black dark:focus:ring-blue-400 focus:border-black dark:focus:border-blue-400"
                    />
                  </div>
                ) : (
                  <span className="text-sm text-gray-600 dark:text-gray-400">
                    {availability.startTime} - {availability.endTime}
                  </span>
                )}
              </div>
            )}
          </div>
        ) : (
          <div className="text-sm text-gray-500 dark:text-gray-400">No availability set</div>
        )}
      </div>

      <div className="flex items-center space-x-2">
        {availability ? (
          isEditing ? (
            <>
              <button
                onClick={onSaveEdit}
                className="p-2 text-green-600 hover:text-green-800 hover:bg-green-50 dark:hover:bg-green-900/30 rounded-lg transition-all duration-200"
              >
                <Save className="w-4 h-4" />
              </button>
              <button
                onClick={onCancelEdit}
                className="p-2 text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700 rounded-lg transition-all duration-200"
              >
                <X className="w-4 h-4" />
              </button>
            </>
          ) : (
            <>
              <button
                onClick={onStartEdit}
                className="p-2 text-gray-600 dark:text-gray-400 hover:text-black dark:hover:text-white hover:bg-gray-50 dark:hover:bg-gray-700 rounded-lg transition-all duration-200"
              >
                <Edit className="w-4 h-4" />
              </button>
              <button
                onClick={onToggleAvailable}
                className={`p-2 rounded-lg transition-all duration-200 ${
                  availability.isAvailable
                    ? 'text-red-600 hover:text-red-800 hover:bg-red-50 dark:hover:bg-red-900/30'
                    : 'text-green-600 hover:text-green-800 hover:bg-green-50 dark:hover:bg-green-900/30'
                }`}
              >
                {availability.isAvailable ? <XCircle className="w-4 h-4" /> : <CheckCircle className="w-4 h-4" />}
              </button>
            </>
          )
        ) : (
          <button
            onClick={onAdd}
            className="px-4 py-2 text-sm bg-black hover:bg-gray-800 dark:bg-gray-700 dark:hover:bg-gray-600 text-white rounded-lg transition-all duration-200"
          >
            Set Available
          </button>
        )}
      </div>
    </div>
  );
};

export default AvailabilityRow;
