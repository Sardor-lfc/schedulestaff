import React from 'react';
import { Users } from 'lucide-react';
import { Employee } from '../../../../types/employee';
import { Button } from '../../../ui/button';
import EmployeeCard from './EmployeeCard';

interface EmployeeGridProps {
  employees: Employee[];
  loading: boolean;
  actionLoading: string | null;
  onViewProfile: (employee: Employee) => void;
  onSchedule: (employee: Employee) => void;
  onEdit: (employee: Employee) => void;
  onDelete: (employeeId: string) => void;
  onInvite: (employee: Employee) => void;
  onAddEmployee: () => void;
}

export const EmployeeGrid: React.FC<EmployeeGridProps> = ({
  employees,
  loading,
  actionLoading,
  onViewProfile,
  onSchedule,
  onEdit,
  onDelete,
  onInvite,
  onAddEmployee
}) => {
  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="w-8 h-8 border-4 border-gray-200 border-t-gray-900 rounded-full animate-spin"></div>
      </div>
    );
  }

  if (employees.length === 0) {
    return (
      <div className="text-center py-16">
        <div className="w-16 h-16 mx-auto mb-6 bg-gray-100 rounded-full flex items-center justify-center">
          <Users className="w-8 h-8 text-gray-400" />
        </div>
        <h3 className="text-lg font-medium text-gray-900 mb-2">No employees found</h3>
        <p className="text-gray-600 mb-6">
          Try adjusting your filters or add a new employee.
        </p>
        <Button
          onClick={onAddEmployee}
          className="bg-gray-900 hover:bg-gray-800"
        >
          Add First Member
        </Button>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
      {employees.map((employee) => (
        <EmployeeCard
          key={employee._id}
          employee={employee}
          actionLoading={actionLoading}
          onViewProfile={onViewProfile}
          onSchedule={onSchedule}
          onEdit={onEdit}
          onDelete={onDelete}
          onInvite={onInvite}
        />
      ))}
    </div>
  );
};