import React from 'react';
import { Employee } from '../../../../types/employee';

interface EmploymentDetailsSectionProps {
  formData: Employee;
  onFieldChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onSelectChange: (field: keyof Employee, value: string | Date | number | undefined) => void;
}

export const EmploymentDetailsSection: React.FC<EmploymentDetailsSectionProps> = ({
  formData,
  onFieldChange,
  onSelectChange
}) => {
  return (
    <div className="space-y-4">
      <h4 className="text-md font-medium text-gray-900 border-b border-gray-200 pb-2">Employment Details</h4>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-700">
            Employment Status
          </label>
          <select
            name="employmentStatus"
            value={formData.employmentStatus}
            onChange={(e) => onSelectChange('employmentStatus', e.target.value)}
            className="w-full px-3 py-2 bg-white border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-900 focus:border-transparent transition-all text-gray-900 appearance-none"
          >
            <option value="Active">Active</option>
            <option value="Inactive">Inactive</option>
            <option value="Terminated">Terminated</option>
            <option value="On Leave">On Leave</option>
          </select>
        </div>
        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-700">
            Work Type
          </label>
          <select
            name="workType"
            value={formData.workType}
            onChange={(e) => onSelectChange('workType', e.target.value)}
            className="w-full px-3 py-2 bg-white border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-900 focus:border-transparent transition-all text-gray-900 appearance-none"
          >
            <option value="Full-time">Full-time</option>
            <option value="Part-time">Part-time</option>
            <option value="Contract">Contract</option>
            <option value="Intern">Intern</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-700">
            Hire Date
          </label>
          <input
            type="date"
            name="hireDate"
            value={formData.hireDate ? new Date(formData.hireDate).toISOString().split('T')[0] : ''}
            onChange={(e) => onSelectChange('hireDate', e.target.value ? new Date(e.target.value) : undefined)}
            className="w-full px-3 py-2 bg-white border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-900 focus:border-transparent transition-all text-gray-900"
          />
        </div>
        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-700">
            Salary (Optional)
          </label>
          <input
            type="number"
            name="salary"
            value={formData.salary || ''}
            onChange={(e) => onSelectChange('salary', e.target.value ? Number(e.target.value) : undefined)}
            placeholder="Annual salary"
            min="0"
            step="1000"
            className="w-full px-3 py-2 bg-white border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-900 focus:border-transparent transition-all text-gray-900 placeholder-gray-500"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-700">
            Hourly Rate (Optional)
          </label>
          <input
            type="number"
            name="hourlyRate"
            value={formData.hourlyRate || ''}
            onChange={(e) => onSelectChange('hourlyRate', e.target.value ? Number(e.target.value) : undefined)}
            placeholder="$0.00"
            min="0"
            step="0.01"
            className="w-full px-3 py-2 bg-white border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-900 focus:border-transparent transition-all text-gray-900 placeholder-gray-500"
          />
        </div>
      </div>
    </div>
  );
};