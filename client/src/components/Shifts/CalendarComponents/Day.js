import dayjs from 'dayjs';
import React, { useContext, useState, useEffect } from 'react';
import GlobalContext from '../context/GlobalContext';
 

export default function Day({ day, rowIdx }) {
  const [dayEvents, setDayEvents] = useState([]);
  const {
    setDaySelected,
    setShowEventModal,
    filteredEvents,
    setSelectedEvent,
  } = useContext(GlobalContext);

  useEffect(() => {
    const events = filteredEvents.filter((evt) =>
      dayjs(evt.day).isSame(day, 'day') // Using isSame for day comparison
    );
    setDayEvents(events);
  }, [filteredEvents, day]);

  function getCurrentDayClass() {
    return day.isSame(dayjs(), 'day') // Check if it's the current day
      ? 'bg-blue-600 text-white rounded-full w-7 '
      : '';
  }

  return (
    <div className="border border-gray-200 flex flex-col">
      <header className="flex flex-col items-center">
        {rowIdx === 0 && (
          <p className="text-sm mt-1">{day.format('ddd').toUpperCase()}</p>
        )}
        <p className={`text-sm p-1 my-1 text-center ${getCurrentDayClass()}`}>
          {day.format('DD')}
        </p>
      </header>
      <div
        className="flex-1 cursor-pointer"
        style={{ backgroundColor: 'var(--bg-color)', color: 'var(--text-color)' }}
        onClick={() => {
          setDaySelected(day); // Set the selected day here
          setShowEventModal(true); // Show the modal
        }}
      >
        {dayEvents.map((evt, idx) => (
          <div
            key={idx}
            onClick={() => setSelectedEvent(evt)}
            className={`bg-blue-600 p-2 mr-3 text-white text-sm rounded mb-1 truncate`}
          >
            {evt.title} {evt.time}
          </div>
        ))}
      </div>
      {/* Pass dayEvents to ShiftsPage as a prop */}
       
    </div>
  );
}
