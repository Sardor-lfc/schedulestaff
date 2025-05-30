import React, { useContext, useEffect, useState } from 'react';
import GlobalContext from '../context/GlobalContext';
import dayjs from 'dayjs';
import SaveIcon from '@mui/icons-material/Save';
import CloseIcon from '@mui/icons-material/Close';
import DeleteIcon from '@mui/icons-material/Delete';
import FilterTiltShiftIcon from '@mui/icons-material/FilterTiltShift';
import PersonIcon from '@mui/icons-material/Person';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import CalendarTodayIcon from '@mui/icons-material/CalendarToday';
import BusinessIcon from '@mui/icons-material/Business';
import EmailIcon from '@mui/icons-material/Email';
import { MenuItem, Select, FormControl, InputLabel, SelectChangeEvent } from '@mui/material';
import { Employee } from '../../../types/employee';

interface EventModalProps {
  onClose: () => void;
  initialEmployee?: Employee | null;
}

export default function EventModal({ onClose, initialEmployee }: EventModalProps) {
  const {
    setShowEventModal,
    daySelected,
    dispatchCalEvent,
    selectedEvent,
  } = useContext(GlobalContext);

  const [employees, setEmployees] = useState<Employee[]>([]);
  const [selectedEmployee, setSelectedEmployee] = useState<{
    name: string;
    email: string;
    company: string;
  }>({
    name: selectedEvent ? selectedEvent.title : initialEmployee?.name || '',
    email: selectedEvent ? selectedEvent.email : initialEmployee?.email || '',
    company: selectedEvent ? selectedEvent.company : initialEmployee?.company || ''
  });
  const [time, setTime] = useState(selectedEvent ? selectedEvent.time : '');
  const [timeEnd, setTimeEnd] = useState(selectedEvent ? selectedEvent.timeEnd : '');
  const [eventDate, setEventDate] = useState(
    selectedEvent 
      ? dayjs(selectedEvent.date).format('YYYY-MM-DD') 
      : daySelected?.format('YYYY-MM-DD') || dayjs().format('YYYY-MM-DD')
  );

  useEffect(() => {
    fetchEmployees();
  }, []);

  useEffect(() => {
    if (initialEmployee) {
      setSelectedEmployee({
        name: initialEmployee.name,
        email: initialEmployee.email,
        company: initialEmployee.company
      });
    }
  }, [initialEmployee]);

  const fetchEmployees = async () => {
    try {
      const response = await fetch(`${process.env.REACT_APP_CLIENT_LOCALHOST_URL}/employees`);
      if (!response.ok) throw new Error('Failed to fetch employees');
      const data = await response.json();
      setEmployees(data);
    } catch (error) {
      console.error('Error fetching employees:', error);
    }
  };

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    
    const selectedDate = dayjs(eventDate);
    
    const calendarEvent = {
      title: selectedEmployee.name,
      time,
      email: selectedEmployee.email,
      timeEnd,
      day: selectedDate.valueOf(),
      date: eventDate,
      id: selectedEvent ? selectedEvent.id : Date.now(),
      company: selectedEmployee.company,
    };

    if (selectedEvent) {
      dispatchCalEvent({ type: 'update', payload: calendarEvent });
    } else {
      dispatchCalEvent({ type: 'push', payload: calendarEvent });
    }

    handleClose();
  }

  const handleClose = () => {
    setShowEventModal(false);
    onClose();
  };

  const handleEmployeeChange = (event: SelectChangeEvent<string>) => {
    const employee = employees.find(emp => emp._id === event.target.value);
    if (employee) {
      setSelectedEmployee({
        name: employee.name,
        email: employee.email,
        company: employee.company
      });
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        {/* Background blur effect */}
        <div className="absolute inset-0 bg-gradient-to-br from-blue-500/20 via-purple-500/20 to-pink-500/20 backdrop-blur-xl rounded-3xl"></div>
        
        {/* Main modal container */}
        <div className="relative bg-white/90 backdrop-blur-xl rounded-3xl shadow-2xl border border-white/50 overflow-hidden">
          {/* Header */}
          <div className="bg-gradient-to-r from-blue-600 to-indigo-600 p-6 text-center">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-white/20 rounded-xl">
                  <FilterTiltShiftIcon className="w-6 h-6 text-white" />
                </div>
                <h2 className="text-2xl font-bold text-white">
                  {selectedEvent ? 'Edit Shift' : 'Schedule New Shift'}
                </h2>
              </div>
              <div className="flex space-x-2">
                {selectedEvent && (
                  <button
                    type="button"
                    onClick={() => {
                      dispatchCalEvent({
                        type: 'delete',
                        payload: selectedEvent,
                      });
                      handleClose();
                    }}
                    className="p-2 text-white/80 hover:text-red-200 hover:bg-red-500/20 rounded-xl transition-all duration-200"
                  >
                    <DeleteIcon className="w-5 h-5" />
                  </button>
                )}
                <button 
                  type="button" 
                  onClick={handleClose}
                  className="p-2 text-white/80 hover:text-white hover:bg-white/20 rounded-xl transition-all duration-200"
                >
                  <CloseIcon className="w-5 h-5" />
                </button>
              </div>
            </div>
            <p className="text-blue-100">
              {daySelected?.format('dddd, MMMM DD, YYYY') || dayjs().format('dddd, MMMM DD, YYYY')}
            </p>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="p-6 space-y-6">
            {/* Employee Selection */}
            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-700 flex items-center space-x-2">
                <PersonIcon className="w-4 h-4" />
                <span>Select Employee</span>
              </label>
              <FormControl fullWidth>
                <Select
                  value={employees.find(emp => emp.name === selectedEmployee.name)?._id || ''}
                  onChange={handleEmployeeChange}
                  required
                  className="bg-white/80 backdrop-blur-sm rounded-xl"
                  displayEmpty
                >
                  <MenuItem value="" disabled>
                    Choose an employee...
                  </MenuItem>
                  {employees.map((employee) => (
                    <MenuItem key={employee._id} value={employee._id}>
                      <div className="flex items-center space-x-3">
                        <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-indigo-600 rounded-lg flex items-center justify-center">
                          <span className="text-white text-xs font-bold">
                            {employee.name.charAt(0)}
                          </span>
                        </div>
                        <div>
                          <div className="font-semibold">{employee.name}</div>
                          <div className="text-xs text-slate-500">{employee.company}</div>
                        </div>
                      </div>
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </div>

            {/* Employee Details */}
            {selectedEmployee.company && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-700 flex items-center space-x-2">
                    <BusinessIcon className="w-4 h-4" />
                    <span>Company</span>
                  </label>
                  <div className="px-4 py-3 bg-gradient-to-r from-blue-50 to-indigo-100 rounded-xl border border-blue-200">
                    <p className="text-slate-800 font-semibold">{selectedEmployee.company}</p>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-700 flex items-center space-x-2">
                    <EmailIcon className="w-4 h-4" />
                    <span>Email</span>
                  </label>
                  <div className="px-4 py-3 bg-gradient-to-r from-emerald-50 to-teal-100 rounded-xl border border-emerald-200">
                    <p className="text-slate-800 font-semibold">{selectedEmployee.email}</p>
                  </div>
                </div>
              </div>
            )}

            {/* Date Selection */}
            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-700 flex items-center space-x-2">
                <CalendarTodayIcon className="w-4 h-4" />
                <span>Shift Date</span>
              </label>
              <input
                type="date"
                value={eventDate}
                onChange={(e) => setEventDate(e.target.value)}
                required
                className="w-full px-4 py-3 bg-white/80 backdrop-blur-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300 text-slate-700 font-medium"
              />
            </div>

            {/* Time Selection */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700 flex items-center space-x-2">
                  <AccessTimeIcon className="w-4 h-4" />
                  <span>Start Time</span>
                </label>
                <input
                  type="time"
                  value={time}
                  onChange={(e) => setTime(e.target.value)}
                  required
                  className="w-full px-4 py-3 bg-white/80 backdrop-blur-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300 text-slate-700 font-medium"
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700 flex items-center space-x-2">
                  <AccessTimeIcon className="w-4 h-4" />
                  <span>End Time</span>
                </label>
                <input
                  type="time"
                  value={timeEnd}
                  onChange={(e) => setTimeEnd(e.target.value)}
                  required
                  className="w-full px-4 py-3 bg-white/80 backdrop-blur-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300 text-slate-700 font-medium"
                />
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex justify-center gap-4 pt-6 border-t border-slate-200">
              <button
                type="button"
                onClick={handleClose}
                className="px-6 py-3 text-slate-600 hover:bg-slate-100 rounded-xl transition-colors duration-200 font-semibold"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="flex items-center space-x-2 px-8 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-semibold rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-0.5"
              >
                <SaveIcon className="w-5 h-5" />
                <span>{selectedEvent ? 'Update Shift' : 'Create Shift'}</span>
              </button>
            </div>
          </form>

          {/* Decorative elements */}
          <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-blue-400/20 to-purple-600/20 rounded-full blur-3xl"></div>
          <div className="absolute bottom-0 left-0 w-24 h-24 bg-gradient-to-br from-pink-400/20 to-red-500/20 rounded-full blur-3xl"></div>
        </div>
      </div>
    </div>
  );
} 