import React, { useEffect, useState } from 'react';
import EmployeeForm from './EmployeeForm';
import { EmployeeShow } from './EmployeeShow';
import { Modal, Button, CircularProgress } from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';
import EditIcon from '@mui/icons-material/Edit';
import EventModal from '../Shifts/CalendarComponents/EventModal'; // Import EventModal
import FilterTiltShiftIcon from '@mui/icons-material/FilterTiltShift'; // Import the FilterTiltShiftIcon

// Define the Employee interface
export interface Employee {
  _id: string;
  name: string;
  position: string;
  company: string;
  gender: string;
  email: string;
  picture: string;
}

type FilterOptionsKeys = 'companies' | 'genders' | 'roles';

function Employees() {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [employeeCount, setEmployeeCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    company: 'All',
    gender: 'All',
    role: 'All',
  });
  const [filterOptions, setFilterOptions] = useState<{
    companies: string[];
    genders: string[];
    roles: string[];
  }>({
    companies: ['All'],
    genders: ['All'],
    roles: ['All'],
  });

  const [openDeleteModal, setOpenDeleteModal] = useState(false);
  const [selectedEmployeeId, setSelectedEmployeeId] = useState<string | null>(null);
  const [openEditModal, setOpenEditModal] = useState(false);
  const [editedEmployee, setEditedEmployee] = useState<Employee | null>(null);
  const [showEventModal, setShowEventModal] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(null); // State to track selected employee

  useEffect(() => {
    getAllEmployees();
  }, [filters]);

  const getAllEmployees = async () => {
    setLoading(true);
    let url = 'http://localhost:4000/employees';
    const params = new URLSearchParams();

    if (filters.company !== 'All') params.append('company', filters.company);
    if (filters.gender !== 'All') params.append('gender', filters.gender);
    if (filters.role !== 'All') params.append('role', filters.role);

    if (params.toString()) url += `?${params.toString()}`;

    try {
      const response = await fetch(url);
      if (!response.ok) throw new Error('Network response was not ok');
      const data: Employee[] = await response.json();
      setEmployees(data);
      setEmployeeCount(data.length);
      updateFilterOptions(data);
    } catch (error) {
      console.error('Error fetching employees:', error);
    } finally {
      setLoading(false);
    }
  };

  const updateFilterOptions = (employees: Employee[]) => {
    const companies = new Set(['All']);
    const genders = new Set(['All']);
    const roles = new Set(['All']);

    employees.forEach((employee) => {
      companies.add(employee.company);
      genders.add(employee.gender);
      roles.add(employee.position);
    });

    setFilterOptions({
      companies: Array.from(companies),
      genders: Array.from(genders),
      roles: Array.from(roles),
    });
  };

  const handleFilterChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFilters((prevFilters) => ({
      ...prevFilters,
      [name]: value,
    }));
  };

  const handleDeleteEmployee = async () => {
    if (selectedEmployeeId) {
      try {
        const response = await fetch(`http://localhost:4000/employees/${selectedEmployeeId}`, {
          method: 'DELETE',
        });
        if (response.ok) {
          setEmployees((prevEmployees) =>
            prevEmployees.filter((emp) => emp._id !== selectedEmployeeId),
          );
          setEmployeeCount((prevCount) => prevCount - 1);
          handleCloseDeleteModal();
        } else {
          throw new Error('Failed to delete employee');
        }
      } catch (error) {
        console.error('Error deleting employee:', error);
      }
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

  const handleOpenEditModal = (employee: Employee) => {
    setEditedEmployee(employee);
    setOpenEditModal(true);
  };

  const handleCloseEditModal = () => {
    setOpenEditModal(false);
    setEditedEmployee(null);
  };

  const handleOpenEventModal = (employee: Employee) => {
    setSelectedEmployee(employee);
    setShowEventModal(true);
  };

  return (
    <div className="min-h-screen bg-gradient-to-r from-gray-900 via-gray-800 to-gray-900 text-white p-4">
      <h1 className="text-center text-4xl font-bold py-6">Employee Management</h1>
      <div className="flex justify-between items-center mb-4">
        <div className="flex space-x-4">
          <select name="company" onChange={handleFilterChange} className="bg-gray-700 text-white rounded-md p-2">
            {filterOptions.companies.map((company) => (
              <option key={company} value={company} className="bg-gray-600">
                {company}
              </option>
            ))}
          </select>
          <select name="gender" onChange={handleFilterChange} className="bg-gray-700 text-white rounded-md p-2">
            {filterOptions.genders.map((gender) => (
              <option key={gender} value={gender} className="bg-gray-600">
                {gender}
              </option>
            ))}
          </select>
          <select name="role" onChange={handleFilterChange} className="bg-gray-700 text-white rounded-md p-2">
            {filterOptions.roles.map((role) => (
              <option key={role} value={role} className="bg-gray-600">
                {role}
              </option>
            ))}
          </select>
        </div>
        <div>
          <Button
            variant="contained"
            onClick={() => setOpenEditModal(true)}
            className="bg-blue-600 hover:bg-blue-700"
          >
            Add Employee
          </Button>
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center">
          <CircularProgress color="inherit" />
        </div>
      ) : employeeCount > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {employees.map((employee) => (
            <div key={employee._id} className="bg-gray-700 rounded-lg shadow-lg p-4 flex flex-col transition-transform transform hover:scale-105">
              <EmployeeShow {...employee} />
              <div className="mt-2 flex justify-between">
                <button
                  onClick={() => handleOpenEventModal(employee)}
                  className="text-blue-400 hover:underline flex items-center"
                >
                  <FilterTiltShiftIcon className="mr-1" /> Select for Event
                </button>
                <button
                  onClick={() => handleOpenEditModal(employee)}
                  className="text-yellow-400 hover:underline flex items-center"
                >
                  <EditIcon className="mr-1" /> Edit
                </button>
                <button
                  onClick={() => handleOpenDeleteModal(employee._id)}
                  className="text-red-400 hover:underline flex items-center"
                >
                  <DeleteIcon className="mr-1" /> Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <p className="text-center text-gray-400">No employees to display</p>
      )}

      {/* Render EventModal */}
      <Modal open={showEventModal} onClose={() => setShowEventModal(false)}>
        <EventModal employee={selectedEmployee} company={selectedEmployee?.company} />
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal open={openDeleteModal} onClose={handleCloseDeleteModal}>
        <div className="bg-white p-6 rounded-lg shadow-lg">
          <h2 className="text-lg font-semibold text-gray-700">Confirm Deletion</h2>
          <p className="text-gray-600">Are you sure you want to delete this employee?</p>
          <div className="flex justify-end mt-4">
            <Button onClick={handleCloseDeleteModal} color="secondary">
              Cancel
            </Button>
            <Button onClick={handleDeleteEmployee} color="primary">
              Delete
            </Button>
          </div>
        </div>
      </Modal>

      {/* Edit Employee Modal */}
      <EmployeeForm open={openEditModal} onClose={handleCloseEditModal} employee={editedEmployee} setEmployees={function (value: React.SetStateAction<Employee[]>): void {
        throw new Error('Function not implemented.');
      } } />

    </div>
  );
}

export default Employees;
