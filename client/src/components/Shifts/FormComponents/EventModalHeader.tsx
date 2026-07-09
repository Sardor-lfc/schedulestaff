import React from 'react';
import { Users, Trash2, X } from 'lucide-react';
import dayjs, { Dayjs } from 'dayjs';

interface EventModalHeaderProps {
  selectedEvent: any;
  daySelected: Dayjs | null;
  onClose: () => void;
  onDelete: () => void;
  canManage?: boolean;
}

const EventModalHeader: React.FC<EventModalHeaderProps> = ({
  selectedEvent,
  daySelected,
  onClose,
  onDelete,
  canManage = true
}) => {
  return (
    <div className="px-6 py-6 border-b border-gray-100/50 dark:border-gray-700/50">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <div className="flex items-center justify-center w-12 h-12 bg-black dark:bg-gray-700 rounded-xl shadow-sm">
            <Users className="w-6 h-6 text-white" />
          </div>
          <div>
            <h2 className="text-2xl font-semibold text-gray-900 dark:text-white tracking-tight">
              {!canManage ? 'Shift Details' : selectedEvent ? 'Edit Shift' : 'Create Shift'}
            </h2>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1 font-medium">
              {daySelected?.format('dddd, MMMM DD, YYYY') || dayjs().format('dddd, MMMM DD, YYYY')}
            </p>
          </div>
        </div>
        <div className="flex items-center space-x-2">
          {selectedEvent && canManage && (
            <button
              type="button"
              onClick={onDelete}
              className="inline-flex items-center px-4 py-2 text-sm font-semibold text-red-600 dark:text-red-400 hover:text-red-700 dark:hover:text-red-300 hover:bg-red-50/80 dark:hover:bg-red-900/30 rounded-xl transition-all duration-200"
            >
              <Trash2 className="w-4 h-4 mr-2" />
              Delete
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center justify-center w-10 h-10 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 hover:bg-gray-50/80 dark:hover:bg-gray-700/80 rounded-xl transition-all duration-200"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default EventModalHeader;
