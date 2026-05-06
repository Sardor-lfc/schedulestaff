import React, { useState, useContext, useEffect } from 'react';
import GlobalContext, { CalendarEvent, ShiftTemplate } from '../context/GlobalContext';
import { Employee } from '../../../types/employee';
import AdvancedCalendarHeader from '../CalendarComponents/AdvancedCalendarHeader';
import {
  Users,
  Calendar,
  Clock,
  Building,
  Copy,
  Trash2,
  Download,
  Upload,
  CheckCircle,
  AlertTriangle,
  Plus
} from 'lucide-react';
import { ChevronDown } from 'lucide-react';
import dayjs from 'dayjs';

interface BulkShiftData {
  employee: string;
  company: string;
  email: string;
  date: string;
  startTime: string;
  endTime: string;
  priority: 'low' | 'medium' | 'high';
  notes?: string;
  templateId?: number | string;
}

interface BulkSchedulingProps {
  activeTab?: string;
  onTabChange?: (tab: string) => void;
}

const BulkScheduling: React.FC<BulkSchedulingProps> = ({ activeTab, onTabChange }) => {
  const {
    dispatchCalEvent,
    createRecurringShifts,
    checkConflicts,
    shiftTemplates
  } = useContext(GlobalContext);

  const [employees, setEmployees] = useState<Employee[]>([]);
  const [bulkShifts, setBulkShifts] = useState<BulkShiftData[]>([]);
  const [selectedTemplate, setSelectedTemplate] = useState<ShiftTemplate | null>(null);
  const [dateRange, setDateRange] = useState({
    startDate: dayjs().format('YYYY-MM-DD'),
    endDate: dayjs().add(7, 'days').format('YYYY-MM-DD')
  });
  const [selectedEmployees, setSelectedEmployees] = useState<string[]>([]);
  const [conflicts, setConflicts] = useState<{ [key: number]: CalendarEvent[] }>({});

  useEffect(() => {
    fetchEmployees();
  }, []);

  useEffect(() => {
    checkAllConflicts();
  }, [bulkShifts]);

  const fetchEmployees = async () => {
    try {
      const response = await fetch(`${process.env.REACT_APP_SERVER_URL}/employees`, {
        credentials: 'include', // Include authentication cookies
      });
      if (!response.ok) throw new Error('Failed to fetch employees');
      const data = await response.json();
      setEmployees(data);
    } catch (error) {
      console.error('Error fetching employees:', error);
    }
  };

  const checkAllConflicts = () => {
    const newConflicts: { [key: number]: CalendarEvent[] } = {};

    bulkShifts.forEach((shift, index) => {
      const tempEvent: CalendarEvent = {
        id: Date.now() + index,
        title: shift.employee,
        time: shift.startTime,
        timeEnd: shift.endTime,
        date: shift.date,
        email: shift.email,
        company: shift.company,
        day: dayjs(shift.date).valueOf()
      };

      const foundConflicts = checkConflicts(tempEvent);
      if (foundConflicts.length > 0) {
        newConflicts[index] = foundConflicts;
      }
    });

    setConflicts(newConflicts);
  };

  const addBulkShift = () => {
    const newShift: BulkShiftData = {
      employee: '',
      company: '',
      email: '',
      date: dateRange.startDate,
      startTime: selectedTemplate?.time || '09:00',
      endTime: selectedTemplate?.timeEnd || '17:00',
      priority: 'medium',
      notes: '',
      templateId: selectedTemplate?.id
    };

    setBulkShifts([...bulkShifts, newShift]);
  };

  const removeBulkShift = (index: number) => {
    const updated = bulkShifts.filter((_, i) => i !== index);
    setBulkShifts(updated);
  };

  const updateBulkShift = (index: number, field: keyof BulkShiftData, value: string) => {
    const updated = [...bulkShifts];
    updated[index] = { ...updated[index], [field]: value };

    // Auto-fill employee details when employee is selected
    if (field === 'employee') {
      const employee = employees.find(emp => emp.name === value);
      if (employee) {
        updated[index].email = employee.email;
        updated[index].company = employee.company;
      }
    }

    setBulkShifts(updated);
  };

  const applyTemplateToShift = (index: number, template: ShiftTemplate) => {
    const updated = [...bulkShifts];
    updated[index] = {
      ...updated[index],
      startTime: template.time,
      endTime: template.timeEnd,
      company: template.defaultCompany || updated[index].company,
      employee: template.defaultEmployee || updated[index].employee,
      templateId: template.id
    };
    setBulkShifts(updated);
  };

  const generateShiftsFromTemplate = () => {
    if (!selectedTemplate) return;

    const shifts: BulkShiftData[] = [];
    const startDate = dayjs(dateRange.startDate);
    const endDate = dayjs(dateRange.endDate);

    selectedEmployees.forEach(employeeId => {
      const employee = employees.find(emp => emp._id === employeeId);
      if (!employee) return;

      let currentDate = startDate;
      while (currentDate.isBefore(endDate) || currentDate.isSame(endDate, 'day')) {
        shifts.push({
          employee: employee.name,
          company: employee.company,
          email: employee.email,
          date: currentDate.format('YYYY-MM-DD'),
          startTime: selectedTemplate.time,
          endTime: selectedTemplate.timeEnd,
          priority: 'medium',
          notes: `Generated from template: ${selectedTemplate.name}`,
          templateId: selectedTemplate.id
        });

        currentDate = currentDate.add(1, 'day');
      }
    });

    setBulkShifts([...bulkShifts, ...shifts]);
  };

  const submitBulkShifts = () => {
    bulkShifts.forEach((shift, index) => {
      // Skip shifts with conflicts unless user confirms
      if (conflicts[index] && conflicts[index].length > 0) {
        const confirmed = window.confirm(
          `Shift for ${shift.employee} on ${shift.date} has conflicts. Continue anyway?`
        );
        if (!confirmed) return;
      }

      const calendarEvent: CalendarEvent = {
        id: Date.now() + index,
        title: shift.employee,
        time: shift.startTime,
        timeEnd: shift.endTime,
        date: shift.date,
        email: shift.email,
        company: shift.company,
        day: dayjs(shift.date).valueOf(),
        priority: shift.priority,
        notes: shift.notes,
        templateId: shift.templateId
      };

      dispatchCalEvent({ type: 'push', payload: calendarEvent });
    });

    setBulkShifts([]);
    setConflicts({});
  };

  const exportToCSV = () => {
    const headers = ['Employee', 'Company', 'Email', 'Date', 'Start Time', 'End Time', 'Priority', 'Notes'];
    const csvData = bulkShifts.map(shift => [
      shift.employee,
      shift.company,
      shift.email,
      shift.date,
      shift.startTime,
      shift.endTime,
      shift.priority,
      shift.notes || ''
    ]);

    const csvContent = [
      headers.join(','),
      ...csvData.map(row => row.map(field => `"${field}"`).join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    if (link.download !== undefined) {
      const url = URL.createObjectURL(blob);
      link.setAttribute('href', url);
      link.setAttribute('download', `bulk_shifts_${dayjs().format('YYYY-MM-DD')}.csv`);
      link.style.visibility = 'hidden';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  return (
    <div className="space-y-6 p-4 sm:p-6 max-w-[1600px] mx-auto">
      {/* Header - Minimalist */}
      <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-100 dark:border-gray-700 shadow-sm hover:shadow-md transition-all duration-300">
        <AdvancedCalendarHeader activeTab={activeTab} onTabChange={onTabChange} />
      </div>

      {/* Content */}
      <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-100 dark:border-gray-700 shadow-sm p-6 space-y-8">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white tracking-tight">Bulk Operations</h2>
            <p className="text-gray-600 dark:text-gray-400 mt-1 text-sm">Schedule multiple shifts efficiently</p>
          </div>

        <div className="flex items-center space-x-3">
          <button
            onClick={exportToCSV}
            disabled={bulkShifts.length === 0}
            className="inline-flex items-center px-4 py-2.5 text-sm font-medium text-gray-600 dark:text-gray-400 hover:text-black dark:hover:text-white hover:bg-gray-50 dark:hover:bg-gray-700 rounded-xl transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Download className="w-4 h-4 mr-2" />
            Export
          </button>

          <button
            onClick={submitBulkShifts}
            disabled={bulkShifts.length === 0}
            className="inline-flex items-center px-4 py-2.5 text-sm font-medium text-white bg-black hover:bg-gray-800 dark:bg-gray-700 dark:hover:bg-gray-600 disabled:bg-gray-300 dark:disabled:bg-gray-600 rounded-xl transition-all duration-200 disabled:cursor-not-allowed"
          >
            <CheckCircle className="w-4 h-4 mr-2" />
            Schedule All ({bulkShifts.length})
          </button>
        </div>
      </div>

      {/* Template-based Generation */}
      <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-100 dark:border-gray-700 shadow-sm">
        <div className="p-6 border-b border-gray-100 dark:border-gray-700">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Generate from Template</h3>
          <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">Quickly create multiple shifts using a template</p>
        </div>

        <div className="p-6 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="space-y-3">
              <label className="block text-sm font-medium text-gray-900 dark:text-white">
                Template
              </label>
              <div className="relative">
                <select
                  value={selectedTemplate?.id || ''}
                  onChange={(e) => {
                    const template = shiftTemplates.find(t => t.id === Number(e.target.value));
                    setSelectedTemplate(template || null);
                  }}
                  className="w-full px-4 py-3 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-black dark:focus:ring-blue-400 focus:border-black dark:focus:border-blue-400 text-sm text-gray-900 dark:text-white appearance-none"
                >
                  <option value="">Select a template...</option>
                  {shiftTemplates.map((template) => (
                    <option key={template.id} value={template.id}>
                      {template.name} ({template.time} - {template.timeEnd})
                    </option>
                  ))}
                </select>
                <ChevronDown className="absolute right-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
              </div>
            </div>

            <div className="space-y-3">
              <label className="block text-sm font-medium text-gray-900 dark:text-white">
                Start Date
              </label>
              <input
                type="date"
                value={dateRange.startDate}
                onChange={(e) => setDateRange({ ...dateRange, startDate: e.target.value })}
                className="w-full px-4 py-3 text-sm border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-900 text-gray-900 dark:text-white rounded-xl focus:outline-none focus:ring-2 focus:ring-black dark:focus:ring-blue-400 focus:border-black dark:focus:border-blue-400"
              />
            </div>

            <div className="space-y-3">
              <label className="block text-sm font-medium text-gray-900 dark:text-white">
                End Date
              </label>
              <input
                type="date"
                value={dateRange.endDate}
                onChange={(e) => setDateRange({ ...dateRange, endDate: e.target.value })}
                className="w-full px-4 py-3 text-sm border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-900 text-gray-900 dark:text-white rounded-xl focus:outline-none focus:ring-2 focus:ring-black dark:focus:ring-blue-400 focus:border-black dark:focus:border-blue-400"
              />
            </div>

            <div className="space-y-3">
              <label className="block text-sm font-medium text-gray-900 dark:text-white">
                Employees
              </label>
              <div className="relative">
                <select
                  multiple
                  value={selectedEmployees}
                  onChange={(e) => setSelectedEmployees(Array.from(e.target.selectedOptions, option => option.value))}
                  className="w-full px-4 py-3 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-black dark:focus:ring-blue-400 focus:border-black dark:focus:border-blue-400 text-sm text-gray-900 dark:text-white"
                  size={3}
                >
                  {employees.map((employee) => (
                    <option key={employee._id} value={employee._id}>
                      {employee.name} - {employee.company}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          <button
            onClick={generateShiftsFromTemplate}
            disabled={!selectedTemplate || selectedEmployees.length === 0}
            className="inline-flex items-center px-6 py-3 text-sm font-medium text-white bg-black hover:bg-gray-800 dark:bg-gray-700 dark:hover:bg-gray-600 disabled:bg-gray-300 dark:disabled:bg-gray-600 rounded-xl transition-all duration-200 disabled:cursor-not-allowed"
          >
            <Plus className="w-4 h-4 mr-2" />
            Generate Shifts
          </button>
        </div>
      </div>

      {/* Manual Bulk Entry */}
      <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-100 dark:border-gray-700 shadow-sm">
        <div className="p-6 border-b border-gray-100 dark:border-gray-700">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Manual Entry</h3>
              <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">Add individual shifts one by one</p>
            </div>
            <button
              onClick={addBulkShift}
              className="inline-flex items-center px-4 py-2.5 text-sm font-medium text-white bg-black hover:bg-gray-800 dark:bg-gray-700 dark:hover:bg-gray-600 rounded-xl transition-all duration-200"
            >
              <Plus className="w-4 h-4 mr-2" />
              Add Shift
            </button>
          </div>
        </div>

        {bulkShifts.length > 0 && (
          <div className="p-4 sm:p-6">
            <div className="overflow-x-auto -mx-4 sm:mx-0">
              <table className="w-full min-w-[560px] sm:min-w-[640px]">
                <thead>
                  <tr className="border-b border-gray-200 dark:border-gray-700">
                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-700 dark:text-gray-300">
                      Employee
                    </th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-700 dark:text-gray-300">
                      Company
                    </th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-700 dark:text-gray-300">
                      Date
                    </th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-700 dark:text-gray-300">
                      Time
                    </th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-700 dark:text-gray-300">
                      Priority
                    </th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-700 dark:text-gray-300">
                      Status
                    </th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-700 dark:text-gray-300">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                  {bulkShifts.map((shift, index) => (
                    <tr key={index} className="hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
                      <td className="py-3 px-4">
                        <div className="relative">
                          <select
                            value={shift.employee}
                            onChange={(e) => updateBulkShift(index, 'employee', e.target.value)}
                            className="w-full px-3 py-2 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-black dark:focus:ring-blue-400 focus:border-black dark:focus:border-blue-400 text-sm text-gray-900 dark:text-white appearance-none min-w-[140px]"
                          >
                            <option value="">Select employee...</option>
                            {employees.map((employee) => (
                              <option key={employee._id} value={employee.name}>
                                {employee.name}
                              </option>
                            ))}
                          </select>
                          <ChevronDown className="absolute right-2 top-1/2 transform -translate-y-1/2 w-3 h-3 text-gray-400 pointer-events-none" />
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <input
                          type="text"
                          value={shift.company}
                          onChange={(e) => updateBulkShift(index, 'company', e.target.value)}
                          className="w-full px-3 py-2 text-sm border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-900 text-gray-900 dark:text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-black dark:focus:ring-blue-400 focus:border-black dark:focus:border-blue-400 placeholder-gray-500 dark:placeholder-gray-400"
                          placeholder="Company"
                        />
                      </td>
                      <td className="py-3 px-4">
                        <input
                          type="date"
                          value={shift.date}
                          onChange={(e) => updateBulkShift(index, 'date', e.target.value)}
                          className="w-full px-3 py-2 text-sm border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-900 text-gray-900 dark:text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-black dark:focus:ring-blue-400 focus:border-black dark:focus:border-blue-400"
                        />
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex space-x-2">
                          <input
                            type="time"
                            value={shift.startTime}
                            onChange={(e) => updateBulkShift(index, 'startTime', e.target.value)}
                            className="w-24 px-2 py-2 text-sm border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-900 text-gray-900 dark:text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-black dark:focus:ring-blue-400 focus:border-black dark:focus:border-blue-400"
                          />
                          <input
                            type="time"
                            value={shift.endTime}
                            onChange={(e) => updateBulkShift(index, 'endTime', e.target.value)}
                            className="w-24 px-2 py-2 text-sm border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-900 text-gray-900 dark:text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-black dark:focus:ring-blue-400 focus:border-black dark:focus:border-blue-400"
                          />
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <div className="relative">
                          <select
                            value={shift.priority}
                            onChange={(e) => updateBulkShift(index, 'priority', e.target.value)}
                            className="px-3 py-2 text-sm border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-900 text-gray-900 dark:text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-black dark:focus:ring-blue-400 focus:border-black dark:focus:border-blue-400 appearance-none pr-8"
                          >
                            <option value="low">Low</option>
                            <option value="medium">Medium</option>
                            <option value="high">High</option>
                          </select>
                          <ChevronDown className="absolute right-2 top-1/2 transform -translate-y-1/2 w-3 h-3 text-gray-400 pointer-events-none" />
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        {conflicts[index] && conflicts[index].length > 0 ? (
                          <div className="flex items-center space-x-2">
                            <div className="w-2 h-2 bg-red-500 rounded-full"></div>
                            <span className="text-sm text-red-700 dark:text-red-400 font-medium">Conflicts</span>
                          </div>
                        ) : (
                          <div className="flex items-center space-x-2">
                            <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                            <span className="text-sm text-green-700 dark:text-green-400 font-medium">Valid</span>
                          </div>
                        )}
                      </td>
                      <td className="py-3 px-4">
                        <button
                          onClick={() => removeBulkShift(index)}
                          className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/30 rounded-lg transition-all duration-200"
                          title="Remove shift"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {bulkShifts.length === 0 && (
          <div className="p-12 text-center">
            <div className="w-16 h-16 bg-gray-50 dark:bg-gray-700 rounded-full flex items-center justify-center mx-auto mb-4">
              <Calendar className="w-8 h-8 text-gray-400" />
            </div>
            <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">No shifts added yet</h4>
            <p className="text-gray-600 dark:text-gray-400 mb-6 max-w-sm mx-auto">
              Click "Add Shift" to start building your schedule manually, or use the template generator above.
            </p>
            <button
              onClick={addBulkShift}
              className="inline-flex items-center px-6 py-3 text-sm font-medium text-white bg-black hover:bg-gray-800 dark:bg-gray-700 dark:hover:bg-gray-600 rounded-xl transition-all duration-200"
            >
              <Plus className="w-4 h-4 mr-2" />
              Add Your First Shift
            </button>
          </div>
        )}
      </div>
      </div>
    </div>
  );
};

export default BulkScheduling;