import React, { useContext, useEffect, useState } from 'react';
import GlobalContext from '../context/GlobalContext';
import dayjs from 'dayjs';
import SaveIcon from '@mui/icons-material/Save';
import CloseIcon from '@mui/icons-material/Close';
import DeleteIcon from '@mui/icons-material/Delete';
import FilterTiltShiftIcon from '@mui/icons-material/FilterTiltShift';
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
    <div className="h-screen w-full fixed left-0 top-0 flex justify-center items-center bg-black bg-opacity-50">
      <form className="bg-white rounded-lg shadow-lg w-96 p-6" onSubmit={handleSubmit}>
        <header className="flex justify-between items-center border-b pb-3 mb-4">
          <h2 className="text-2xl font-bold text-black flex items-center">
            <FilterTiltShiftIcon className="mr-2 text-blue-500" /> Event Details
          </h2>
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
                className="text-gray-500 hover:text-red-600 transition-colors duration-200"
              >
                <DeleteIcon />
              </button>
            )}
            <button 
              type="button" 
              onClick={handleClose}
              className="text-gray-500 hover:text-red-600 transition-colors duration-200"
            >
              <CloseIcon />
            </button>
          </div>
        </header>
        <div className="space-y-6">
          <div>
            <p className="text-sm text-black font-medium">
              {daySelected?.format('dddd, MMMM DD') || dayjs().format('dddd, MMMM DD')}
            </p>
          </div>
          <div>
            <FormControl fullWidth>
              <InputLabel id="employee-select-label">Select Employee</InputLabel>
              <Select
                labelId="employee-select-label"
                id="employee-select"
                value={employees.find(emp => emp.name === selectedEmployee.name)?._id || ''}
                onChange={handleEmployeeChange}
                required
                className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm focus:ring focus:ring-blue-500 focus:border-blue-500"
              >
                {employees.map((employee) => (
                  <MenuItem key={employee._id} value={employee._id} className="capitalize">
                    {employee.name} - {employee.company}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </div>

          {/* Show Company Information */}
          {selectedEmployee.company && (
            <div>
              <label className="block text-sm font-medium text-black">Company:</label>
              <p className="text-black font-semibold">{selectedEmployee.company}</p>
            </div>
          )}

          {/* Date Input */}
          <div>
            <label htmlFor="eventDate" className="block text-sm font-medium text-black">Choose a date:</label>
            <input
              type="date"
              id="eventDate"
              name="eventDate"
              value={eventDate}
              required
              className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm focus:ring focus:ring-blue-500 focus:border-blue-500"
              onChange={(e) => setEventDate(e.target.value)}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label htmlFor="time" className="block text-sm font-medium text-black">Start Time:</label>
              <input
                type="time"
                name="time"
                placeholder="Add hours"
                value={time}
                required
                className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm focus:ring focus:ring-blue-500 focus:border-blue-500"
                onChange={(e) => setTime(e.target.value)}
              />
            </div>
            <div>
              <label htmlFor="timeEnd" className="block text-sm font-medium text-black">End Time:</label>
              <input
                type="time"
                name="timeEnd"
                placeholder="Add End hours"
                value={timeEnd}
                required
                className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm focus:ring focus:ring-blue-500 focus:border-blue-500"
                onChange={(e) => setTimeEnd(e.target.value)}
              />
            </div>
          </div>

          {/* Email Display */}
          {selectedEmployee.email && (
            <div>
              <label className="block text-sm font-medium text-black">Email:</label>
              <p className="text-black font-semibold">{selectedEmployee.email}</p>
            </div>
          )}
        </div>
        <footer className="flex justify-end border-t pt-4 mt-5">
          <button
            type="submit"
            className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-md flex items-center transition-transform duration-200 transform hover:scale-105"
          >
            <SaveIcon className="mr-1" /> Save
          </button>
        </footer>
      </form>
    </div>
  );
} 