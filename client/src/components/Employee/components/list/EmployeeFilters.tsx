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
    <div className={`fixed inset-y-0 left-0 z-50 w-80 bg-white shadow-lg border-r border-gray-100 transform transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static lg:inset-0 ${
      sidebarOpen ? 'translate-x-0' : '-translate-x-full'
    }`}>
      <div className="flex items-center justify-between p-6 border-b border-gray-100">
        <h2 className="text-lg font-semibold text-gray-900 flex items-center">
          <Filter className="w-5 h-5 mr-3 text-gray-600" />
          Filters
        </h2>
        <button
          onClick={onCloseSidebar}
          className="lg:hidden p-2 text-gray-400 hover:text-gray-600 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="p-6 space-y-6">
        <div className="grid grid-cols-1 gap-4">
          <div className="p-4 rounded-lg bg-gray-50 border border-gray-100">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-2xl font-semibold text-gray-900">{employeeCount}</p>
                <p className="text-sm text-gray-600">Total Employees</p>
              </div>
              <Users className="w-6 h-6 text-gray-400" />
            </div>
          </div>
          <div className="p-4 rounded-lg bg-gray-50 border border-gray-100">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-2xl font-semibold text-gray-900">{uniqueCompaniesCount}</p>
                <p className="text-sm text-gray-600">Companies</p>
              </div>
              <Building2 className="w-6 h-6 text-gray-400" />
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
              <label className="text-sm font-medium text-gray-700">
                {filter.label}
              </label>
              <select
                name={filter.name}
                value={filters[filter.name as keyof FilterState]}
                onChange={onFilterChange}
                className="w-full px-3 py-2 bg-white border border-gray-200 rounded-lg text-gray-900 focus:outline-none focus:ring-2 focus:ring-gray-900 focus:border-transparent transition-all"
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
          className="w-full"
        >
          Reset Filters
        </Button>
      </div>
    </div>
  );
};