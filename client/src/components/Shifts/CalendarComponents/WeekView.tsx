import React, { useContext, useMemo } from 'react';
import GlobalContext, { CalendarEvent } from '../context/GlobalContext';
import dayjs, { Dayjs } from 'dayjs';
import isoWeek from 'dayjs/plugin/isoWeek';
import { Clock, User, Building } from 'lucide-react';

dayjs.extend(isoWeek);

interface WeekViewProps {
  currentDate: Dayjs;
}

const WeekView: React.FC<WeekViewProps> = ({ currentDate }) => {
  const { savedEvents, setShowEventModal, setDaySelected, setSelectedEvent } = useContext(GlobalContext);

  // Get the week days starting from Sunday
  const weekDays = useMemo(() => {
    const startOfWeek = currentDate.startOf('week');
    return Array.from({ length: 7 }, (_, i) => startOfWeek.add(i, 'day'));
  }, [currentDate]);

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
        return 'bg-red-100 border-red-300 text-red-800';
      case 'medium':
        return 'bg-yellow-100 border-yellow-300 text-yellow-800';
      case 'low':
        return 'bg-green-100 border-green-300 text-green-800';
      default:
        return 'bg-blue-100 border-blue-300 text-blue-800';
    }
  };

  return (
    <div className="flex flex-col h-full">
      {/* Header with days */}
      <div className="grid grid-cols-8 border-b border-gray-200">
        {/* Time column header */}
        <div className="p-4 border-r border-gray-200 bg-gray-50">
          <span className="text-sm font-medium text-gray-600">Time</span>
        </div>

        {/* Day headers */}
        {weekDays.map((day) => (
          <div
            key={day.format('YYYY-MM-DD')}
            className="p-4 text-center border-r border-gray-200 bg-gray-50"
          >
            <div className="text-sm font-medium text-gray-900">
              {day.format('ddd')}
            </div>
            <div className={`text-xl font-semibold mt-1 ${
              day.isSame(dayjs(), 'day')
                ? 'text-blue-600'
                : 'text-gray-900'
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
        <div className="grid grid-cols-8">
          {/* Time column */}
          <div className="border-r border-gray-200">
            {timeSlots.map((time) => (
              <div
                key={time.hour()}
                className="h-16 border-b border-gray-100 p-2 bg-gray-50"
              >
                <span className="text-xs text-gray-600 font-medium">
                  {formatTime(time.hour())}
                </span>
              </div>
            ))}
          </div>

          {/* Day columns */}
          {weekDays.map((day) => (
            <div key={day.format('YYYY-MM-DD')} className="border-r border-gray-200">
              {timeSlots.map((time) => {
                const events = getEventsForSlot(day, time.hour());

                return (
                  <div
                    key={`${day.format('YYYY-MM-DD')}-${time.hour()}`}
                    className="h-16 border-b border-gray-100 p-1 hover:bg-gray-50 cursor-pointer relative"
                    onClick={() => handleCellClick(day, time.hour())}
                  >
                    {events.map((event, index) => (
                      <div
                        key={event.id}
                        onClick={(e) => handleEventClick(event, e)}
                        className={`
                          absolute inset-x-1 rounded-md border-l-4 p-1 text-xs cursor-pointer
                          transition-all duration-200 hover:shadow-sm z-10
                          ${getPriorityColor(event.priority)}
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