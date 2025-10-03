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
    <div className="sticky top-20 z-30 bg-white border-b border-gray-200 p-4 lg:p-6 shadow-sm">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div className="flex items-center space-x-4">
          <button
            onClick={onOpenSidebar}
            className="lg:hidden p-2 text-gray-700 hover:text-gray-900 rounded-lg hover:bg-gray-100 transition-colors"
          >
            <Menu className="w-6 h-6" />
          </button>

          <div>
            <h1 className="text-2xl lg:text-3xl font-bold text-gray-900">
              Staff
            </h1>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center space-x-2 px-4 py-2 bg-blue-50 rounded-lg border border-blue-200">
            <Users className="w-5 h-5 text-blue-700" />
            <span className="text-blue-900 font-semibold text-sm">{employeeCount} members</span>
          </div>

          <Button
            onClick={onAddEmployee}
            className="bg-blue-600 hover:bg-blue-700 text-white font-semibold shadow-md hover:shadow-lg transition-all"
          >
            <Plus className="w-5 h-5 mr-2" />
            <span className="hidden sm:inline">Add Member</span>
            <span className="sm:hidden">Add</span>
          </Button>
        </div>
      </div>
    </div>
  );
};