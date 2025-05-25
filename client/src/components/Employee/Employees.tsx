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
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        {/* Header Section */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-6 p-4 rounded-lg border-solid border-2 gap-4" style={{ backgroundColor: 'var(--bg-color)', color: 'var(--text-color)',borderColor: 'var(--border-color)'  }}>
          <div className="flex items-center gap-4 flex-wrap">
            <h1 className="text-xl sm:text-2xl md:text-3xl font-bold text-white">
              Employee Management
            </h1>
            <span className="bg-[#147CE5] px-3 py-1 rounded-full text-sm">
              {employeeCount} Employees
            </span>
          </div>
          <Button
            variant="contained"
            onClick={() => handleOpenEditModal()}
            className="bg-[#147CE5] hover:bg-[#0B69D2] transform hover:scale-105 transition-all text-sm text-white w-full sm:w-auto"
            startIcon={<PersonAddIcon />}
          >
            Add Employee
          </Button>
        </div>

        {/* Filters Section */}
        <div className="rounded-lg p-4 mb-6 shadow-xl border-solid border-2" style={{ backgroundColor: 'var(--bg-color)', color: 'var(--text-color)',borderColor: 'var(--border-color)' }} >
          <div className="flex items-center gap-4 mb-4">
            <FilterListIcon className="text-[#147CE5]" />
            <h2 className="text-lg font-semibold">Filters</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[
              { icon: <BusinessIcon />, name: 'company', label: 'Company', options: filterOptions.companies },
              { icon: <WcIcon />, name: 'gender', label: 'Gender', options: filterOptions.genders },
              { icon: <WorkIcon />, name: 'role', label: 'Role', options: filterOptions.roles },
            ].map((filter) => (
              <div key={filter.name} className="relative" style={{ backgroundColor: 'var(--bg-color)', color: 'var(--text-color)' }}>
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  {filter.icon}
                </div>
                <select
                  name={filter.name}
                  value={filters[filter.name as keyof FilterState]}
                  onChange={handleFilterChange}
                  className="appearance-none block w-full pl-10 pr-10 py-2 border-solid border-2 rounded-lg text-base"
                  style={{ backgroundColor: 'var(--bg-color)', color: 'var(--text-color)',borderColor: 'var(--border-color)' }}
                >
                  {filter.options.map((option) => (
                    <option key={option} value={option} style={{ backgroundColor: 'var(--bg-color)', color: 'var(--text-color)' }}>
                      {option}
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
        {loading ? (
          <div className="flex justify-center items-center h-64">
            <CircularProgress />
          </div>
        ) : employees.length > 0 ? (
          <div className="overflow-x-auto">
            <div className="min-w-full">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                {employees.map((employee) => (
                  <div
                    key={employee._id}
                    className="bg-[#1A2233] border-solid border-2 rounded-lg overflow-hidden hover:shadow-xl transition-all duration-300 flex flex-col"
                    style={{ backgroundColor: 'var(--bg-color)', color: 'var(--text-color)',borderColor: 'var(--border-color)' }}
                  >
                    <div className="p-4 flex items-start justify-between gap-2">
                      <div className="flex items-center gap-4">
                        <div className="h-12 w-12 rounded-full overflow-hidden bg-blue-600 flex items-center justify-center">
                          {employee.picture ? (
                            <img
                              src={employee.picture}
                              alt={employee.name}
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <span className="text-lg font-bold text-white">
                              {employee.name.charAt(0)}
                            </span>
                          )}
                        </div>
                        <div>
                          <h3 className="font-semibold text-lg mb-1">{employee.name}</h3>
                          <p className="text-sm text-gray-400">{employee.position}</p>
                        </div>
                      </div>
                      <div className="flex flex-col gap-2">
                        <Tooltip title="Schedule Shift">
                          <IconButton
                            size="small"
                            onClick={() => handleOpenEventModal(employee)}
                            className="text-blue-500 hover:text-blue-400"
                          >
                            <FilterTiltShiftIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="Edit">
                          <IconButton
                            size="small"
                            onClick={() => handleOpenEditModal(employee)}
                            className="text-yellow-500 hover:text-yellow-400"
                            disabled={actionLoading === employee._id}
                          >
                            <EditIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="Delete">
                          <IconButton
                            size="small"
                            onClick={() => handleOpenDeleteModal(employee._id)}
                            className="text-red-500 hover:text-red-400"
                            disabled={actionLoading === employee._id}
                          >
                            {actionLoading === employee._id ? (
                              <CircularProgress size={20} />
                            ) : (
                              <DeleteIcon fontSize="small" />
                            )}
                          </IconButton>
                        </Tooltip>
                      </div>
                    </div>
                    <div className="px-4 pb-4 mt-auto">
                      <div className="mb-2 flex items-center gap-2">
                        <BusinessIcon fontSize="small" className="text-gray-400" />
                        <span className="text-sm">{employee.company}</span>
                      </div>
                      <div className="mb-2 flex items-center gap-2">
                        <WcIcon fontSize="small" className="text-gray-400" />
                        <span className="text-sm">{employee.gender}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-gray-400">{employee.email}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div className="text-center py-12 rounded-lg bg-gray-800">
            <h3 className="text-xl font-semibold mb-2">No Employees Found</h3>
            <p className="text-gray-400 mb-6">There are no employees matching your criteria.</p>
            <Button
              variant="contained"
              onClick={() => {
                setFilters({ company: 'All', gender: 'All', role: 'All' });
                getAllEmployees();
              }}
              className="bg-[#147CE5] hover:bg-[#0B69D2]"
            >
              Reset Filters
            </Button>
          </div>
        )}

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
