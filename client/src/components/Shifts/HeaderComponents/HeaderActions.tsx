import React from 'react';
import { Filter, Download, Plus, MoreVertical } from 'lucide-react';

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
  return (
    <div className="flex items-center space-x-3">
      <button
        onClick={onToggleFilters}
        className={`inline-flex items-center px-4 py-2.5 text-sm font-semibold rounded-xl transition-all duration-200 ${
          showFilters
            ? 'bg-gray-100/80 text-black'
            : 'text-gray-500 hover:text-black hover:bg-gray-50/80'
        }`}
      >
        <Filter className="w-4 h-4 mr-2.5" />
        Filter
      </button>

      <button
        onClick={onExport}
        className="inline-flex items-center px-4 py-2.5 text-sm font-semibold text-gray-500 hover:text-black hover:bg-gray-50/80 rounded-xl transition-all duration-200"
        title="Export to CSV"
      >
        <Download className="w-4 h-4 mr-2.5" />
        Export
      </button>

      <div className="h-6 w-px bg-gray-200"></div>

      <button
        onClick={onNewShift}
        className="inline-flex items-center px-5 py-2.5 text-sm font-semibold text-white bg-black hover:bg-gray-800 rounded-xl transition-all duration-200 shadow-sm"
      >
        <Plus className="w-4 h-4 mr-2.5" />
        New Shift
      </button>

      <button className="p-2.5 text-gray-400 hover:text-gray-600 hover:bg-gray-50/80 rounded-xl transition-all duration-200">
        <MoreVertical className="w-4 h-4" />
      </button>
    </div>
  );
};

export default HeaderActions;