import React, { useState, useContext, useEffect } from 'react';
import dayjs from 'dayjs';
import { Download, CheckCircle } from 'lucide-react';
import GlobalContext, { CalendarEvent, ShiftTemplate } from '../context/GlobalContext';
import { Employee } from '../../../types/employee';
import AdvancedCalendarHeader from '../CalendarComponents/AdvancedCalendarHeader';
import TemplateGenerator from './TemplateGenerator';
import BulkShiftTable from './BulkShiftTable';
import { exportShiftsToCSV } from './bulkSchedulingUtils';
import { BulkShiftData } from './types';

interface BulkSchedulingProps {
  activeTab?: string;
  onTabChange?: (tab: string) => void;
}

const BulkScheduling: React.FC<BulkSchedulingProps> = ({ activeTab, onTabChange }) => {
  const { dispatchCalEvent, checkConflicts, shiftTemplates } = useContext(GlobalContext);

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

  useEffect(() => {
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
      const found = checkConflicts(tempEvent);
      if (found.length > 0) newConflicts[index] = found;
    });
    setConflicts(newConflicts);
  }, [bulkShifts, checkConflicts]);

  const addBulkShift = () => {
    setBulkShifts([...bulkShifts, {
      employee: '',
      company: '',
      email: '',
      date: dateRange.startDate,
      startTime: selectedTemplate?.time || '09:00',
      endTime: selectedTemplate?.timeEnd || '17:00',
      priority: 'medium',
      notes: '',
      templateId: selectedTemplate?.id
    }]);
  };

  const removeBulkShift = (index: number) => {
    setBulkShifts(bulkShifts.filter((_, i) => i !== index));
  };

  const updateBulkShift = (index: number, field: keyof BulkShiftData, value: string) => {
    const updated = [...bulkShifts];
    updated[index] = { ...updated[index], [field]: value };

    if (field === 'employee') {
      const employee = employees.find(emp => emp.name === value);
      if (employee) {
        updated[index].email = employee.email;
        updated[index].company = employee.company;
      }
    }

    setBulkShifts(updated);
  };

  const generateShiftsFromTemplate = () => {
    if (!selectedTemplate) return;

    const newShifts: BulkShiftData[] = [];
    const startDate = dayjs(dateRange.startDate);
    const endDate = dayjs(dateRange.endDate);

    selectedEmployees.forEach(employeeId => {
      const employee = employees.find(emp => emp._id === employeeId);
      if (!employee) return;

      let currentDate = startDate;
      while (currentDate.isBefore(endDate) || currentDate.isSame(endDate, 'day')) {
        newShifts.push({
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

    setBulkShifts([...bulkShifts, ...newShifts]);
  };

  const submitBulkShifts = () => {
    bulkShifts.forEach((shift, index) => {
      if (conflicts[index] && conflicts[index].length > 0) {
        const ok = window.confirm(`Shift for ${shift.employee} on ${shift.date} has conflicts. Continue anyway?`);
        if (!ok) return;
      }

      dispatchCalEvent({
        type: 'push',
        payload: {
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
        }
      });
    });

    setBulkShifts([]);
    setConflicts({});
  };

  return (
    <div className="space-y-6 p-4 sm:p-6 max-w-[1600px] mx-auto">
      {/* page header */}
      <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-100 dark:border-gray-700 shadow-sm hover:shadow-md transition-all duration-300">
        <AdvancedCalendarHeader activeTab={activeTab} onTabChange={onTabChange} />
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-100 dark:border-gray-700 shadow-sm p-6 space-y-8">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white tracking-tight">Bulk Operations</h2>
            <p className="text-gray-600 dark:text-gray-400 mt-1 text-sm">Schedule multiple shifts efficiently</p>
          </div>

          <div className="flex items-center space-x-3">
            <button
              onClick={() => exportShiftsToCSV(bulkShifts)}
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

        <TemplateGenerator
          shiftTemplates={shiftTemplates}
          employees={employees}
          selectedTemplate={selectedTemplate}
          onTemplateChange={setSelectedTemplate}
          dateRange={dateRange}
          onDateRangeChange={setDateRange}
          selectedEmployees={selectedEmployees}
          onSelectedEmployeesChange={setSelectedEmployees}
          onGenerate={generateShiftsFromTemplate}
        />

        <BulkShiftTable
          bulkShifts={bulkShifts}
          employees={employees}
          conflicts={conflicts}
          onAdd={addBulkShift}
          onRemove={removeBulkShift}
          onUpdate={updateBulkShift}
        />
      </div>
    </div>
  );
};

export default BulkScheduling;
