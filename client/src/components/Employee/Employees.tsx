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
import EmailIcon from '@mui/icons-material/Email';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import GroupsIcon from '@mui/icons-material/Groups';
import BadgeIcon from '@mui/icons-material/Badge';
import AssessmentIcon from '@mui/icons-material/Assessment';
import MenuIcon from '@mui/icons-material/Menu';
import CloseIcon from '@mui/icons-material/Close';
import ManIcon from '@mui/icons-material/Man';
import WomanIcon from '@mui/icons-material/Woman';
import PersonIcon from '@mui/icons-material/Person';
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
  const [availableCompanies, setAvailableCompanies] = useState<string[]>([]);
  const [sidebarOpen, setSidebarOpen] = useState(false);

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
    console.log('Opening delete modal for employee:', id);
    setSelectedEmployeeId(id);
    setOpenDeleteModal(true);
  };

  const handleCloseDeleteModal = () => {
    setOpenDeleteModal(false);
    setSelectedEmployeeId(null);
  };

  const handleOpenEditModal = (employee: Employee | null = null) => {
    console.log('Opening edit modal for employee:', employee);
    setEditedEmployee(employee);
    setOpenEditModal(true);
  };

  const handleCloseEditModal = () => {
    setOpenEditModal(false);
    setEditedEmployee(null);
  };

  const handleOpenEventModal = (employee: Employee) => {
    console.log('Opening event modal for employee:', employee);
    setSelectedEmployee(employee);
    setShowEventModal(true);
  };

  const handleCloseEventModal = () => {
    setShowEventModal(false);
    setSelectedEmployee(null);
  };

  const stats = [
    {
      title: "Total Employees",
      value: employeeCount,
      icon: GroupsIcon,
      gradient: "from-blue-500 to-blue-600",
      bgGradient: "from-blue-50 to-blue-100",
      change: "+12%",
      trend: "up"
    },
    {
      title: "Active Projects",
      value: new Set(employees.map(emp => emp.company)).size,
      icon: AssessmentIcon,
      gradient: "from-emerald-500 to-teal-600",
      bgGradient: "from-emerald-50 to-teal-100",
      change: "+8%",
      trend: "up"
    },
    {
      title: "Departments",
      value: new Set(employees.map(emp => emp.position)).size,
      icon: BadgeIcon,
      gradient: "from-purple-500 to-purple-600",
      bgGradient: "from-purple-50 to-purple-100",
      change: "+5%",
      trend: "up"
    },
    {
      title: "Growth Rate",
      value: "24%",
      icon: TrendingUpIcon,
      gradient: "from-orange-500 to-amber-600",
      bgGradient: "from-orange-50 to-amber-100",
      change: "+15%",
      trend: "up"
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100">
      {/* Floating background elements */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-gradient-to-br from-blue-400/20 to-purple-600/20 rounded-full blur-3xl"></div>
        <div className="absolute top-40 -left-20 w-60 h-60 bg-gradient-to-br from-emerald-400/20 to-blue-500/20 rounded-full blur-3xl"></div>
        <div className="absolute bottom-20 right-20 w-40 h-40 bg-gradient-to-br from-pink-400/20 to-red-500/20 rounded-full blur-3xl"></div>
      </div>

      <div className="flex min-h-screen relative mt-2.5">
        {/* Left Sidebar - Filters */}
        <div className={`fixed inset-y-0 left-0 z-50 w-80 bg-white/90 backdrop-blur-xl shadow-2xl border-r border-white/50 transform transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static lg:inset-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}>
          <div className="flex items-center justify-between p-6 border-b border-slate-200">
            <h2 className="text-xl font-bold text-slate-800 flex items-center">
              <FilterListIcon className="w-6 h-6 mr-3 text-blue-600" />
              Smart Filters
            </h2>
            <button
              onClick={() => setSidebarOpen(false)}
              className="lg:hidden p-2 text-slate-500 hover:text-slate-700"
            >
              <CloseIcon className="w-5 h-5" />
            </button>
          </div>

          <div className="p-6 space-y-6">
            {/* Stats Mini Cards */}
            <div className="grid grid-cols-2 gap-3">
              {stats.slice(0, 2).map((stat, index) => (
                <div key={index} className={`p-4 rounded-xl bg-gradient-to-br ${stat.bgGradient} border border-white/50`}>
                  <div className={`w-8 h-8 rounded-lg bg-gradient-to-r ${stat.gradient} flex items-center justify-center mb-2`}>
                    <stat.icon className="w-4 h-4 text-white" />
                  </div>
                  <p className="text-2xl font-bold text-slate-800">{stat.value}</p>
                  <p className="text-xs text-slate-600">{stat.title}</p>
                </div>
              ))}
            </div>

            {/* Filter Controls */}
            <div className="space-y-4">
              {[
                { 
                  icon: BusinessIcon, 
                  name: 'company', 
                  label: 'Company', 
                  options: filterOptions.companies,
                  gradient: 'from-blue-500 to-blue-600'
                },
                { 
                  icon: WcIcon, 
                  name: 'gender', 
                  label: 'Gender', 
                  options: filterOptions.genders,
                  gradient: 'from-pink-500 to-pink-600'
                },
                { 
                  icon: WorkIcon, 
                  name: 'role', 
                  label: 'Position', 
                  options: filterOptions.roles,
                  gradient: 'from-green-500 to-green-600'
                },
              ].map((filter) => (
                <div key={filter.name} className="space-y-2">
                  <label className="text-sm font-semibold text-slate-700 flex items-center space-x-2">
                    <div className={`p-1.5 rounded-lg bg-gradient-to-r ${filter.gradient}`}>
                      <filter.icon className="w-3 h-3 text-white" />
                    </div>
                    <span>{filter.label}</span>
                  </label>
                  <select
                    name={filter.name}
                    value={filters[filter.name as keyof FilterState]}
                    onChange={handleFilterChange}
                    className="w-full px-3 py-2 bg-white/80 backdrop-blur-sm border border-slate-200 rounded-lg text-slate-700 font-medium focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300"
                  >
                    {filter.options.map((option) => (
                      <option key={option} value={option}>
                        {option}
                      </option>
                    ))}
                  </select>
                </div>
              ))}
            </div>

            {/* Reset Filters Button */}
            <button
              onClick={() => {
                setFilters({ company: 'All', gender: 'All', role: 'All' });
              }}
              className="w-full px-4 py-2 bg-gradient-to-r from-slate-500 to-slate-600 text-white font-semibold rounded-lg shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-0.5"
            >
              Reset Filters
            </button>
          </div>
        </div>

        {/* Overlay for mobile */}
        {sidebarOpen && (
          <div 
            className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
            onClick={() => setSidebarOpen(false)}
          ></div>
        )}

        {/* Main Content */}
        <div className="flex-1 lg:ml-0">
          {/* Top Header */}
          <div className="sticky top-0 z-30 bg-white/80 backdrop-blur-xl border-b border-white/50 p-4 lg:p-6 shadow-sm">
            <div className="flex items-center justify-between flex-wrap gap-4">
              <div className="flex items-center space-x-4">
                <button
                  onClick={() => setSidebarOpen(true)}
                  className="lg:hidden p-2 text-slate-600 hover:text-slate-800 rounded-lg hover:bg-slate-100 transition-colors"
                >
                  <MenuIcon className="w-6 h-6" />
                </button>
                
                <div>
                  <h1 className="text-2xl lg:text-3xl font-bold bg-gradient-to-r from-slate-800 via-blue-600 to-indigo-600 bg-clip-text text-transparent">
                    Employee Management
                  </h1>
                  <p className="text-slate-600 mt-1 text-sm lg:text-base">Manage your team efficiently</p>
                </div>
              </div>
              
              <div className="flex items-center gap-3">
                <div className="flex items-center space-x-2 px-3 py-2 bg-gradient-to-r from-emerald-50 to-teal-100 rounded-lg border border-emerald-200">
                  <GroupsIcon className="w-4 h-4 text-emerald-600" />
                  <span className="text-emerald-700 font-semibold text-sm">{employeeCount} Active</span>
                </div>
                
                <button
                  onClick={() => handleOpenEditModal()}
                  className="flex items-center gap-2 px-4 lg:px-6 py-2 lg:py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-semibold rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-0.5 text-sm lg:text-base"
                >
                  <PersonAddIcon className="w-4 h-4 lg:w-5 lg:h-5" />
                  <span className="hidden sm:inline">Add Employee</span>
                  <span className="sm:hidden">Add</span>
                </button>
              </div>
            </div>
          </div>

          <div className="p-4 lg:p-6 space-y-6">
            {/* Employee Results */}
            <div className="bg-white/70 backdrop-blur-xl rounded-3xl p-6 shadow-xl border border-white/50">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-bold text-slate-800">
                  Team Members ({employeeCount})
                </h3>
                <div className="flex items-center space-x-2 px-3 py-1.5 bg-gradient-to-r from-emerald-50 to-teal-100 rounded-lg border border-emerald-200">
                  <GroupsIcon className="w-4 h-4 text-emerald-600" />
                  <span className="text-emerald-700 font-semibold text-sm">{employeeCount} Active</span>
                </div>
              </div>

              {loading ? (
                <div className="flex justify-center items-center h-64">
                  <div className="relative">
                    <div className="w-16 h-16 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin"></div>
                    <div className="absolute inset-0 w-16 h-16 border-4 border-transparent border-t-purple-600 rounded-full animate-spin animate-reverse"></div>
                  </div>
                </div>
              ) : employees.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                  {employees.map((employee, index) => (
                    <div
                      key={employee._id}
                      className="group bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-white/50 overflow-hidden hover:shadow-xl transition-all duration-300 hover:-translate-y-1"
                    >
                      {/* Employee Header */}
                      <div className="relative p-6 bg-gradient-to-r from-slate-50 to-blue-50">
                        <div className="flex items-center space-x-4">
                          <div className="relative">
                            <div className="w-14 h-14 rounded-xl overflow-hidden bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center shadow-lg">
                              {employee.picture ? (
                                <img
                                  src={employee.picture}
                                  alt={employee.name}
                                  className="w-full h-full object-cover"
                                />
                              ) : (
                                <>
                                  {employee.gender?.toLowerCase() === 'male' ? (
                                    <ManIcon className="text-3xl text-white" />
                                  ) : employee.gender?.toLowerCase() === 'female' ? (
                                    <WomanIcon className="text-3xl text-white" />
                                  ) : (
                                    <PersonIcon className="text-3xl text-white" />
                                  )}
                                </>
                              )}
                            </div>
                            <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-emerald-500 rounded-full border-2 border-white"></div>
                          </div>
                          <div className="flex-1 min-w-0">
                            <h4 className="text-lg font-bold text-slate-800 truncate">{employee.name}</h4>
                            <p className="text-slate-600 text-sm truncate">{employee.position}</p>
                          </div>
                        </div>
                      </div>

                      {/* Employee Details */}
                      <div className="p-6 pt-4 space-y-3">
                        <div className="flex items-center space-x-2 text-sm">
                          <BusinessIcon className="w-4 h-4 text-blue-600" />
                          <span className="text-slate-700 truncate">{employee.company}</span>
                        </div>
                        
                        <div className="flex items-center space-x-2 text-sm">
                          <WcIcon className="w-4 h-4 text-pink-600" />
                          <span className="text-slate-700">{employee.gender}</span>
                        </div>
                        
                        <div className="flex items-center space-x-2 text-sm">
                          <EmailIcon className="w-4 h-4 text-green-600" />
                          <span className="text-slate-700 truncate">{employee.email}</span>
                        </div>
                      </div>

                      {/* Action Buttons */}
                      <div className="p-6 pt-0 flex justify-center space-x-2">
                        <button
                          onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            handleOpenEventModal(employee);
                          }}
                          className="flex items-center space-x-1 px-3 py-2 bg-gradient-to-r from-blue-500 to-blue-600 text-white text-sm font-semibold rounded-lg shadow hover:shadow-lg transition-all duration-200 hover:-translate-y-0.5"
                        >
                          <FilterTiltShiftIcon className="w-4 h-4" />
                          <span>Schedule</span>
                        </button>
                        
                        <button
                          onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            handleOpenEditModal(employee);
                          }}
                          className="flex items-center space-x-1 px-3 py-2 bg-gradient-to-r from-amber-500 to-orange-600 text-white text-sm font-semibold rounded-lg shadow hover:shadow-lg transition-all duration-200 hover:-translate-y-0.5"
                        >
                          <EditIcon className="w-4 h-4" />
                          <span>Edit</span>
                        </button>
                        
                        <button
                          onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            handleOpenDeleteModal(employee._id);
                          }}
                          disabled={actionLoading === employee._id}
                          className="flex items-center space-x-1 px-3 py-2 bg-gradient-to-r from-red-500 to-red-600 text-white text-sm font-semibold rounded-lg shadow hover:shadow-lg transition-all duration-200 hover:-translate-y-0.5 disabled:opacity-50"
                        >
                          {actionLoading === employee._id ? (
                            <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                          ) : (
                            <DeleteIcon className="w-4 h-4" />
                          )}
                          <span>Delete</span>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-16">
                  <div className="w-20 h-20 mx-auto mb-6 bg-gradient-to-r from-slate-400 to-slate-500 rounded-full flex items-center justify-center">
                    <GroupsIcon className="w-10 h-10 text-white" />
                  </div>
                  <h3 className="text-xl font-bold text-slate-800 mb-2">No Employees Found</h3>
                  <p className="text-slate-600 mb-6">
                    Try adjusting your filters or add a new employee.
                  </p>
                  <button
                    onClick={() => handleOpenEditModal()}
                    className="px-6 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-semibold rounded-xl shadow-lg hover:shadow-xl transition-all duration-300"
                  >
                    Add First Employee
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Modals */}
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
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-white/95 backdrop-blur-xl p-8 rounded-3xl shadow-2xl w-full max-w-md border border-white/50">
          <div className="text-center">
            <div className="w-16 h-16 mx-auto mb-6 bg-gradient-to-r from-red-500 to-red-600 rounded-full flex items-center justify-center">
              <DeleteIcon className="w-8 h-8 text-white" />
            </div>
            <h2 className="text-2xl font-bold text-slate-800 mb-3">Confirm Deletion</h2>
            <p className="text-slate-600 mb-8">
              Are you sure you want to delete this employee? This action cannot be undone.
            </p>
            <div className="flex justify-center gap-4">
              <button 
                onClick={handleCloseDeleteModal}
                className="px-6 py-3 text-slate-600 hover:bg-slate-100 rounded-xl transition-colors duration-200 font-semibold"
              >
                Cancel
              </button>
              <button 
                onClick={handleDeleteEmployee}
                className="px-8 py-3 bg-gradient-to-r from-red-500 to-red-600 text-white font-semibold rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-0.5"
              >
                Delete Employee
              </button>
            </div>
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
