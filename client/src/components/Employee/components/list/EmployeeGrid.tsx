import React from 'react';
import { Users } from 'lucide-react';
import { Employee } from '../../../../types/employee';
import { Button } from '../../../ui/button';
import EmployeeCard from './EmployeeCard';
import { Skeleton } from '../../../ui/skeleton';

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

// same layout as EmployeeCard so the grid doesn't jump
function EmployeeCardSkeleton() {
  return (
    <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl p-6">
      <div className="flex items-start space-x-4">
        <Skeleton className="w-14 h-14 rounded-full flex-shrink-0" />
        <div className="flex-1 space-y-2">
          <Skeleton className="h-5 w-32" />
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-4 w-40" />
        </div>
      </div>
      <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700 space-y-2">
        <Skeleton className="h-4 w-36" />
        <Skeleton className="h-4 w-20" />
        <Skeleton className="h-1.5 w-full rounded-full mt-3" />
      </div>
      <div className="flex gap-2 mt-4">
        <Skeleton className="h-9 flex-1 rounded-lg" />
        <Skeleton className="h-9 w-9 rounded-lg" />
        <Skeleton className="h-9 w-9 rounded-lg" />
      </div>
    </div>
  );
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
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <EmployeeCardSkeleton key={i} />
        ))}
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