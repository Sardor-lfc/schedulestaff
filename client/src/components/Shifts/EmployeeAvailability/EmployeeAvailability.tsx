import React, { useState, useContext, useEffect } from 'react';
import { Users, CheckCircle, XCircle, Calendar } from 'lucide-react';
import GlobalContext, { EmployeeAvailability as AvailabilityType } from '../context/GlobalContext';
import { Employee } from '../../../types/employee';
import AdvancedCalendarHeader from '../CalendarComponents/AdvancedCalendarHeader';
import EmployeePicker from './EmployeePicker';
import AvailabilityRow from './AvailabilityRow';
import AvailabilitySummary from './AvailabilitySummary';
import { daysOfWeek } from './constants';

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
    const fetchEmployees = async () => {
      try {
        const response = await fetch(`${process.env.REACT_APP_SERVER_URL}/employees`, {
          credentials: 'include',
        });
        if (!response.ok) throw new Error('Failed to fetch employees');
        setEmployees(await response.json());
      } catch (error) {
        console.error('Error fetching employees:', error);
      }
    };
    fetchEmployees();
  }, []);

  const findAvailability = (employeeId: string, dayOfWeek: number) =>
    employeeAvailability.find(a => a.employeeId === employeeId && a.dayOfWeek === dayOfWeek);

  const addAvailability = (employeeId: string, dayOfWeek: number) => {
    setEmployeeAvailability([
      ...employeeAvailability,
      { employeeId, dayOfWeek, startTime: '09:00', endTime: '17:00', isAvailable: true }
    ]);
  };

  const updateAvailability = (
    employeeId: string,
    dayOfWeek: number,
    field: keyof AvailabilityType,
    value: string | boolean
  ) => {
    setEmployeeAvailability(employeeAvailability.map(a =>
      a.employeeId === employeeId && a.dayOfWeek === dayOfWeek
        ? { ...a, [field]: value }
        : a
    ));
  };

  const startEditing = (employeeId: string, dayOfWeek: number) => {
    const found = findAvailability(employeeId, dayOfWeek);
    if (found) {
      setTempAvailability({ ...found });
      setEditingAvailability(`${employeeId}-${dayOfWeek}`);
    }
  };

  const saveEdit = () => {
    if (!tempAvailability || !editingAvailability) return;
    const [employeeId, dayOfWeek] = editingAvailability.split('-');
    setEmployeeAvailability(employeeAvailability.map(a =>
      a.employeeId === employeeId && a.dayOfWeek === parseInt(dayOfWeek)
        ? tempAvailability
        : a
    ));
    setEditingAvailability(null);
    setTempAvailability(null);
  };

  const cancelEdit = () => {
    setEditingAvailability(null);
    setTempAvailability(null);
  };

  const employeeEntries = employeeAvailability.filter(a => a.employeeId === selectedEmployee);

  return (
    <div className="space-y-6 p-4 sm:p-6 max-w-[1600px] mx-auto">
      <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-100 dark:border-gray-700 shadow-sm hover:shadow-md transition-all duration-300">
        <AdvancedCalendarHeader activeTab={activeTab} onTabChange={onTabChange} />
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-100 dark:border-gray-700 shadow-sm p-6 space-y-6">
        <div className="flex items-center space-x-3">
          <div className="p-2 bg-black dark:bg-gray-700 rounded-xl">
            <Users className="w-5 h-5 text-white" />
          </div>
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white tracking-tight">Employee Availability</h2>
        </div>

        <EmployeePicker
          employees={employees}
          selectedEmployee={selectedEmployee}
          onChange={setSelectedEmployee}
        />

        {selectedEmployee && (
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 p-6">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Weekly Availability Schedule</h3>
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
                const availability = findAvailability(selectedEmployee, day.value);
                const isEditing = editingAvailability === `${selectedEmployee}-${day.value}`;

                return (
                  <AvailabilityRow
                    key={day.value}
                    dayValue={day.value}
                    dayLabel={day.label}
                    availability={availability}
                    isEditing={isEditing}
                    tempAvailability={tempAvailability}
                    onTempChange={setTempAvailability}
                    onStartEdit={() => startEditing(selectedEmployee, day.value)}
                    onSaveEdit={saveEdit}
                    onCancelEdit={cancelEdit}
                    onToggleAvailable={() => availability && updateAvailability(
                      selectedEmployee,
                      day.value,
                      'isAvailable',
                      !availability.isAvailable
                    )}
                    onAdd={() => addAvailability(selectedEmployee, day.value)}
                  />
                );
              })}
            </div>
          </div>
        )}

        {selectedEmployee && <AvailabilitySummary entries={employeeEntries} />}

        {!selectedEmployee && (
          <div className="text-center py-12">
            <div className="w-20 h-20 bg-gray-50 dark:bg-gray-700 rounded-full flex items-center justify-center mx-auto mb-4">
              <Calendar className="w-10 h-10 text-gray-400" />
            </div>
            <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">Select an Employee</h3>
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
