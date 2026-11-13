import dayjs from 'dayjs';
import React, { useContext, useState, useEffect } from 'react';
import { Plus, Clock } from 'lucide-react';
import GlobalContext from '../context/GlobalContext';
import { draftLabel, draftRing } from './publishStyles';
import { startShiftDrag, isShiftDrag, droppedShiftId } from './dragShift';
import { confirmationMark } from './confirmationStyles';
import { useUserContext } from '../../../UserContext';
import { can } from '../../../utils/permissions';

export default function Day({ day, rowIdx }) {
  const [dayEvents, setDayEvents] = useState([]);
  const {
    setDaySelected,
    setShowEventModal,
    filteredEvents,
    setSelectedEvent,
    moveShift,
  } = useContext(GlobalContext);
  const canManage = can(useUserContext()?.userInfo?.role, 'schedule.manage');
  const [dragOver, setDragOver] = useState(false);

  // dropping on a day keeps the shift's times and only changes the date
  const onDrop = (e) => {
    setDragOver(false);
    if (!isShiftDrag(e)) return;
    e.preventDefault();
    const shift = filteredEvents.find((evt) => String(evt.id) === droppedShiftId(e));
    if (shift) moveShift(shift, { date: day.format('YYYY-MM-DD') }).catch(() => {});
  };

  const onDragOver = (e) => {
    if (!isShiftDrag(e)) return;
    e.preventDefault();
    setDragOver(true);
  };

  useEffect(() => {
    const events = filteredEvents.filter((evt) =>
      dayjs(evt.day).isSame(day, 'day')
    );
    setDayEvents(events);
  }, [filteredEvents, day]);

  function getCurrentDayClass() {
    return day.isSame(dayjs(), 'day')
      ? 'bg-gradient-to-r from-blue-500 to-indigo-600 text-white shadow-lg'
      : 'text-gray-700 dark:text-gray-300';
  }

  function getDateHeaderClass() {
    return day.isSame(dayjs(), 'day')
      ? 'bg-gradient-to-r from-blue-500 to-indigo-600 text-white'
      : 'bg-white/80 dark:bg-gray-800/80 text-gray-700 dark:text-gray-200';
  }

  return (
    <div className="bg-white/60 dark:bg-gray-800/60 backdrop-blur-sm rounded-xl border border-white/50 dark:border-gray-700/50 shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1 flex flex-col min-h-[160px]">
      {/* Day Header */}
      <header className={`${getDateHeaderClass()} rounded-t-xl p-3 border-b border-white/50 dark:border-gray-700/50`}>
        {rowIdx === 0 && (
          <p className="text-xs font-semibold text-center mb-2 opacity-80">
            {day.format('ddd').toUpperCase()}
          </p>
        )}
        <div className="flex items-center justify-center">
          <span className={`text-lg font-bold w-8 h-8 rounded-lg flex items-center justify-center ${getCurrentDayClass()}`}>
            {day.format('DD')}
          </span>
        </div>
      </header>

      {/* Day Content */}
      <div
        className={`flex-1 p-3 cursor-pointer hover:bg-blue-50/50 dark:hover:bg-gray-700/50 transition-colors duration-200 relative group ${
          dragOver ? 'ring-2 ring-inset ring-blue-400 bg-blue-50/70 dark:bg-blue-900/30' : ''
        }`}
        onClick={() => {
          setDaySelected(day);
          setShowEventModal(true);
        }}
        onDragOver={onDragOver}
        onDragLeave={() => setDragOver(false)}
        onDrop={onDrop}
      >
        {/* Add shift button - shows on hover */}
        <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-200 bg-blue-50/50 dark:bg-gray-700/50 rounded-b-xl">
          <div className="flex items-center space-x-2 text-blue-600 dark:text-blue-400 text-sm font-semibold">
            <Plus className="w-5 h-5" />
            <span>Add Shift</span>
          </div>
        </div>

        {/* Events */}
        <div className="space-y-2">
          {dayEvents.slice(0, 4).map((evt, idx) => {
            const draft = draftLabel(evt);

            return (
            <div
              key={idx}
              onClick={(e) => {
                e.stopPropagation();
                setSelectedEvent(evt);
              }}
              draggable={canManage}
              onDragStart={(e) => startShiftDrag(e, evt)}
              className={`bg-gradient-to-r from-blue-500 to-indigo-600 dark:from-blue-600 dark:to-indigo-700 text-white text-xs rounded-lg p-2 shadow-md hover:shadow-lg transition-all duration-200 hover:scale-105 cursor-pointer ${draftRing(evt)}`}
            >
              <div className="flex items-center space-x-1 mb-1">
                <Clock className="w-3 h-3" />
                <span className="font-semibold truncate">{evt.title}</span>
                {confirmationMark(evt)}
                {draft && (
                  <span className="ml-auto text-[10px] font-bold uppercase tracking-wide bg-white/25 rounded px-1 py-px shrink-0">
                    {draft}
                  </span>
                )}
              </div>
              <div className="text-xs opacity-90">
                {evt.time} - {evt.timeEnd}
              </div>
            </div>
            );
          })}

          {dayEvents.length > 4 && (
            <div className="text-xs text-gray-500 dark:text-gray-400 font-semibold text-center py-1">
              +{dayEvents.length - 4} more
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
