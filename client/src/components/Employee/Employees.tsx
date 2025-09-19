import React, { useEffect, useState } from 'react';
import EmployeeForm from './EmployeeForm';
import { Modal } from '@mui/material';
import { Trash2, Edit3, Calendar, Plus, Filter, Menu, X, Users, Building2, Mail, Briefcase, TrendingUp, BarChart3 } from 'lucide-react';
import EventModal from '../Shifts/CalendarComponents/EventModal';
import { Employee } from '../../types/employee';
import { Button } from '../ui/button';
import { cn } from '../../lib/utils';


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
        const response = await fetch(`${process.env.REACT_APP_SERVER_URL}/companyshow`);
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
      let url = `${process.env.REACT_APP_SERVER_URL}/employees`;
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
        const response = await fetch(`${process.env.REACT_APP_SERVER_URL}/employees/${selectedEmployeeId}`, {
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


  return (
    <div className="min-h-screen bg-white">

      <div className="flex min-h-screen relative mt-2.5">
        {/* Left Sidebar - Filters */}
        <div className={`fixed inset-y-0 left-0 z-50 w-80 bg-white shadow-lg border-r border-gray-100 transform transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static lg:inset-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}>
          <div className="flex items-center justify-between p-6 border-b border-gray-100">
            <h2 className="text-lg font-semibold text-gray-900 flex items-center">
              <Filter className="w-5 h-5 mr-3 text-gray-600" />
              Filters
            </h2>
            <button
              onClick={() => setSidebarOpen(false)}
              className="lg:hidden p-2 text-gray-400 hover:text-gray-600 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="p-6 space-y-6">
            {/* Stats Mini Cards */}
            <div className="grid grid-cols-1 gap-4">
              <div className="p-4 rounded-lg bg-gray-50 border border-gray-100">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-2xl font-semibold text-gray-900">{employeeCount}</p>
                    <p className="text-sm text-gray-600">Total Employees</p>
                  </div>
                  <Users className="w-6 h-6 text-gray-400" />
                </div>
              </div>
              <div className="p-4 rounded-lg bg-gray-50 border border-gray-100">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-2xl font-semibold text-gray-900">{new Set(employees.map(emp => emp.company)).size}</p>
                    <p className="text-sm text-gray-600">Companies</p>
                  </div>
                  <Building2 className="w-6 h-6 text-gray-400" />
                </div>
              </div>
            </div>

            {/* Filter Controls */}
            <div className="space-y-4">
              {[
                { name: 'company', label: 'Company', options: filterOptions.companies },
                { name: 'gender', label: 'Gender', options: filterOptions.genders },
                { name: 'role', label: 'Position', options: filterOptions.roles },
              ].map((filter) => (
                <div key={filter.name} className="space-y-2">
                  <label className="text-sm font-medium text-gray-700">
                    {filter.label}
                  </label>
                  <select
                    name={filter.name}
                    value={filters[filter.name as keyof FilterState]}
                    onChange={handleFilterChange}
                    className="w-full px-3 py-2 bg-white border border-gray-200 rounded-lg text-gray-900 focus:outline-none focus:ring-2 focus:ring-gray-900 focus:border-transparent transition-all"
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
            <Button
              onClick={() => {
                setFilters({ company: 'All', gender: 'All', role: 'All' });
              }}
              variant="outline"
              className="w-full"
            >
              Reset Filters
            </Button>
          </div>
        </div>

        {/* Overlay for mobile */}
        {sidebarOpen && (
          <div
            className="fixed inset-0 bg-black bg-opacity-25 z-40 lg:hidden"
            onClick={() => setSidebarOpen(false)}
          ></div>
        )}

        {/* Main Content */}
        <div className="flex-1 lg:ml-0 mt-20">
          {/* Top Header */}
          <div className="sticky top-0 z-30 bg-white border-b border-gray-100 p-4 lg:p-6">
            <div className="flex items-center justify-between flex-wrap gap-4">
              <div className="flex items-center space-x-4">
                <button
                  onClick={() => setSidebarOpen(true)}
                  className="lg:hidden p-2 text-gray-600 hover:text-gray-900 rounded-lg hover:bg-gray-100 transition-colors"
                >
                  <Menu className="w-6 h-6" />
                </button>

                <div>
                  <h1 className="text-2xl lg:text-3xl font-semibold text-gray-900">
                    Staff
                  </h1>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="flex items-center space-x-2 px-3 py-2 bg-gray-50 rounded-lg border border-gray-100">
                  <Users className="w-4 h-4 text-gray-600" />
                  <span className="text-gray-700 font-medium text-sm">{employeeCount} members</span>
                </div>

                <Button
                  onClick={() => handleOpenEditModal()}
                  className="bg-gray-900 hover:bg-gray-800 text-white"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  <span className="hidden sm:inline">Add Member</span>
                  <span className="sm:hidden">Add</span>
                </Button>
              </div>
            </div>
          </div>

          <div className="p-4 lg:p-6 space-y-6">
            {/* Employee Results */}
            <div className="bg-white rounded-lg border border-gray-100">
             

              <div className="p-6">
                {loading ? (
                  <div className="flex justify-center items-center h-64">
                    <div className="w-8 h-8 border-4 border-gray-200 border-t-gray-900 rounded-full animate-spin"></div>
                  </div>
                ) : employees.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                    {employees.map((employee) => (
                      <div
                        key={employee._id}
                        className="bg-white border border-gray-100 rounded-lg p-6 hover:border-gray-200 transition-colors"
                      >
                        <div className="flex items-start space-x-4">
                          <div className="w-12 h-12 rounded-full bg-gray-100 flex items-center justify-center flex-shrink-0">
                            {employee.picture ? (
                              <img
                                src={employee.picture}
                                alt={employee.name}
                                className="w-full h-full object-cover rounded-full"
                              />
                            ) : (
                              <span className="text-gray-600 font-medium text-lg">
                                {employee.name?.charAt(0)?.toUpperCase() || 'U'}
                              </span>
                            )}
                          </div>
                          <div className="flex-1 min-w-0">
                            <h4 className="text-base font-medium text-gray-900 truncate">{employee.name}</h4>
                            <p className="text-sm text-gray-600 truncate">{employee.position}</p>
                            <p className="text-sm text-gray-500 truncate mt-1">{employee.email}</p>
                          </div>
                        </div>

                        <div className="mt-4 pt-4 border-t border-gray-100">
                          <div className="flex items-center space-x-2 text-sm text-gray-600 mb-2">
                            <Building2 className="w-4 h-4" />
                            <span className="truncate">{employee.company}</span>
                          </div>
                          <div className="flex items-center space-x-2 text-sm text-gray-600">
                            <span className="truncate">{employee.gender}</span>
                          </div>
                        </div>

                        <div className="mt-4 flex justify-between items-center">
                          <div className="flex space-x-2">
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={(e) => {
                                e.preventDefault();
                                e.stopPropagation();
                                handleOpenEventModal(employee);
                              }}
                            >
                              <Calendar className="w-4 h-4 mr-1" />
                              Schedule
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={(e) => {
                                e.preventDefault();
                                e.stopPropagation();
                                handleOpenEditModal(employee);
                              }}
                            >
                              <Edit3 className="w-4 h-4 mr-1" />
                              Edit
                            </Button>
                          </div>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={(e) => {
                              e.preventDefault();
                              e.stopPropagation();
                              handleOpenDeleteModal(employee._id);
                            }}
                            disabled={actionLoading === employee._id}
                            className="text-red-600 hover:text-red-700 hover:bg-red-50"
                          >
                            {actionLoading === employee._id ? (
                              <div className="w-4 h-4 border-2 border-red-600 border-t-transparent rounded-full animate-spin" />
                            ) : (
                              <Trash2 className="w-4 h-4" />
                            )}
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-16">
                    <div className="w-16 h-16 mx-auto mb-6 bg-gray-100 rounded-full flex items-center justify-center">
                      <Users className="w-8 h-8 text-gray-400" />
                    </div>
                    <h3 className="text-lg font-medium text-gray-900 mb-2">No employees found</h3>
                    <p className="text-gray-600 mb-6">
                      Try adjusting your filters or add a new employee.
                    </p>
                    <Button
                      onClick={() => handleOpenEditModal()}
                      className="bg-gray-900 hover:bg-gray-800"
                    >
                      Add First Member
                    </Button>
                  </div>
                )}
              </div>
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
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-white p-6 rounded-lg shadow-lg w-full max-w-md border border-gray-200">
          <div className="text-center">
            <div className="w-12 h-12 mx-auto mb-4 bg-red-100 rounded-full flex items-center justify-center">
              <Trash2 className="w-6 h-6 text-red-600" />
            </div>
            <h2 className="text-lg font-semibold text-gray-900 mb-2">Delete employee</h2>
            <p className="text-gray-600 mb-6">
              Are you sure you want to delete this employee? This action cannot be undone.
            </p>
            <div className="flex justify-end gap-3">
              <Button
                variant="outline"
                onClick={handleCloseDeleteModal}
              >
                Cancel
              </Button>
              <Button
                variant="destructive"
                onClick={handleDeleteEmployee}
              >
                Delete
              </Button>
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


export default Employees;
