import React, { useEffect, useState } from 'react';
import EmployeeForm from './EmployeeForm';
import { Modal, Button, CircularProgress, IconButton, Tooltip } from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';
import EditIcon from '@mui/icons-material/Edit';
import EventModal from '../Shifts/CalendarComponents/EventModal';
import FilterTiltShiftIcon from '@mui/icons-material/FilterTiltShift';
import PersonAddIcon from '@mui/icons-material/PersonAdd';
import FilterListIcon from '@mui/icons-material/FilterList';
import BusinessIcon from '@mui/icons-material/Business';
import WcIcon from '@mui/icons-material/Wc';
import WorkIcon from '@mui/icons-material/Work';
import SmartToyIcon from '@mui/icons-material/SmartToy';
import { Employee } from '../../types/employee';
import { EmployeeShow } from './EmployeeShow';
//import '@fontsource/inter';
//
//const primaryColor = localStorage.getItem('primaryColor') || '#'; // Default color
//const secondaryColor = localStorage.getItem('secondaryColor') || '#'; // Default color

type FilterOptionsKeys = 'companies' | 'genders' | 'roles';

interface FilterState {
  company: string;
  gender: string;
  role: string;
}

function Employees() {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [employeeCount, setEmployeeCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState<FilterState>({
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
  const [aiInput, setAiInput] = useState('');
  const [availableCompanies, setAvailableCompanies] = useState<string[]>([]);

  const [openDeleteModal, setOpenDeleteModal] = useState(false);
  const [selectedEmployeeId, setSelectedEmployeeId] = useState<string | null>(null);
  const [openEditModal, setOpenEditModal] = useState(false);
  const [editedEmployee, setEditedEmployee] = useState<Employee | null>(null);
  const [showEventModal, setShowEventModal] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(null);
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  useEffect(() => {
    getAllEmployees();
  }, [filters]);

  useEffect(() => {
    return () => {
      setOpenDeleteModal(false);
      setOpenEditModal(false);
      setShowEventModal(false);
    };
  }, []);

  useEffect(() => {
    const fetchCompanies = async () => {
      try {
        const response = await fetch(`${process.env.REACT_APP_CLIENT_LOCALHOST_URL}/companyshow`);
        const data = await response.json();
        if (Array.isArray(data)) {
          const companyNames = data.map(company => company.companyName);
          setAvailableCompanies(['All', ...companyNames]);
          setFilterOptions(prev => ({
            ...prev,
            companies: ['All', ...companyNames]
          }));
        }
      } catch (error) {
        console.error('Error fetching companies:', error);
      }
    };

    fetchCompanies();
  }, []);

  const getAllEmployees = async () => {
    const controller = new AbortController();
    setLoading(true);
    try {
      let url = `${process.env.REACT_APP_CLIENT_LOCALHOST_URL}/employees`;
      const params = new URLSearchParams();

      if (filters.company !== 'All') params.append('company', filters.company);
      if (filters.gender !== 'All') params.append('gender', filters.gender);
      if (filters.role !== 'All') params.append('position', filters.role);

      if (params.toString()) url += `?${params.toString()}`;

      const response = await fetch(url, {
        signal: controller.signal
      });
      if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
      const data: Employee[] = await response.json();
      setEmployees(data);
      setEmployeeCount(data.length);
      updateFilterOptions(data);
    } catch (error: unknown) {
      if (error instanceof Error && error.name === 'AbortError') return;
      console.error('Error fetching employees:', error);
      setEmployees([]);
      setEmployeeCount(0);
    } finally {
      setLoading(false);
    }
    
    return () => controller.abort();
  };

  const updateFilterOptions = (employees: Employee[]) => {
    const newFilterOptions = employees.reduce(
      (acc, employee) => {
        acc.genders.add(employee.gender || 'Unknown');
        acc.roles.add(employee.position || 'Unknown');
        return acc;
      },
      {
        companies: new Set(availableCompanies),
        genders: new Set(['All']),
        roles: new Set(['All']),
      }
    );

    setFilterOptions({
      companies: Array.from(newFilterOptions.companies),
      genders: Array.from(newFilterOptions.genders),
      roles: Array.from(newFilterOptions.roles),
    });
  };

  const handleFilterChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFilters((prevFilters) => ({
      ...prevFilters,
      [name]: value,
    }));
    getAllEmployees();
  };

  const handleDeleteEmployee = async () => {
    if (selectedEmployeeId) {
      setActionLoading(selectedEmployeeId);
      try {
        const response = await fetch(`${process.env.REACT_APP_CLIENT_LOCALHOST_URL}/employees/${selectedEmployeeId}`, {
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
      } finally {
        setActionLoading(null);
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

  const handleOpenEditModal = (employee: Employee | null = null) => {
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

  const handleCloseEventModal = () => {
    setShowEventModal(false);
    setSelectedEmployee(null);
  };

  const handleAskAi = () => {
    console.log('AI clicked');
    setAiInput('');
  };

  return (
    <div className="min-h-screen font-inter" style={{ 
      backgroundColor: 'var(--bg-color)', 
      color: 'var(--text-color)', 
      borderColor: 'var(--border-color)',
      fontFamily: 'Inter, sans-serif'
    }}>
      <div className="max-w-7xl mx-auto">
        {/* Header Section */}
        <div className="flex items-center justify-between mb-6   p-4 rounded-lg border-solid border-2 " style={{ backgroundColor: 'var(--bg-color)', color: 'var(--text-color)',borderColor: 'var(--border-color)'  }}>
          <div className="flex items-center gap-4">
            <h1 className="text-3xl font-bold text-white">
              Employee Management
            </h1>
            <span className="bg-[#147CE5] px-3 py-1 rounded-full text-sm">
              {employeeCount} Employees
            </span>
          </div>
          <Button
            variant="contained"
            onClick={() => handleOpenEditModal()}
            className="bg-[#147CE5] hover:bg-[#0B69D2] transform hover:scale-105 transition-all text-sm text-white"
            startIcon={<PersonAddIcon />}
          >
            Add Employee
          </Button>
        </div>

        {/* Filters Section */}
        <div className="  rounded-lg p-4 mb-6 shadow-xl border-solid border-2 border-sky-500" style={{ backgroundColor: 'var(--bg-color)', color: 'var(--text-color)',borderColor: 'var(--border-color)' }} >
          <div className="flex items-center gap-4 mb-4">
            <FilterListIcon className="text-[#147CE5]" />
            <h2 className="text-lg font-semibold">Filters</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[
              { icon: <BusinessIcon />, name: 'company', label: 'Company', options: filterOptions.companies },
              { icon: <WcIcon />, name: 'gender', label: 'Gender', options: filterOptions.genders },
              { icon: <WorkIcon />, name: 'role', label: 'Role', options: filterOptions.roles }
            ].map(({ icon, name, label, options }) => (
              <div key={name} className="relative">
                <div className="absolute left-3 top-1/2 -translate-y-1/2 text-[#147CE5]">
                  {icon}
                </div>
                <select 
                  name={name}
                  onChange={handleFilterChange}
                  value={filters[name as keyof typeof filters]}
                  className="w-full bg-[#2C2C2E] text-white rounded-lg pl-10 pr-4 py-3 border border-[#3A3A3C] focus:ring-2 focus:ring-[#147CE5] focus:border-[#147CE5] appearance-none"
                  aria-label={label}
                >
                  {options.map((option) => (
                    <option key={option} value={option}>
                      {option === 'All' ? `All ${label}s` : option}
                    </option>
                  ))}
                </select>
              </div>
            ))}
          </div>
        </div>

        {/* AI Input Section */}
        <div className="bg-[#1C1C1E] rounded-lg p-4 mb-6 shadow-xl">
         
          <div className="flex gap-4">
            <input
              type="text"
              value={aiInput}
              onChange={(e) => setAiInput(e.target.value)}
              placeholder="Ask anything about employees..."
              className="flex-1 bg-[#2C2C2E] text-white rounded-lg px-4 py-3 border border-[#3A3A3C] focus:ring-2 focus:ring-[#147CE5] focus:border-[#147CE5] outline-none"
            />
            <Button
              variant="contained"
              onClick={handleAskAi}
              className="bg-[#147CE5] hover:bg-[#0B69D2] transform hover:scale-105 transition-all text-sm text-white"
              startIcon={<SmartToyIcon />}
            >
              Ask AI
            </Button>
          </div>
        </div>

        {/* Employees List Section */}
        <ErrorBoundary fallback={<div className="text-red-500">Something went wrong loading employees.</div>}>
          {loading ? (
            <div className="flex justify-center items-center h-48">
              <CircularProgress className="text-[#147CE5]" />
            </div>
          ) : employeeCount > 0 ? (
            <div className="  rounded-lg overflow-hidden border-solid border-2 border-sky-500" style={{ backgroundColor: 'var(--bg-color)', color: 'var(--text-color)',borderColor: 'var(--border-color)' }}>
              {/* Table Header */}
              <div className="grid grid-cols-7 gap-4 p-4 border-b border-[#3A3A3C] font-medium">
                <div className="col-span-1">Employee</div>
                <div className="col-span-2">Details</div>
                <div className="col-span-2">Contact</div>
                <div className="col-span-1">Status</div>
                <div className="col-span-1">Actions</div>
              </div>
              
              {/* Table Body */}
              <div className="divide-y divide-[#3A3A3C]">
                {employees.map((employee) => (
                  <EmployeeShow 
                    key={employee._id} 
                    {...employee} 
                    hoursWorked={70}
                    onEdit={() => handleOpenEditModal(employee)}
                    onDelete={() => handleOpenDeleteModal(employee._id)}
                    onSchedule={() => handleOpenEventModal(employee)}
                  />
                ))}
              </div>
            </div>
          ) : (
            <div className="text-center py-12 bg-[#1C1C1E] rounded-lg">
              <p className="text-lg text-gray-400">No employees found</p>
            </div>
          )}
        </ErrorBoundary>

        {showEventModal && selectedEmployee && (
          <Modal 
            open={showEventModal} 
            onClose={handleCloseEventModal}
            className="overflow-y-auto"
          >
            <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-full max-w-xl">
              <EventModal 
                employee={selectedEmployee}
                company={selectedEmployee.company}
                onClose={handleCloseEventModal}
              />
            </div>
          </Modal>
        )}

        <Modal open={openDeleteModal} onClose={handleCloseDeleteModal}>
          <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-[#1C1C1E] text-white p-6 rounded-lg shadow-2xl w-full max-w-sm">
            <h2 className="text-xl font-bold mb-3">Confirm Deletion</h2>
            <p className="text-white text-sm mb-4">Are you sure you want to delete this employee? This action cannot be undone.</p>
            <div className="flex justify-end gap-3">
              <Button 
                onClick={handleCloseDeleteModal}
                variant="outlined"
                size="small"
                className="text-white border-[#3A3A3C] hover:bg-[#2C2C2E]"
              >
                Cancel
              </Button>
              <Button 
                onClick={handleDeleteEmployee}
                variant="contained"
                size="small"
                className="bg-[#FF453A] hover:bg-[#FF3B30] text-white"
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

class ErrorBoundary extends React.Component<
  { children: React.ReactNode; fallback: React.ReactNode },
  { hasError: boolean }
> {
  constructor(props: { children: React.ReactNode; fallback: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

export default Employees;
