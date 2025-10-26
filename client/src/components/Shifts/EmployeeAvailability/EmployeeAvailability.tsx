import React, { useState, useContext, useEffect } from 'react';
import GlobalContext, { EmployeeAvailability as AvailabilityType } from '../context/GlobalContext';
import { Employee } from '../../../types/employee';
import AdvancedCalendarHeader from '../CalendarComponents/AdvancedCalendarHeader';
import {
  Users,
  Clock,
  CheckCircle,
  XCircle,
  Edit,
  Save,
  X,
  Calendar,
  Building
} from 'lucide-react';
import { ChevronDown } from 'lucide-react';

const daysOfWeek = [
  { value: 0, label: 'Sunday' },
  { value: 1, label: 'Monday' },
  { value: 2, label: 'Tuesday' },
  { value: 3, label: 'Wednesday' },
  { value: 4, label: 'Thursday' },
  { value: 5, label: 'Friday' },
  { value: 6, label: 'Saturday' }
];

interface EmployeeAvailabilityProps {
  activeTab?: string;
  onTabChange?: (tab: string) => void;
}

const EmployeeAvailability: React.FC<EmployeeAvailabilityProps> = ({ activeTab, onTabChange }) => {
  const { employeeAvailability, setEmployeeAvailability } = useContext(GlobalContext);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [selectedEmployee, setSelectedEmployee] = useState<string>('');
  const [editingAvailability, setEditingAvailability] = useState<string | null>(null);
  const [tempAvailability, setTempAvailability] = useState<AvailabilityType | null>(null);

  useEffect(() => {
    fetchEmployees();
  }, []);

  const fetchEmployees = async () => {
    try {
      const response = await fetch(`${process.env.REACT_APP_SERVER_URL}/employees`, {
        credentials: 'include',
      });
      if (!response.ok) throw new Error('Failed to fetch employees');
      const data = await response.json();
      setEmployees(data);
    } catch (error) {
      console.error('Error fetching employees:', error);
    }
  };

  const getEmployeeAvailability = (employeeId: string) => {
    return employeeAvailability.filter(avail => avail.employeeId === employeeId);
  };

  const addAvailability = (employeeId: string, dayOfWeek: number) => {
    const newAvailability: AvailabilityType = {
      employeeId,
      dayOfWeek,
      startTime: '09:00',
      endTime: '17:00',
      isAvailable: true
    };

    setEmployeeAvailability([...employeeAvailability, newAvailability]);
  };

  const updateAvailability = (
    employeeId: string,
    dayOfWeek: number,
    field: keyof AvailabilityType,
    value: string | boolean
  ) => {
    const updated = employeeAvailability.map(avail => {
      if (avail.employeeId === employeeId && avail.dayOfWeek === dayOfWeek) {
        return { ...avail, [field]: value };
      }
      return avail;
    });

    setEmployeeAvailability(updated);
  };

  const removeAvailability = (employeeId: string, dayOfWeek: number) => {
    const updated = employeeAvailability.filter(
      avail => !(avail.employeeId === employeeId && avail.dayOfWeek === dayOfWeek)
    );
    setEmployeeAvailability(updated);
  };

  const startEditing = (employeeId: string, dayOfWeek: number) => {
    const availability = employeeAvailability.find(
      avail => avail.employeeId === employeeId && avail.dayOfWeek === dayOfWeek
    );
    if (availability) {
      setTempAvailability({ ...availability });
      setEditingAvailability(`${employeeId}-${dayOfWeek}`);
    }
  };

  const saveEdit = () => {
    if (tempAvailability && editingAvailability) {
      const [employeeId, dayOfWeek] = editingAvailability.split('-');
      const updated = employeeAvailability.map(avail => {
        if (avail.employeeId === employeeId && avail.dayOfWeek === parseInt(dayOfWeek)) {
          return tempAvailability;
        }
        return avail;
      });

      setEmployeeAvailability(updated);
      setEditingAvailability(null);
      setTempAvailability(null);
    }
  };

  const cancelEdit = () => {
    setEditingAvailability(null);
    setTempAvailability(null);
  };

  const getAvailabilityForDay = (employeeId: string, dayOfWeek: number) => {
    return employeeAvailability.find(
      avail => avail.employeeId === employeeId && avail.dayOfWeek === dayOfWeek
    );
  };

  const selectedEmployeeData = employees.find(emp => emp._id === selectedEmployee);

  return (
    <div className="space-y-6 p-4 sm:p-6 max-w-[1600px] mx-auto">
      {/* Header - Minimalist */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm hover:shadow-md transition-all duration-300">
        <AdvancedCalendarHeader activeTab={activeTab} onTabChange={onTabChange} />
      </div>

      {/* Content */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm p-6 space-y-6">
        <div className="flex items-center space-x-3">
          <div className="p-2 bg-black dark:bg-gray-700 rounded-xl">
            <Users className="w-5 h-5 text-white" />
          </div>
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white tracking-tight">Employee Availability</h2>
        </div>

        {/* Employee Selection */}
        <div className="bg-gray-50 dark:bg-gray-900 rounded-xl p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-900 dark:text-white mb-3">
              Select Employee
            </label>
            <div className="relative">
              <select
                value={selectedEmployee}
                onChange={(e) => setSelectedEmployee(e.target.value)}
                className="w-full px-4 py-3 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-black dark:focus:ring-blue-400 focus:border-black dark:focus:border-blue-400 text-sm text-gray-900 dark:text-white appearance-none"
              >
                <option value="">Choose an employee...</option>
                {employees.map((employee) => (
                  <option key={employee._id} value={employee._id}>
                    {employee.name} - {employee.company}
                  </option>
                ))}
              </select>
              <ChevronDown className="absolute right-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
            </div>
          </div>

          {selectedEmployeeData && (
            <div>
              <label className="block text-sm font-medium text-gray-900 dark:text-white mb-3">
                Employee Details
              </label>
              <div className="p-4 bg-gray-50/50 dark:bg-gray-800/50 rounded-xl border border-gray-100 dark:border-gray-700">
                <div className="flex items-center space-x-2 mb-2">
                  <Building className="w-4 h-4 text-gray-500 dark:text-gray-400" />
                  <span className="text-sm font-medium text-gray-900 dark:text-white">{selectedEmployeeData.company}</span>
                </div>
                <div className="text-sm text-gray-600 dark:text-gray-400">
                  {selectedEmployeeData.email}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Availability Schedule */}
      {selectedEmployee && (
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
              Weekly Availability Schedule
            </h3>
            <div className="flex items-center space-x-4 text-sm text-gray-600 dark:text-gray-400">
              <div className="flex items-center space-x-2">
                <CheckCircle className="w-4 h-4 text-green-500" />
                <span>Available</span>
              </div>
              <div className="flex items-center space-x-2">
                <XCircle className="w-4 h-4 text-red-500" />
                <span>Unavailable</span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4">
            {daysOfWeek.map((day) => {
              const availability = getAvailabilityForDay(selectedEmployee, day.value);
              const isEditing = editingAvailability === `${selectedEmployee}-${day.value}`;

              return (
                <div
                  key={day.value}
                  className="flex items-center justify-between p-4 border border-gray-100 dark:border-gray-700 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-700 transition-all duration-200"
                >
                  <div className="flex items-center space-x-4">
                    <div className="w-20 text-sm font-medium text-gray-900 dark:text-white">
                      {day.label}
                    </div>

                    {availability ? (
                      <div className="flex items-center space-x-4">
                        <div className={`flex items-center space-x-2 ${
                          availability.isAvailable ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'
                        }`}>
                          {availability.isAvailable ? (
                            <CheckCircle className="w-5 h-5" />
                          ) : (
                            <XCircle className="w-5 h-5" />
                          )}
                          <span className="text-sm font-medium">
                            {availability.isAvailable ? 'Available' : 'Unavailable'}
                          </span>
                        </div>

                        {availability.isAvailable && (
                          <div className="flex items-center space-x-2">
                            <Clock className="w-4 h-4 text-gray-500 dark:text-gray-400" />
                            {isEditing ? (
                              <div className="flex items-center space-x-2">
                                <input
                                  type="time"
                                  value={tempAvailability?.startTime || ''}
                                  onChange={(e) => setTempAvailability(prev =>
                                    prev ? { ...prev, startTime: e.target.value } : null
                                  )}
                                  className="px-3 py-2 text-sm border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-900 text-gray-900 dark:text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-black dark:focus:ring-blue-400 focus:border-black dark:focus:border-blue-400"
                                />
                                <span className="text-gray-500 dark:text-gray-400">to</span>
                                <input
                                  type="time"
                                  value={tempAvailability?.endTime || ''}
                                  onChange={(e) => setTempAvailability(prev =>
                                    prev ? { ...prev, endTime: e.target.value } : null
                                  )}
                                  className="px-3 py-2 text-sm border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-900 text-gray-900 dark:text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-black dark:focus:ring-blue-400 focus:border-black dark:focus:border-blue-400"
                                />
                              </div>
                            ) : (
                              <span className="text-sm text-gray-600 dark:text-gray-400">
                                {availability.startTime} - {availability.endTime}
                              </span>
                            )}
                          </div>
                        )}
                      </div>
                    ) : (
                      <div className="text-sm text-gray-500 dark:text-gray-400">
                        No availability set
                      </div>
                    )}
                  </div>

                  <div className="flex items-center space-x-2">
                    {availability ? (
                      <>
                        {isEditing ? (
                          <>
                            <button
                              onClick={saveEdit}
                              className="p-2 text-green-600 hover:text-green-800 hover:bg-green-50 dark:hover:bg-green-900/30 rounded-lg transition-all duration-200"
                            >
                              <Save className="w-4 h-4" />
                            </button>
                            <button
                              onClick={cancelEdit}
                              className="p-2 text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700 rounded-lg transition-all duration-200"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          </>
                        ) : (
                          <>
                            <button
                              onClick={() => startEditing(selectedEmployee, day.value)}
                              className="p-2 text-gray-600 dark:text-gray-400 hover:text-black dark:hover:text-white hover:bg-gray-50 dark:hover:bg-gray-700 rounded-lg transition-all duration-200"
                            >
                              <Edit className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => updateAvailability(
                                selectedEmployee,
                                day.value,
                                'isAvailable',
                                !availability.isAvailable
                              )}
                              className={`p-2 rounded-lg transition-all duration-200 ${
                                availability.isAvailable
                                  ? 'text-red-600 hover:text-red-800 hover:bg-red-50 dark:hover:bg-red-900/30'
                                  : 'text-green-600 hover:text-green-800 hover:bg-green-50 dark:hover:bg-green-900/30'
                              }`}
                            >
                              {availability.isAvailable ? (
                                <XCircle className="w-4 h-4" />
                              ) : (
                                <CheckCircle className="w-4 h-4" />
                              )}
                            </button>
                          </>
                        )}
                      </>
                    ) : (
                      <button
                        onClick={() => addAvailability(selectedEmployee, day.value)}
                        className="px-4 py-2 text-sm bg-black hover:bg-gray-800 dark:bg-gray-700 dark:hover:bg-gray-600 text-white rounded-lg transition-all duration-200"
                      >
                        Set Available
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Summary */}
      {selectedEmployee && (
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 p-6">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            Availability Summary
          </h3>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
            <div>
              <div className="text-2xl font-bold text-green-600 dark:text-green-400">
                {getEmployeeAvailability(selectedEmployee).filter(a => a.isAvailable).length}
              </div>
              <div className="text-sm text-gray-600 dark:text-gray-400">Available Days</div>
            </div>

            <div>
              <div className="text-2xl font-bold text-red-600 dark:text-red-400">
                {getEmployeeAvailability(selectedEmployee).filter(a => !a.isAvailable).length}
              </div>
              <div className="text-sm text-gray-600 dark:text-gray-400">Unavailable Days</div>
            </div>

            <div>
              <div className="text-2xl font-bold text-black dark:text-white">
                {(() => {
                  const availableDays = getEmployeeAvailability(selectedEmployee).filter(a => a.isAvailable);
                  if (availableDays.length === 0) return '0';

                  const totalMinutes = availableDays.reduce((total, day) => {
                    const start = new Date(`2000-01-01 ${day.startTime}`);
                    const end = new Date(`2000-01-01 ${day.endTime}`);
                    return total + (end.getTime() - start.getTime()) / (1000 * 60);
                  }, 0);

                  return Math.round(totalMinutes / 60);
                })()}h
              </div>
              <div className="text-sm text-gray-600 dark:text-gray-400">Total Hours/Week</div>
            </div>

            <div>
              <div className="text-2xl font-bold text-gray-600 dark:text-gray-400">
                {Math.round((getEmployeeAvailability(selectedEmployee).filter(a => a.isAvailable).length / 7) * 100)}%
              </div>
              <div className="text-sm text-gray-600 dark:text-gray-400">Availability Rate</div>
            </div>
          </div>
        </div>
      )}

      {!selectedEmployee && (
        <div className="text-center py-12">
          <div className="w-20 h-20 bg-gray-50 dark:bg-gray-700 rounded-full flex items-center justify-center mx-auto mb-4">
            <Calendar className="w-10 h-10 text-gray-400" />
          </div>
          <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
            Select an Employee
          </h3>
          <p className="text-gray-600 dark:text-gray-400">
            Choose an employee from the dropdown above to manage their availability schedule.
          </p>
        </div>
      )}
      </div>
    </div>
  );
};

export default EmployeeAvailability;
