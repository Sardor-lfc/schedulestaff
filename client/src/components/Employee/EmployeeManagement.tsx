import React, { useState } from 'react';
import { Employee } from '../../types/employee';
import { EmployeeList } from './EmployeeList';
import { EmployeeProfile } from './components/profile/EmployeeProfile';
import EmployeeForm from './EmployeeForm';
import { EmployeeService } from './services';
import { useUpdateEmployeeDetails } from './queries';

export const EmployeeManagement: React.FC = () => {
  const [openEditModal, setOpenEditModal] = useState(false);
  const [editedEmployee, setEditedEmployee] = useState<Employee | null>(null);
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [profileEmployee, setProfileEmployee] = useState<Employee | null>(null);

  const updateEmployee = useUpdateEmployeeDetails();

  const handleOpenEditModal = (employee: Employee | null = null) => {
    setEditedEmployee(employee);
    setOpenEditModal(true);
  };

  const handleCloseEditModal = () => {
    setOpenEditModal(false);
    setEditedEmployee(null);
  };

  const handleOpenProfileModal = async (employee: Employee) => {
    // the card only has the list fields, the profile needs the full record
    try {
      const latestEmployee = await EmployeeService.fetchEmployeeById(employee._id);
      setProfileEmployee(latestEmployee);
    } catch (error) {
      console.error('Error fetching employee:', error);
      setProfileEmployee(employee);
    }
    setShowProfileModal(true);
  };

  const handleCloseProfileModal = () => {
    setShowProfileModal(false);
    setProfileEmployee(null);
  };

  const handleEmployeeUpdate = async (updatedEmployee: Employee) => {
    try {
      const saved = await updateEmployee.mutateAsync(updatedEmployee);
      setProfileEmployee(saved);
    } catch (error) {
      console.error('Error updating employee:', error);
    }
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
