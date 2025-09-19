import React from 'react';
import { Menu, Plus, Users } from 'lucide-react';
import { Button } from '../../../ui/button';

interface EmployeeHeaderProps {
  employeeCount: number;
  onOpenSidebar: () => void;
  onAddEmployee: () => void;
}

export const EmployeeHeader: React.FC<EmployeeHeaderProps> = ({
  employeeCount,
  onOpenSidebar,
  onAddEmployee
}) => {
  return (
    <div className="sticky top-0 z-30 bg-white border-b border-gray-100 p-4 lg:p-6">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div className="flex items-center space-x-4">
          <button
            onClick={onOpenSidebar}
            className="lg:hidden p-2 text-gray-600 hover:text-gray-900 rounded-lg hover:bg-gray-100 transition-colors"
          >
            <Menu className="w-6 h-6" />
          </button>

          <div>
            <h1 className="text-2xl lg:text-3xl font-semibold text-gray-900">
              Staff
            </h1>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center space-x-2 px-3 py-2 bg-gray-50 rounded-lg border border-gray-100">
            <Users className="w-4 h-4 text-gray-600" />
            <span className="text-gray-700 font-medium text-sm">{employeeCount} members</span>
          </div>

          <Button
            onClick={onAddEmployee}
            className="bg-gray-900 hover:bg-gray-800 text-white"
          >
            <Plus className="w-4 h-4 mr-2" />
            <span className="hidden sm:inline">Add Member</span>
            <span className="sm:hidden">Add</span>
          </Button>
        </div>
      </div>
    </div>
  );
};