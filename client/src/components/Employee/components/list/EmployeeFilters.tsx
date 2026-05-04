import React from 'react';
import { Filter, X, Users, Building2 } from 'lucide-react';
import { Button } from '../../../ui/button';

interface FilterState {
  company: string;
  gender: string;
  role: string;
}

interface FilterOptions {
  companies: string[];
  genders: string[];
  roles: string[];
}

interface EmployeeFiltersProps {
  filters: FilterState;
  filterOptions: FilterOptions;
  employeeCount: number;
  uniqueCompaniesCount: number;
  sidebarOpen: boolean;
  onFilterChange: (e: React.ChangeEvent<HTMLSelectElement>) => void;
  onResetFilters: () => void;
  onCloseSidebar: () => void;
}

export const EmployeeFilters: React.FC<EmployeeFiltersProps> = ({
  filters,
  filterOptions,
  employeeCount,
  uniqueCompaniesCount,
  sidebarOpen,
  onFilterChange,
  onResetFilters,
  onCloseSidebar
}) => {
  return (
    <div className={`fixed inset-y-0 left-0 z-50 w-80 max-w-[85vw] lg:max-w-none pt-20 lg:pt-0 bg-white dark:bg-gray-800 shadow-xl border-r border-gray-200 dark:border-gray-700 transform transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static lg:inset-0 ${
      sidebarOpen ? 'translate-x-0' : '-translate-x-full'
    }`}>
      <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900/50">
        <h2 className="text-xl font-bold text-gray-900 dark:text-white flex items-center">
          <Filter className="w-5 h-5 mr-3 text-blue-600 dark:text-blue-400" />
          Filters
        </h2>
        <button
          onClick={onCloseSidebar}
          className="lg:hidden p-2 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="p-6 space-y-6">
        <div className="grid grid-cols-1 gap-4">
          <div className="p-5 rounded-xl bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-900/30 dark:to-blue-800/30 border border-blue-200 dark:border-blue-800 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-3xl font-bold text-blue-900 dark:text-blue-300">{employeeCount}</p>
                <p className="text-sm font-semibold text-blue-700 dark:text-blue-400 mt-1">Total Employees</p>
              </div>
              <Users className="w-8 h-8 text-blue-600 dark:text-blue-400" />
            </div>
          </div>
          <div className="p-5 rounded-xl bg-gradient-to-br from-purple-50 to-purple-100 dark:from-purple-900/30 dark:to-purple-800/30 border border-purple-200 dark:border-purple-800 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-3xl font-bold text-purple-900 dark:text-purple-300">{uniqueCompaniesCount}</p>
                <p className="text-sm font-semibold text-purple-700 dark:text-purple-400 mt-1">Companies</p>
              </div>
              <Building2 className="w-8 h-8 text-purple-600 dark:text-purple-400" />
            </div>
          </div>
        </div>

        <div className="space-y-4">
          {[
            { name: 'company', label: 'Company', options: filterOptions.companies },
            { name: 'gender', label: 'Gender', options: filterOptions.genders },
            { name: 'role', label: 'Position', options: filterOptions.roles },
          ].map((filter) => (
            <div key={filter.name} className="space-y-2">
              <label className="text-sm font-bold text-gray-900 dark:text-gray-200">
                {filter.label}
              </label>
              <select
                name={filter.name}
                value={filters[filter.name as keyof FilterState]}
                onChange={onFilterChange}
                className="w-full px-4 py-3 bg-white dark:bg-gray-700 border-2 border-gray-300 dark:border-gray-600 rounded-lg text-gray-900 dark:text-white font-medium focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
              >
                {filter.options.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            </div>
          ))}
        </div>

        <Button
          onClick={onResetFilters}
          variant="outline"
          className="w-full font-semibold text-gray-900 dark:text-gray-200 border-2 border-gray-300 dark:border-gray-600 hover:bg-gray-100 dark:hover:bg-gray-700"
        >
          Reset Filters
        </Button>
      </div>
    </div>
  );
};