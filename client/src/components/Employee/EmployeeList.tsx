import React, { useState, useEffect } from 'react';
import { Modal } from '@mui/material';
import EventModal from '../Shifts/CalendarComponents/EventModal';
import { Employee } from '../../types/employee';
import { useEmployees } from './hooks/useEmployees';
import { EmployeeFilters } from './components/list/EmployeeFilters';
import { EmployeeHeader } from './components/list/EmployeeHeader';
import { EmployeeGrid } from './components/list/EmployeeGrid';
import { DeleteConfirmationModal } from './components/ui/DeleteConfirmationModal';

interface EmployeeListProps {
  onOpenForm: (employee?: Employee) => void;
  onOpenProfile: (employee: Employee) => void;
}

export const EmployeeList: React.FC<EmployeeListProps> = ({
  onOpenForm,
  onOpenProfile
}) => {
  const {
    employees,
    setEmployees,
    employeeCount,
    loading,
    filters,
    setFilters,
    filterOptions,
    deleteEmployee,
  } = useEmployees();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [openDeleteModal, setOpenDeleteModal] = useState(false);
  const [selectedEmployeeId, setSelectedEmployeeId] = useState<string | null>(null);
  const [showEventModal, setShowEventModal] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(null);
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      setOpenDeleteModal(false);
      setShowEventModal(false);
    };
  }, []);

  const handleFilterChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFilters((prevFilters) => ({
      ...prevFilters,
      [name]: value,
    }));
  };

  const handleResetFilters = () => {
    setFilters({ company: 'All', gender: 'All', role: 'All' });
  };

  const handleDeleteEmployee = async () => {
    if (selectedEmployeeId) {
      setActionLoading(selectedEmployeeId);
      const success = await deleteEmployee(selectedEmployeeId);
      if (success) {
        handleCloseDeleteModal();
      }
      setActionLoading(null);
    }
  };

  const handleOpenDeleteModal = (id: string) => {
    setSelectedEmployeeId(id);
    setOpenDeleteModal(true);
  };

  const handleCloseDeleteModal = () => {
    setOpenDeleteModal(false);
    setSelectedEmployeeId(null);
  };

  const handleOpenEventModal = (employee: Employee) => {
    setSelectedEmployee(employee);
    setShowEventModal(true);
  };

  const handleCloseEventModal = () => {
    setShowEventModal(false);
    setSelectedEmployee(null);
  };

  const uniqueCompaniesCount = new Set(employees.map(emp => emp.company)).size;

  return (
    <div className="min-h-screen bg-white dark:bg-gray-900">
      <div className="flex min-h-screen relative mt-2.5">
        <EmployeeFilters
          filters={filters}
          filterOptions={filterOptions}
          employeeCount={employeeCount}
          uniqueCompaniesCount={uniqueCompaniesCount}
          sidebarOpen={sidebarOpen}
          onFilterChange={handleFilterChange}
          onResetFilters={handleResetFilters}
          onCloseSidebar={() => setSidebarOpen(false)}
        />

        {sidebarOpen && (
          <div
            className="fixed inset-0 bg-black bg-opacity-25 z-40 lg:hidden"
            onClick={() => setSidebarOpen(false)}
          ></div>
        )}

        <div className="flex-1 lg:ml-0 mt-20">
          <EmployeeHeader
            employeeCount={employeeCount}
            onOpenSidebar={() => setSidebarOpen(true)}
            onAddEmployee={() => onOpenForm()}
          />

          <div className="p-4 lg:p-6 space-y-6">
            <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-100 dark:border-gray-700">
              <div className="p-6">
                <EmployeeGrid
                  employees={employees}
                  loading={loading}
                  actionLoading={actionLoading}
                  onViewProfile={onOpenProfile}
                  onSchedule={handleOpenEventModal}
                  onEdit={onOpenForm}
                  onDelete={handleOpenDeleteModal}
                  onAddEmployee={() => onOpenForm()}
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {showEventModal && selectedEmployee && (
        <Modal
          open={showEventModal}
          onClose={handleCloseEventModal}
          className="overflow-y-auto"
        >
          <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-full max-w-xl">
            <EventModal
              initialEmployee={selectedEmployee}
              onClose={handleCloseEventModal}
            />
          </div>
        </Modal>
      )}

      <DeleteConfirmationModal
        open={openDeleteModal}
        onClose={handleCloseDeleteModal}
        onConfirm={handleDeleteEmployee}
        loading={actionLoading === selectedEmployeeId}
      />
    </div>
  );
};