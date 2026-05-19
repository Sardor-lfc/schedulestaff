import React from 'react';
import { ChevronDown, Plus } from 'lucide-react';
import { ShiftTemplate } from '../context/GlobalContext';
import { Employee } from '../../../types/employee';
import { DateRange } from './types';

interface Props {
  shiftTemplates: ShiftTemplate[];
  employees: Employee[];
  selectedTemplate: ShiftTemplate | null;
  onTemplateChange: (template: ShiftTemplate | null) => void;
  dateRange: DateRange;
  onDateRangeChange: (range: DateRange) => void;
  selectedEmployees: string[];
  onSelectedEmployeesChange: (ids: string[]) => void;
  onGenerate: () => void;
}

const TemplateGenerator = ({
  shiftTemplates,
  employees,
  selectedTemplate,
  onTemplateChange,
  dateRange,
  onDateRangeChange,
  selectedEmployees,
  onSelectedEmployeesChange,
  onGenerate
}: Props) => {
  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-100 dark:border-gray-700 shadow-sm">
      <div className="p-6 border-b border-gray-100 dark:border-gray-700">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Generate from Template</h3>
        <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">Quickly create multiple shifts using a template</p>
      </div>

      <div className="p-6 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="space-y-3">
            <label className="block text-sm font-medium text-gray-900 dark:text-white">Template</label>
            <div className="relative">
              <select
                value={selectedTemplate?.id || ''}
                onChange={(e) => {
                  const template = shiftTemplates.find(t => t.id === Number(e.target.value));
                  onTemplateChange(template || null);
                }}
                className="w-full px-4 py-3 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-black dark:focus:ring-blue-400 focus:border-black dark:focus:border-blue-400 text-sm text-gray-900 dark:text-white appearance-none"
              >
                <option value="">Select a template...</option>
                {shiftTemplates.map((template) => (
                  <option key={template.id} value={template.id}>
                    {template.name} ({template.time} - {template.timeEnd})
                  </option>
                ))}
              </select>
              <ChevronDown className="absolute right-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
            </div>
          </div>

          <div className="space-y-3">
            <label className="block text-sm font-medium text-gray-900 dark:text-white">Start Date</label>
            <input
              type="date"
              value={dateRange.startDate}
              onChange={(e) => onDateRangeChange({ ...dateRange, startDate: e.target.value })}
              className="w-full px-4 py-3 text-sm border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-900 text-gray-900 dark:text-white rounded-xl focus:outline-none focus:ring-2 focus:ring-black dark:focus:ring-blue-400 focus:border-black dark:focus:border-blue-400"
            />
          </div>

          <div className="space-y-3">
            <label className="block text-sm font-medium text-gray-900 dark:text-white">End Date</label>
            <input
              type="date"
              value={dateRange.endDate}
              onChange={(e) => onDateRangeChange({ ...dateRange, endDate: e.target.value })}
              className="w-full px-4 py-3 text-sm border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-900 text-gray-900 dark:text-white rounded-xl focus:outline-none focus:ring-2 focus:ring-black dark:focus:ring-blue-400 focus:border-black dark:focus:border-blue-400"
            />
          </div>

          <div className="space-y-3">
            <label className="block text-sm font-medium text-gray-900 dark:text-white">Employees</label>
            <select
              multiple
              value={selectedEmployees}
              onChange={(e) => onSelectedEmployeesChange(Array.from(e.target.selectedOptions, option => option.value))}
              className="w-full px-4 py-3 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-black dark:focus:ring-blue-400 focus:border-black dark:focus:border-blue-400 text-sm text-gray-900 dark:text-white"
              size={3}
            >
              {employees.map((employee) => (
                <option key={employee._id} value={employee._id}>
                  {employee.name} - {employee.company}
                </option>
              ))}
            </select>
          </div>
        </div>

        <button
          onClick={onGenerate}
          disabled={!selectedTemplate || selectedEmployees.length === 0}
          className="inline-flex items-center px-6 py-3 text-sm font-medium text-white bg-black hover:bg-gray-800 dark:bg-gray-700 dark:hover:bg-gray-600 disabled:bg-gray-300 dark:disabled:bg-gray-600 rounded-xl transition-all duration-200 disabled:cursor-not-allowed"
        >
          <Plus className="w-4 h-4 mr-2" />
          Generate Shifts
        </button>
      </div>
    </div>
  );
};

export default TemplateGenerator;
