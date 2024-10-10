// EventModal.js

import React, { useContext, useEffect, useState } from 'react';
import GlobalContext from '../context/GlobalContext'; // Adjust path based on your folder structure
import dayjs from 'dayjs';
import SaveIcon from '@mui/icons-material/Save';
import CloseIcon from '@mui/icons-material/Close';
import DeleteIcon from '@mui/icons-material/Delete';
import FilterTiltShiftIcon from '@mui/icons-material/FilterTiltShift';

export default function EventModal({ employee, company }) {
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

  useEffect(() => {
    if (employee) {
      setTitle(employee.name);
      setEmail(employee.email);
    }
  }, [employee]);

  function handleSubmit(e) {
    e.preventDefault();
    const calendarEvent = {
      title,
      time,
      email,
      timeEnd,
      day: daySelected.valueOf(),
      date: eventDate,
      id: selectedEvent ? selectedEvent.id : Date.now(),
      company, // Include the company in the event
    };
    if (selectedEvent) {
      dispatchCalEvent({ type: 'update', payload: calendarEvent });
    } else {
      dispatchCalEvent({ type: 'push', payload: calendarEvent });
    }

    setShowEventModal(false); // Close the modal after submission
  }

  return (
    <div className="h-screen w-full fixed left-0 top-0 flex justify-center items-center">
      <form className="bg-white rounded-lg shadow-2xl w-1/4" onSubmit={handleSubmit}>
        <header className="bg-gray-100 px-4 py-2 flex justify-between items-center">
          <span className="material-icons-outlined text-gray-400">
            <FilterTiltShiftIcon />
          </span>
          <div>
            {selectedEvent && (
              <span
                onClick={() => {
                  dispatchCalEvent({
                    type: 'delete',
                    payload: selectedEvent,
                  });
                  setShowEventModal(false);
                }}
                className="material-icons-outlined text-gray-400 cursor-pointer"
              >
                <DeleteIcon />
              </span>
            )}
            <button 
              type="button" 
              onClick={(e) => {
                e.stopPropagation(); // Prevent event from bubbling up
                setShowEventModal(false);
              }}
            >
              <span className="material-icons-outlined text-gray-400">
                <CloseIcon />
              </span>
            </button>
          </div>
        </header>
        <div className="p-3">
          <div className="grid grid-cols-1/5 items-end gap-y-7">
            <div>
              <p>{daySelected.format('dddd, MMMM DD')}</p>
            </div>
            <label htmlFor="title">Employee Name:</label>
            <input
              type="text"
              id="title"
              name="title"
              value={title}
              required
              className="pt-3 border-0 text-gray-600 pb-2 w-full border-b-2 border-gray-200 focus:outline-none focus:ring-0 focus:border-blue-500"
              onChange={(e) => setTitle(e.target.value)}
            />

            {/* Show Company Information */}
            {company && (
              <div className="mt-4">
                <label>Company:</label>
                <p className="text-gray-600">{company}</p>
              </div>
            )}

            {/* New Date Input */}
            <label htmlFor="eventDate">Choose a date:</label>
            <input
              type="date"
              id="eventDate"
              name="eventDate"
              value={eventDate}
              required
              className="pt-3 border-0 text-gray-600 pb-2 w-full border-b-2 border-gray-200 focus:outline-none focus:ring-0 focus:border-blue-500"
              onChange={(e) => setEventDate(e.target.value)}
            />

            <div>
              <input
                type="time"
                name="time"
                placeholder="Add hours"
                value={time}
                required
                className="pt-3 border-0 text-gray-600 pb-2 w-full border-b-2 border-gray-200 focus:outline-none focus:ring-0 focus:border-blue-500"
                onChange={(e) => setTime(e.target.value)}
              />
              <input
                type="time"
                name="timeEnd"
                placeholder="Add End hours"
                value={timeEnd}
                required
                className="pt-3 border-0 text-gray-600 pb-2 w-full border-b-2 border-gray-200 focus:outline-none focus:ring-0 focus:border-blue-500"
                onChange={(e) => setTimeEnd(e.target.value)}
              />
              <input
                type="email"
                name="email"
                placeholder="Add Email Address"
                value={email}
                required
                className="pt-3 border-0 text-gray-600 pb-2 w-full border-b-2 border-gray-200 focus:outline-none focus:ring-0 focus:border-blue-500"
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
          </div>
        </div>
        <footer className="flex justify-end border-t p-3 mt-5">
          <button
            type="submit"
            className="bg-blue-500 hover:bg-blue-600 px-6 py-2 rounded text-white"
          >
            <SaveIcon /> Save
          </button>
        </footer>
      </form>
    </div>
  );
}
