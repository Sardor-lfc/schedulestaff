import React, { useContext, useMemo } from 'react';
import GlobalContext, { CalendarEvent } from '../context/GlobalContext';
import dayjs, { Dayjs } from 'dayjs';
import isoWeek from 'dayjs/plugin/isoWeek';
import { Clock, User, Building } from 'lucide-react';
import { draftLabel, draftRing } from './publishStyles';
import { startShiftDrag, isShiftDrag, droppedShiftId } from './dragShift';
import { confirmationMark } from './confirmationStyles';
import { useUserContext } from '../../../UserContext';
import { can } from '../../../utils/permissions';

dayjs.extend(isoWeek);

interface WeekViewProps {
  currentDate: Dayjs;
}

const WeekView: React.FC<WeekViewProps> = ({ currentDate }) => {
  const { filteredEvents, setShowEventModal, setDaySelected, setSelectedEvent, moveShift, weekStartsOn } = useContext(GlobalContext);
  const canManage = can(useUserContext()?.userInfo?.role, 'schedule.manage');
  const savedEvents = filteredEvents;

  // the week runs from whichever day settings say it starts on
  const weekDays = useMemo(() => {
    const startOfWeek = currentDate.subtract((currentDate.day() - weekStartsOn + 7) % 7, 'day');
    return Array.from({ length: 7 }, (_, i) => startOfWeek.add(i, 'day'));
  }, [currentDate, weekStartsOn]);

  // dropping on an hour cell moves the shift to that day and starts it on the hour
  const dropOn = (day: Dayjs, hour: number) => (e: React.DragEvent) => {
    if (!isShiftDrag(e)) return;
    e.preventDefault();
    const shift = savedEvents.find((evt) => String(evt.id) === droppedShiftId(e));
    if (!shift) return;
    moveShift(shift, { date: day.format('YYYY-MM-DD'), time: `${String(hour).padStart(2, '0')}:00` }).catch(() => {});
  };

  const allowDrop = (e: React.DragEvent) => {
    if (isShiftDrag(e)) e.preventDefault();
  };

  // Generate time slots (24 hours)
  const timeSlots = useMemo(() => {
    return Array.from({ length: 24 }, (_, i) => dayjs().hour(i).minute(0));
  }, []);

  // Get events for a specific day and time slot
  const getEventsForSlot = (day: Dayjs, hour: number): CalendarEvent[] => {
    return savedEvents.filter(event => {
      const eventDate = dayjs(event.date);
      const eventHour = parseInt(event.time.split(':')[0]);
      return eventDate.isSame(day, 'day') && eventHour === hour;
    });
  };

  const handleCellClick = (day: Dayjs, hour: number) => {
    setDaySelected(day);
    setShowEventModal(true);
  };

  const handleEventClick = (event: CalendarEvent, e: React.MouseEvent) => {
    e.stopPropagation();
    setSelectedEvent(event);
    setShowEventModal(true);
  };

  const formatTime = (hour: number) => {
    return dayjs().hour(hour).minute(0).format('h A');
  };

  const getPriorityColor = (priority?: string) => {
    switch (priority) {
      case 'high':
        return 'bg-red-100 dark:bg-red-900/30 border-red-300 dark:border-red-700 text-red-800 dark:text-red-400';
      case 'medium':
        return 'bg-yellow-100 dark:bg-yellow-900/30 border-yellow-300 dark:border-yellow-700 text-yellow-800 dark:text-yellow-400';
      case 'low':
        return 'bg-green-100 dark:bg-green-900/30 border-green-300 dark:border-green-700 text-green-800 dark:text-green-400';
      default:
        return 'bg-blue-100 dark:bg-blue-900/30 border-blue-300 dark:border-blue-700 text-blue-800 dark:text-blue-400';
    }
  };

  return (
    <div className="flex flex-col h-full overflow-x-auto">
      {/* Header with days. Smaller min-width on mobile so phones don't scroll as much */}
      <div className="grid grid-cols-8 border-b border-gray-200 dark:border-gray-700 min-w-[560px] sm:min-w-[800px]">
        {/* Time column header */}
        <div className="p-2 sm:p-4 border-r border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900">
          <span className="text-xs sm:text-sm font-medium text-gray-600 dark:text-gray-400">Time</span>
        </div>

        {/* Day headers */}
        {weekDays.map((day) => (
          <div
            key={day.format('YYYY-MM-DD')}
            className="p-2 sm:p-4 text-center border-r border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900"
          >
            <div className="text-xs sm:text-sm font-medium text-gray-900 dark:text-white">
              {day.format('ddd')}
            </div>
            <div className={`text-base sm:text-xl font-semibold mt-1 ${
              day.isSame(dayjs(), 'day')
                ? 'text-blue-600 dark:text-blue-400'
                : 'text-gray-900 dark:text-white'
            }`}>
              {day.format('DD')}
            </div>
            {day.isSame(dayjs(), 'day') && (
              <div className="w-2 h-2 bg-blue-600 rounded-full mx-auto mt-1"></div>
            )}
          </div>
        ))}
      </div>

      {/* Time grid */}
      <div className="flex-1 overflow-y-auto">
        <div className="grid grid-cols-8 min-w-[560px] sm:min-w-[800px]">
          {/* Time column */}
          <div className="border-r border-gray-200 dark:border-gray-700">
            {timeSlots.map((time) => (
              <div
                key={time.hour()}
                className="h-16 border-b border-gray-100 dark:border-gray-700 p-2 bg-gray-50 dark:bg-gray-900"
              >
                <span className="text-xs text-gray-600 dark:text-gray-400 font-medium">
                  {formatTime(time.hour())}
                </span>
              </div>
            ))}
          </div>

          {/* Day columns */}
          {weekDays.map((day) => (
            <div key={day.format('YYYY-MM-DD')} className="border-r border-gray-200 dark:border-gray-700">
              {timeSlots.map((time) => {
                const events = getEventsForSlot(day, time.hour());

                return (
                  <div
                    key={`${day.format('YYYY-MM-DD')}-${time.hour()}`}
                    className="h-16 border-b border-gray-100 dark:border-gray-700 p-1 hover:bg-gray-50 dark:hover:bg-gray-700 cursor-pointer relative"
                    onClick={() => handleCellClick(day, time.hour())}
                    onDragOver={allowDrop}
                    onDrop={dropOn(day, time.hour())}
                  >
                    {events.map((event, index) => (
                      <div
                        key={event.id}
                        onClick={(e) => handleEventClick(event, e)}
                        draggable={canManage}
                        onDragStart={(e) => startShiftDrag(e, event)}
                        className={`
                          absolute inset-x-1 rounded-md border-l-4 p-1 text-xs cursor-pointer
                          transition-all duration-200 hover:shadow-sm z-10
                          ${getPriorityColor(event.priority)} ${draftRing(event)}
                        `}
                        style={{
                          top: `${index * 20}px`,
                          height: 'calc(100% - 4px)',
                          maxHeight: '56px'
                        }}
                      >
                        <div className="flex items-center space-x-1 mb-1">
                          <User className="w-3 h-3" />
                          <span className="font-medium truncate">
                            {event.title}
                          </span>
                          {confirmationMark(event)}
                          {draftLabel(event) && (
                            <span className="ml-auto text-[10px] font-bold uppercase shrink-0">
                              {draftLabel(event)}
                            </span>
                          )}
                        </div>
                        <div className="flex items-center space-x-1 text-xs opacity-75">
                          <Clock className="w-3 h-3" />
                          <span>{event.time}-{event.timeEnd}</span>
                        </div>
                        {event.company && (
                          <div className="flex items-center space-x-1 text-xs opacity-75">
                            <Building className="w-3 h-3" />
                            <span className="truncate">{event.company}</span>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default WeekView;