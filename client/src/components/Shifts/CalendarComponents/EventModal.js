import React, { useContext, useEffect, useState } from 'react';
import GlobalContext from '../context/GlobalContext'; // Adjust path based on your folder structure
import dayjs from 'dayjs';
import SaveIcon from '@mui/icons-material/Save';
import CloseIcon from '@mui/icons-material/Close';
import DeleteIcon from '@mui/icons-material/Delete';
import FilterTiltShiftIcon from '@mui/icons-material/FilterTiltShift';

export default function EventModal({ employee, company, onClose }) {
  const {
    setShowEventModal,
    daySelected,
    dispatchCalEvent,
    selectedEvent,
  } = useContext(GlobalContext);

  const [title, setTitle] = useState(selectedEvent ? selectedEvent.title : (employee ? employee.name : ''));
  const [time, setTime] = useState(selectedEvent ? selectedEvent.time : '');
  const [timeEnd, setTimeEnd] = useState(selectedEvent ? selectedEvent.timeEnd : '');
  const [email, setEmail] = useState(selectedEvent ? selectedEvent.email : (employee ? employee.email : ''));
  const [eventDate, setEventDate] = useState(selectedEvent ? dayjs(selectedEvent.date).format('YYYY-MM-DD') : daySelected.format('YYYY-MM-DD'));

  const [employeeCompany, setEmployeeCompany] = useState(
    selectedEvent ? selectedEvent.company : (employee?.company || company || 'No Company')
  );

  useEffect(() => {
    if (employee) {
      setTitle(employee.name);
      setEmail(employee.email);
    }
  }, [employee]);

  function handleSubmit(e) {
    e.preventDefault();
    
    const selectedDate = dayjs(eventDate);
    
    const calendarEvent = {
      title,
      time,
      email,
      timeEnd,
      day: selectedDate.valueOf(),
      date: eventDate,
      id: selectedEvent ? selectedEvent.id : Date.now(),
      company: employeeCompany,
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
    if (typeof onClose === 'function') {
      onClose();
    }
  };

  return (
    <div className="h-screen w-full fixed left-0 top-0 flex justify-center items-center bg-opacity-50" style={{ backgroundColor: 'var(--bg-color)', color: 'var(--text-color)' }}>
      <form className="bg-white rounded-lg shadow-lg w-96 p-6" onSubmit={handleSubmit}>
        <header className="flex justify-between items-center border-b pb-3 mb-4">
          <h2 className="text-xl font-semibold text-gray-800 flex items-center">
            <FilterTiltShiftIcon className="mr-2" /> Event Details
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
                className="text-gray-500 hover:text-red-600"
              >
                <DeleteIcon />
              </button>
            )}
            <button 
              type="button" 
              onClick={handleClose}
              className="text-gray-500 hover:text-red-600"
            >
              <CloseIcon />
            </button>
          </div>
        </header>
        <div className="space-y-4">
          <div>
            <p className="text-sm text-gray-500">{daySelected.format('dddd, MMMM DD')}</p>
          </div>
          <div>
            <label htmlFor="title" className="block text-sm font-medium text-gray-700">Employee Name:</label>
            <input
              type="text"
              id="title"
              name="title"
              value={title}
              required
              className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm focus:ring focus:ring-blue-500 focus:border-blue-500"
              onChange={(e) => setTitle(e.target.value)}
            />
          </div>

          {/* Show Company Information */}
          {company && (
            <div>
              <label className="block text-sm font-medium text-gray-700">Company:</label>
              <p className="text-gray-600">{company}</p>
            </div>
          )}

          {/* New Date Input */}
          <div>
            <label htmlFor="eventDate" className="block text-sm font-medium text-gray-700">Choose a date:</label>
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
              <label htmlFor="time" className="block text-sm font-medium text-gray-700">Start Time:</label>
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
              <label htmlFor="timeEnd" className="block text-sm font-medium text-gray-700">End Time:</label>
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

          <div>
            <label htmlFor="email" className="block text-sm font-medium text-gray-700">Email Address:</label>
            <input
              type="email"
              name="email"
              placeholder="Add Email Address"
              value={email}
              required
              className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm focus:ring focus:ring-blue-500 focus:border-blue-500"
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          {/* Company Display - Updated styling */}
          <div className="mb-4">
            <label htmlFor="company" className="block text-sm font-medium text-gray-700">Company:</label>
            <div className="mt-1 p-2 bg-gray-50 border border-gray-300 rounded-md text-gray-700">
              {employeeCompany}
            </div>
          </div>
        </div>
        <footer className="flex justify-end border-t pt-4 mt-5">
          <button
            type="submit"
            className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-md flex items-center"
          >
            <SaveIcon className="mr-1" /> Save
          </button>
        </footer>
      </form>
    </div>
  );
}
