import React from 'react';
import { Filter, Download, Plus, MoreVertical } from 'lucide-react';
import { useUserContext } from '../../../UserContext';
import { can } from '../../../utils/permissions';

interface HeaderActionsProps {
  showFilters: boolean;
  onToggleFilters: () => void;
  onExport: () => void;
  onNewShift: () => void;
}

const HeaderActions: React.FC<HeaderActionsProps> = ({
  showFilters,
  onToggleFilters,
  onExport,
  onNewShift
}) => {
  const userContext = useUserContext();
  const canManage = can(userContext?.userInfo?.role, 'schedule.manage');

  return (
    <div className="flex flex-wrap items-center gap-2 sm:gap-3">
      <button
        onClick={onToggleFilters}
        className={`inline-flex items-center px-4 py-2.5 text-sm font-semibold rounded-xl transition-all duration-200 ${
          showFilters
            ? 'bg-gray-100/80 dark:bg-gray-800/80 text-black dark:text-white'
            : 'text-gray-500 dark:text-gray-400 hover:text-black dark:hover:text-white hover:bg-gray-50/80 dark:hover:bg-gray-900/80'
        }`}
      >
        <Filter className="w-4 h-4 mr-2.5" />
        Filter
      </button>

      <button
        onClick={onExport}
        className="inline-flex items-center px-4 py-2.5 text-sm font-semibold text-gray-500 dark:text-gray-400 hover:text-black dark:hover:text-white hover:bg-gray-50/80 dark:hover:bg-gray-900/80 rounded-xl transition-all duration-200"
        title="Export to CSV"
      >
        <Download className="w-4 h-4 mr-2.5" />
        Export
      </button>

      {canManage && <div className="h-6 w-px bg-gray-200 dark:bg-gray-700"></div>}

      {canManage && (
        <button
          onClick={onNewShift}
          className="inline-flex items-center px-5 py-2.5 text-sm font-semibold text-white bg-black hover:bg-gray-800 dark:bg-gray-700 dark:hover:bg-gray-600 rounded-xl transition-all duration-200 shadow-sm"
        >
          <Plus className="w-4 h-4 mr-2.5" />
          New Shift
        </button>
      )}

      <button className="p-2.5 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 hover:bg-gray-50/80 dark:hover:bg-gray-900/80 rounded-xl transition-all duration-200">
        <MoreVertical className="w-4 h-4" />
      </button>
    </div>
  );
};

export default HeaderActions;
