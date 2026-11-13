import React, { useContext, useMemo } from 'react';
import GlobalContext, { CalendarEvent } from '../context/GlobalContext';
import dayjs, { Dayjs } from 'dayjs';
import { Clock, User, Building, FileText, AlertTriangle } from 'lucide-react';
import { getApprovalView, toneClasses } from '../../../utils/shiftApproval';
import { draftLabel, draftRing } from './publishStyles';
import { startShiftDrag, isShiftDrag, droppedShiftId } from './dragShift';
import { confirmationMark } from './confirmationStyles';
import { useUserContext } from '../../../UserContext';
import { can } from '../../../utils/permissions';

interface DayViewProps {
  selectedDate: Dayjs;
}

const DayView: React.FC<DayViewProps> = ({ selectedDate }) => {
  const { filteredEvents, setShowEventModal, setSelectedEvent, checkConflicts, moveShift } = useContext(GlobalContext);
  const canManage = can(useUserContext()?.userInfo?.role, 'schedule.manage');
  const savedEvents = filteredEvents;

  // dropping on a slot keeps the date and moves the start to that half hour
  const dropOn = (time: Dayjs) => (e: React.DragEvent) => {
    if (!isShiftDrag(e)) return;
    e.preventDefault();
    const shift = savedEvents.find((evt) => String(evt.id) === droppedShiftId(e));
    if (!shift) return;
    moveShift(shift, { date: selectedDate.format('YYYY-MM-DD'), time: time.format('HH:mm') }).catch(() => {});
  };

  const allowDrop = (e: React.DragEvent) => {
    if (isShiftDrag(e)) e.preventDefault();
  };

  // Generate time slots (24 hours in 30-minute intervals)
  const timeSlots = useMemo(() => {
    const slots = [];
    for (let hour = 0; hour < 24; hour++) {
      slots.push(dayjs().hour(hour).minute(0));
      slots.push(dayjs().hour(hour).minute(30));
    }
    return slots;
  }, []);

  // Get events for the selected day
  const dayEvents = useMemo(() => {
    return savedEvents.filter(event =>
      dayjs(event.date).isSame(selectedDate, 'day')
    ).sort((a, b) => {
      const timeA = dayjs(`${a.date} ${a.time}`);
      const timeB = dayjs(`${b.date} ${b.time}`);
      return timeA.isBefore(timeB) ? -1 : 1;
    });
  }, [savedEvents, selectedDate]);

  // Get events for a specific time slot
  const getEventsForSlot = (time: Dayjs): CalendarEvent[] => {
    return dayEvents.filter(event => {
      const eventStart = dayjs(`${event.date} ${event.time}`);
      const slotTime = time;

      // Check if event starts within this 30-minute slot
      return eventStart.hour() === slotTime.hour() &&
             Math.floor(eventStart.minute() / 30) === Math.floor(slotTime.minute() / 30);
    });
  };

  const handleCellClick = (time: Dayjs) => {
    setShowEventModal(true);
  };

  const handleEventClick = (event: CalendarEvent, e: React.MouseEvent) => {
    e.stopPropagation();
    setSelectedEvent(event);
    setShowEventModal(true);
  };

  const formatTime = (time: Dayjs) => {
    return time.format('h:mm A');
  };

  const getPriorityColor = (priority?: string) => {
    switch (priority) {
      case 'high':
        return 'bg-red-100 dark:bg-red-900/30 border-red-300 dark:border-red-700 text-red-800 dark:text-red-400 border-l-red-500';
      case 'medium':
        return 'bg-yellow-100 dark:bg-yellow-900/30 border-yellow-300 dark:border-yellow-700 text-yellow-800 dark:text-yellow-400 border-l-yellow-500';
      case 'low':
        return 'bg-green-100 dark:bg-green-900/30 border-green-300 dark:border-green-700 text-green-800 dark:text-green-400 border-l-green-500';
      default:
        return 'bg-blue-100 dark:bg-blue-900/30 border-blue-300 dark:border-blue-700 text-blue-800 dark:text-blue-400 border-l-blue-500';
    }
  };

  const calculateEventHeight = (event: CalendarEvent) => {
    const start = dayjs(`${event.date} ${event.time}`);
    const end = dayjs(`${event.date} ${event.timeEnd}`);
    const durationMinutes = end.diff(start, 'minute');
    // Each 30-minute slot is 40px, so calculate proportional height
    return Math.max((durationMinutes / 30) * 40, 40);
  };

  const isCurrentTimeSlot = (time: Dayjs) => {
    const now = dayjs();
    if (!selectedDate.isSame(now, 'day')) return false;

    return now.hour() === time.hour() &&
           Math.floor(now.minute() / 30) === Math.floor(time.minute() / 30);
  };

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="p-6 border-b border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
              {selectedDate.format('dddd, MMMM DD, YYYY')}
            </h2>
            <p className="text-gray-600 dark:text-gray-400 mt-1">
              {dayEvents.length} shift{dayEvents.length !== 1 ? 's' : ''} scheduled
            </p>
          </div>

          <button
            onClick={() => setShowEventModal(true)}
            className="flex items-center space-x-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 dark:bg-blue-700 dark:hover:bg-blue-600 text-white rounded-xl transition-colors"
          >
            <span>Add Shift</span>
          </button>
        </div>
      </div>

      {/* Day Schedule */}
      <div className="flex-1 overflow-y-auto">
        <div className="grid grid-cols-12 gap-0">
          {/* Time column */}
          <div className="col-span-2 border-r border-gray-200 dark:border-gray-700">
            {timeSlots.map((time, index) => (
              <div
                key={index}
                className={`h-10 border-b border-gray-100 dark:border-gray-700 p-2 text-right ${
                  time.minute() === 0 ? 'bg-gray-50 dark:bg-gray-900' : 'bg-white dark:bg-gray-800'
                }`}
              >
                {time.minute() === 0 && (
                  <span className="text-xs text-gray-600 dark:text-gray-400 font-medium">
                    {formatTime(time)}
                  </span>
                )}
              </div>
            ))}
          </div>

          {/* Events column */}
          <div className="col-span-10 relative">
            {timeSlots.map((time, index) => {
              const events = getEventsForSlot(time);
              const isCurrentSlot = isCurrentTimeSlot(time);

              return (
                <div
                  key={index}
                  className={`h-10 border-b border-gray-100 dark:border-gray-700 cursor-pointer relative ${
                    isCurrentSlot ? 'bg-blue-50 dark:bg-blue-900/30' : 'hover:bg-gray-50 dark:hover:bg-gray-700'
                  }`}
                  onClick={() => handleCellClick(time)}
                  onDragOver={allowDrop}
                  onDrop={dropOn(time)}
                >
                  {/* Current time indicator */}
                  {isCurrentSlot && (
                    <div className="absolute left-0 top-1/2 w-full h-0.5 bg-blue-500 z-20">
                      <div className="absolute left-0 top-1/2 transform -translate-y-1/2 w-3 h-3 bg-blue-500 rounded-full"></div>
                    </div>
                  )}

                  {/* Events */}
                  {events.map((event, eventIndex) => {
                    const conflicts = checkConflicts(event).filter(c => c.id !== event.id);

                    return (
                      <div
                        key={event.id}
                        onClick={(e) => handleEventClick(event, e)}
                        draggable={canManage}
                        onDragStart={(e) => startShiftDrag(e, event)}
                        className={`
                          absolute left-2 right-2 rounded-lg border-l-4 p-3 cursor-pointer
                          transition-all duration-200 hover:shadow-md z-10 overflow-hidden
                          ${getPriorityColor(event.priority)} ${draftRing(event)}
                        `}
                        style={{
                          height: `${calculateEventHeight(event)}px`,
                          top: '2px'
                        }}
                      >
                        {/* Event header */}
                        <div className="flex items-start justify-between mb-2">
                          <div className="flex items-center space-x-2 min-w-0 flex-1">
                            <User className="w-4 h-4 flex-shrink-0" />
                            <span className="font-semibold text-sm truncate">
                              {event.title}
                            </span>
                            {confirmationMark(event)}
                            {conflicts.length > 0 && (
                              <AlertTriangle className="w-4 h-4 text-red-500 flex-shrink-0" />
                            )}
                            {draftLabel(event) && (
                              <span className="px-1.5 py-0.5 rounded text-[10px] font-semibold flex-shrink-0 bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300">
                                {draftLabel(event)}
                              </span>
                            )}
                          </div>

                          {event.priority && (
                            <div className={`w-2 h-2 rounded-full flex-shrink-0 ${
                              event.priority === 'high' ? 'bg-red-500' :
                              event.priority === 'medium' ? 'bg-yellow-500' : 'bg-green-500'
                            }`} />
                          )}
                        </div>

                        {/* Event details */}
                        <div className="space-y-1 text-xs">
                          <div className="flex items-center space-x-2">
                            <Clock className="w-3 h-3" />
                            <span>{event.time} - {event.timeEnd}</span>
                          </div>

                          {/* approval pill, only after the shift has been worked */}
                          {(() => {
                            const approval = getApprovalView(event);
                            if (!approval) return null;
                            return (
                              <span className={`inline-block px-1.5 py-0.5 rounded text-[10px] font-semibold border ${toneClasses[approval.tone]}`}>
                                {approval.label}
                              </span>
                            );
                          })()}

                          {event.company && (
                            <div className="flex items-center space-x-2">
                              <Building className="w-3 h-3" />
                              <span className="truncate">
                                {event.company}{event.locationName ? ` · ${event.locationName}` : ''}
                              </span>
                            </div>
                          )}

                          {event.notes && (
                            <div className="flex items-start space-x-2">
                              <FileText className="w-3 h-3 mt-0.5 flex-shrink-0" />
                              <span className="truncate text-xs opacity-75">{event.notes}</span>
                            </div>
                          )}

                          {conflicts.length > 0 && (
                            <div className="text-red-600 text-xs font-medium">
                              ⚠️ {conflicts.length} conflict{conflicts.length > 1 ? 's' : ''}
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Day Summary */}
      <div className="p-4 border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
          <div>
            <div className="text-lg font-semibold text-gray-900 dark:text-white">
              {dayEvents.length}
            </div>
            <div className="text-xs text-gray-600 dark:text-gray-400">Total Shifts</div>
          </div>

          <div>
            <div className="text-lg font-semibold text-gray-900 dark:text-white">
              {new Set(dayEvents.map(e => e.title)).size}
            </div>
            <div className="text-xs text-gray-600 dark:text-gray-400">Employees</div>
          </div>

          <div>
            <div className="text-lg font-semibold text-gray-900 dark:text-white">
              {new Set(dayEvents.map(e => e.company)).size}
            </div>
            <div className="text-xs text-gray-600 dark:text-gray-400">Companies</div>
          </div>

          <div>
            <div className="text-lg font-semibold text-gray-900 dark:text-white">
              {dayEvents.filter(e => e.priority === 'high').length}
            </div>
            <div className="text-xs text-gray-600 dark:text-gray-400">High Priority</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DayView;