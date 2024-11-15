import React, { useEffect, useState } from 'react';
import EmployeeForm from './EmployeeForm';
import { EmployeeShow } from './EmployeeShow';
import { Modal, Button, CircularProgress } from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';
import EditIcon from '@mui/icons-material/Edit';
import EventModal from '../Shifts/CalendarComponents/EventModal';
import FilterTiltShiftIcon from '@mui/icons-material/FilterTiltShift';
import PersonAddIcon from '@mui/icons-material/PersonAdd';
import FilterListIcon from '@mui/icons-material/FilterList';
import BusinessIcon from '@mui/icons-material/Business';
import WcIcon from '@mui/icons-material/Wc';
import WorkIcon from '@mui/icons-material/Work';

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
  const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(null);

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
    <div className="min-h-screen bg-[#000000] bg-opacity-95 text-white p-8">
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center justify-between mb-12">
          <h1 className="text-5xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-[#A3A5AE] to-[#D3D3D3]">
            Employee Management
          </h1>
          <Button
            variant="contained"
            onClick={() => setOpenEditModal(true)}
            className="bg-[#147CE5] hover:bg-[#0B69D2] transform hover:scale-105 transition-all"
            startIcon={<PersonAddIcon />}
          >
            Add Employee
          </Button>
        </div>

        <div className="bg-[#1C1C1E] rounded-xl p-6 mb-8 shadow-xl backdrop-blur-lg">
          <div className="flex items-center gap-4 flex-wrap">
            <FilterListIcon className="text-[#147CE5]" />
            <div className="flex gap-4 flex-1 flex-wrap">
              <div className="flex items-center gap-2 min-w-[200px]">
                <BusinessIcon className="text-[#147CE5]" />
                <select 
                  name="company" 
                  onChange={handleFilterChange}
                  className="w-full bg-[#2C2C2E] text-white rounded-lg p-2.5 border border-[#3A3A3C] focus:ring-2 focus:ring-[#147CE5] focus:border-[#147CE5]"
                >
                  {filterOptions.companies.map((company) => (
                    <option key={company} value={company}>{company}</option>
                  ))}
                </select>
              </div>

              <div className="flex items-center gap-2 min-w-[200px]">
                <WcIcon className="text-[#147CE5]" />
                <select 
                  name="gender" 
                  onChange={handleFilterChange}
                  className="w-full bg-[#2C2C2E] text-white rounded-lg p-2.5 border border-[#3A3A3C] focus:ring-2 focus:ring-[#147CE5] focus:border-[#147CE5]"
                >
                  {filterOptions.genders.map((gender) => (
                    <option key={gender} value={gender}>{gender}</option>
                  ))}
                </select>
              </div>

              <div className="flex items-center gap-2 min-w-[200px]">
                <WorkIcon className="text-[#147CE5]" />
                <select 
                  name="role" 
                  onChange={handleFilterChange}
                  className="w-full bg-[#2C2C2E] text-white rounded-lg p-2.5 border border-[#3A3A3C] focus:ring-2 focus:ring-[#147CE5] focus:border-[#147CE5]"
                >
                  {filterOptions.roles.map((role) => (
                    <option key={role} value={role}>{role}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>
        </div>

        {loading ? (
          <div className="flex justify-center items-center h-64">
            <CircularProgress className="text-[#147CE5]" />
          </div>
        ) : employeeCount > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {employees.map((employee) => (
              <div key={employee._id} className="bg-[#1C1C1E] rounded-xl overflow-hidden shadow-xl transform hover:scale-[1.02] transition-all duration-300">
                <div className="p-6">
                  <EmployeeShow {...employee} />
                  <div className="mt-4 flex justify-between items-center pt-4 border-t border-[#3A3A3C]">
                    <Button
                      onClick={() => handleOpenEventModal(employee)}
                      startIcon={<FilterTiltShiftIcon />}
                      className="text-[#147CE5] hover:text-[#0B69D2]"
                    >
                      Schedule
                    </Button>
                    <Button
                      onClick={() => handleOpenEditModal(employee)}
                      startIcon={<EditIcon />}
                      className="text-[#FFB340] hover:text-[#FFA726]"
                    >
                      Edit
                    </Button>
                    <Button
                      onClick={() => handleOpenDeleteModal(employee._id)}
                      startIcon={<DeleteIcon />}
                      className="text-[#FF453A] hover:text-[#FF3B30]"
                    >
                      Delete
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-12 bg-[#1C1C1E] rounded-xl">
            <p className="text-xl text-[#98989F]">No employees to display</p>
          </div>
        )}

        <Modal open={showEventModal} onClose={() => setShowEventModal(false)}>
          <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-full max-w-2xl">
            <EventModal employee={selectedEmployee} company={selectedEmployee?.company} />
          </div>
        </Modal>

        <Modal open={openDeleteModal} onClose={handleCloseDeleteModal}>
          <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-[#1C1C1E] text-white p-8 rounded-xl shadow-2xl w-full max-w-md">
            <h2 className="text-2xl font-bold mb-4">Confirm Deletion</h2>
            <p className="text-[#98989F] mb-6">Are you sure you want to delete this employee? This action cannot be undone.</p>
            <div className="flex justify-end gap-4">
              <Button 
                onClick={handleCloseDeleteModal}
                variant="outlined"
                className="text-[#98989F] border-[#3A3A3C] hover:bg-[#2C2C2E]"
              >
                Cancel
              </Button>
              <Button 
                onClick={handleDeleteEmployee}
                variant="contained"
                className="bg-[#FF453A] hover:bg-[#FF3B30]"
                startIcon={<DeleteIcon />}
              >
                Delete
              </Button>
            </div>
          </div>
        </Modal>

        <EmployeeForm 
          open={openEditModal} 
          onClose={handleCloseEditModal} 
          employee={editedEmployee} 
          setEmployees={setEmployees}
        />
      </div>
    </div>
  );
}

export default Employees;
