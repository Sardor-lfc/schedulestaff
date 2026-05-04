import React from 'react';
import { Plus, Download, Settings, Search, ChevronLeft, ChevronRight } from 'lucide-react';

interface LeaveControlsProps {
  searchTerm: string;
  setSearchTerm: (term: string) => void;
  currentDate: Date;
  onPreviousMonth: () => void;
  onNextMonth: () => void;
  onOpenAddModal: () => void;
  onOpenAllowanceModal: () => void;
  onDownloadPDF: () => void;
}

const LeaveControls: React.FC<LeaveControlsProps> = ({
  searchTerm,
  setSearchTerm,
  currentDate,
  onPreviousMonth,
  onNextMonth,
  onOpenAddModal,
  onOpenAllowanceModal,
  onDownloadPDF
}) => {
  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl p-4 sm:p-6 shadow-sm border border-gray-200 dark:border-gray-700 mb-6 sm:mb-8">
      <div className="flex flex-col lg:flex-row gap-4 lg:gap-6 items-start lg:items-center justify-between">
        {/* Action Buttons */}
        <div className="flex flex-wrap items-center gap-2 sm:gap-4 w-full lg:w-auto">
          <button
            onClick={onOpenAddModal}
            className="flex items-center space-x-2 px-4 sm:px-6 py-2.5 sm:py-3 bg-blue-600 hover:bg-blue-700 text-white text-sm sm:text-base font-medium rounded-xl shadow-sm hover:shadow-md transition-all duration-200"
          >
            <Plus className="w-4 h-4" />
            <span>Add Leave</span>
          </button>

          <button
            onClick={onDownloadPDF}
            className="flex items-center space-x-2 px-4 sm:px-6 py-2.5 sm:py-3 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-300 text-sm sm:text-base font-medium rounded-xl transition-all duration-200"
          >
            <Download className="w-4 h-4" />
            <span>Export PDF</span>
          </button>

          <button
            onClick={onOpenAllowanceModal}
            className="flex items-center space-x-2 px-4 sm:px-6 py-2.5 sm:py-3 bg-green-600 hover:bg-green-700 text-white text-sm sm:text-base font-medium rounded-xl shadow-sm hover:shadow-md transition-all duration-200"
          >
            <Settings className="w-4 h-4" />
            <span>Set Allowance</span>
          </button>
        </div>

        {/* Search and Date Navigation */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 w-full lg:w-auto">
          {/* Search Input */}
          <div className="relative flex-1 sm:flex-none">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <input
              type="text"
              placeholder="Search employees..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 pr-4 py-3 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 w-full sm:w-64 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 font-['Inter',_system-ui,_sans-serif]"
            />
          </div>

          {/* Date Navigation */}
          <div className="flex items-center space-x-2 bg-gray-50 dark:bg-gray-700 rounded-xl p-2 border border-gray-200 dark:border-gray-600">
            <button
              onClick={onPreviousMonth}
              className="p-2 hover:bg-gray-200 dark:hover:bg-gray-600 rounded-lg transition-colors duration-200"
            >
              <ChevronLeft className="w-4 h-4 text-gray-600 dark:text-gray-400" />
            </button>
            <div className="px-4 py-2 text-sm font-semibold text-gray-900 dark:text-white min-w-[140px] text-center font-['Poppins',_sans-serif]">
              {currentDate.toLocaleString('default', { month: 'long', year: 'numeric' })}
            </div>
            <button
              onClick={onNextMonth}
              className="p-2 hover:bg-gray-200 dark:hover:bg-gray-600 rounded-lg transition-colors duration-200"
            >
              <ChevronRight className="w-4 h-4 text-gray-600 dark:text-gray-400" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LeaveControls;