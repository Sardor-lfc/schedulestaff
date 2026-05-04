import React from 'react';
import { CalendarDays } from 'lucide-react';

interface LeaveHeaderProps {
  activeTab: 'dashboard' | 'approvals';
  setActiveTab: (tab: 'dashboard' | 'approvals') => void;
}

const LeaveHeader: React.FC<LeaveHeaderProps> = ({ activeTab, setActiveTab }) => {
  return (
    <div className="bg-white dark:bg-gray-800 rounded-2xl sm:rounded-3xl p-5 sm:p-8 shadow-sm border border-gray-200 dark:border-gray-700 mb-6 sm:mb-8">
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 lg:gap-6 mb-2">
        <div className="flex items-center space-x-3 sm:space-x-4 min-w-0">
          <div className="p-3 sm:p-4 bg-blue-50 dark:bg-blue-900/20 rounded-xl shrink-0">
            <CalendarDays className="w-6 h-6 sm:w-8 sm:h-8 text-blue-600 dark:text-blue-400" />
          </div>
          <div className="min-w-0">
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black text-gray-900 dark:text-white tracking-tight font-['Poppins',_sans-serif] leading-tight">
              Leave Management
            </h1>
            <p className="text-sm sm:text-base lg:text-lg text-gray-600 dark:text-gray-400 mt-1 sm:mt-2 font-medium leading-relaxed font-['Inter',_system-ui,_sans-serif]">
              Streamline team time-off requests and track leave balances
            </p>
          </div>
        </div>

        <div className="flex bg-gray-100 dark:bg-gray-700 rounded-lg p-1 self-start lg:self-auto">
          <button
            onClick={() => setActiveTab('dashboard')}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
              activeTab === 'dashboard'
                ? 'bg-white dark:bg-gray-600 text-gray-900 dark:text-white shadow-sm'
                : 'text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white'
            }`}
          >
            Dashboard
          </button>
          <button
            onClick={() => setActiveTab('approvals')}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
              activeTab === 'approvals'
                ? 'bg-white dark:bg-gray-600 text-gray-900 dark:text-white shadow-sm'
                : 'text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white'
            }`}
          >
            Approvals
          </button>
        </div>
      </div>
    </div>
  );
};

export default LeaveHeader;