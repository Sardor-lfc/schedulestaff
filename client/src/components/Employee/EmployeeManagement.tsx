import React, { useState } from 'react';
import { Employee } from '../../types/employee';
import { EmployeeList } from './EmployeeList';
import { EmployeeProfile } from './components/profile/EmployeeProfile';
import EmployeeForm from './EmployeeForm';

export const EmployeeManagement: React.FC = () => {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [openEditModal, setOpenEditModal] = useState(false);
  const [editedEmployee, setEditedEmployee] = useState<Employee | null>(null);
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [profileEmployee, setProfileEmployee] = useState<Employee | null>(null);

  const handleOpenEditModal = (employee: Employee | null = null) => {
    setEditedEmployee(employee);
    setOpenEditModal(true);
  };

  const handleCloseEditModal = () => {
    setOpenEditModal(false);
    setEditedEmployee(null);
  };

  const handleOpenProfileModal = (employee: Employee) => {
    setProfileEmployee(employee);
    setShowProfileModal(true);
  };

  const handleCloseProfileModal = () => {
    setShowProfileModal(false);
    setProfileEmployee(null);
  };

  const handleEmployeeUpdate = (updatedEmployee: Employee) => {
    setEmployees(prev =>
      prev.map(emp => emp._id === updatedEmployee._id ? updatedEmployee : emp)
    );
    setProfileEmployee(updatedEmployee);
  };

  return (
    <>
      <EmployeeList
        onOpenForm={handleOpenEditModal}
        onOpenProfile={handleOpenProfileModal}
      />

      <EmployeeForm
        open={openEditModal}
        onClose={handleCloseEditModal}
        employee={editedEmployee}
        setEmployees={setEmployees}
      />

      {showProfileModal && profileEmployee && (
        <EmployeeProfile
          employee={profileEmployee}
          onEmployeeUpdate={handleEmployeeUpdate}
          onClose={handleCloseProfileModal}
        />
      )}
    </>
  );
};