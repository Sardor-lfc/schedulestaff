import React from 'react';
import { Filter, Search, X } from 'lucide-react';
import { Input } from '../shared/ui/Input';
import { Button } from '../shared/ui/Button';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  search: string;
  onSearchChange: (v: string) => void;
  category: string;
  onCategoryChange: (v: string) => void;
  city: string;
  onCityChange: (v: string) => void;
  categories: string[];
  cities: string[];
  onReset: () => void;
}

const CompanyFilters = ({
  isOpen,
  onClose,
  search,
  onSearchChange,
  category,
  onCategoryChange,
  city,
  onCityChange,
  categories,
  cities,
  onReset
}: Props) => {
  return (
    <div className={`fixed inset-y-0 left-0 z-50 w-72 max-w-[85vw] lg:max-w-none pt-20 lg:pt-0 bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 shadow-sm transform transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static lg:inset-0 ${
      isOpen ? 'translate-x-0' : '-translate-x-full'
    }`}>
      <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700">
        <h2 className="text-base font-semibold text-gray-900 dark:text-white flex items-center gap-2">
          <Filter className="w-4 h-4 text-gray-600" />
          Filters
        </h2>
        <Button
          variant="ghost"
          size="icon"
          onClick={onClose}
          className="lg:hidden"
        >
          <X className="w-5 h-5" />
        </Button>
      </div>

      <div className="p-6 space-y-6">
        <Input
          label="Search Companies"
          icon={<Search className="w-4 h-4" />}
          placeholder="Search by name or city..."
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
        />

        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Category</label>
          <select
            value={category}
            onChange={(e) => onCategoryChange(e.target.value)}
            className="w-full px-3 py-2.5 text-sm border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-white rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 transition-colors"
          >
            {categories.map((option) => (
              <option key={option} value={option}>{option}</option>
            ))}
          </select>
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-700 dark:text-gray-300">City</label>
          <select
            value={city}
            onChange={(e) => onCityChange(e.target.value)}
            className="w-full px-3 py-2.5 text-sm border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-white rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 transition-colors"
          >
            {cities.map((option) => (
              <option key={option} value={option}>{option}</option>
            ))}
          </select>
        </div>

        <Button
          variant="outline"
          onClick={onReset}
          className="w-full"
        >
          Reset Filters
        </Button>
      </div>
    </div>
  );
};

export default CompanyFilters;
