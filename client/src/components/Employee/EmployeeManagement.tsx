import React, { useState, useEffect } from 'react';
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

  const handleOpenProfileModal = async (employee: Employee) => {
    // Fetch the latest employee data from the server
    try {
      const response = await fetch(`${process.env.REACT_APP_SERVER_URL}/employees/${employee._id}`, {
        credentials: 'include',
      });

      if (response.ok) {
        const latestEmployee = await response.json();
        console.log('Employee data fetched from database:', latestEmployee);
        setProfileEmployee(latestEmployee);
      } else {
        console.error('Failed to fetch employee:', response.status);
        setProfileEmployee(employee);
      }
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
      const response = await fetch(`${process.env.REACT_APP_SERVER_URL}/employees/${updatedEmployee._id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify(updatedEmployee),
      });

      if (!response.ok) {
        throw new Error('Failed to update employee');
      }

      const savedEmployee = await response.json();

      setEmployees(prev =>
        prev.map(emp => emp._id === savedEmployee._id ? savedEmployee : emp)
      );
      setProfileEmployee(savedEmployee);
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