import React, { useContext, useEffect, useState } from 'react';
import GlobalContext from '../context/GlobalContext';
import dayjs from 'dayjs';
import { Save, UserMinus } from 'lucide-react';
import { Employee } from '../../../types/employee';
import { useEmployees } from '../../../hooks/useEmployeesQuery';
import EventModalHeader from '../FormComponents/EventModalHeader';
import EmployeeSelector from '../FormComponents/EmployeeSelector';
import DateTimeSelector from '../FormComponents/DateTimeSelector';
import ConflictWarning from '../FormComponents/ConflictWarning';
import PriorityAndOptions from '../FormComponents/PriorityAndOptions';
import RecurringOptions from '../FormComponents/RecurringOptions';
import NotesSection from '../FormComponents/NotesSection';
import PositionSelector from '../FormComponents/PositionSelector';
import LocationSelector from '../FormComponents/LocationSelector';
import ShiftComments from './ShiftComments';
import ShiftAttendance from './ShiftAttendance';
import ReplanPanel from '../Replan/ReplanPanel';
import { useUserContext } from '../../../UserContext';
import { can } from '../../../utils/permissions';
import { getApprovalView, toneClasses } from '../../../utils/shiftApproval';
import { draftLabel } from './publishStyles';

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
    checkConflicts,
    refreshShifts,
  } = useContext(GlobalContext);

  const { data: employees = [] } = useEmployees();

  const [selectedEmployee, setSelectedEmployee] = useState<{
    employeeId?: string;
    name: string;
    email: string;
    company: string;
  }>({
    employeeId: selectedEvent ? selectedEvent.employeeId || undefined : initialEmployee?._id,
    name: selectedEvent ? selectedEvent.title : initialEmployee?.name || '',
    email: selectedEvent ? selectedEvent.email : initialEmployee?.email || '',
    company: selectedEvent ? selectedEvent.company : initialEmployee?.company || ''
  });
  const [position, setPosition] = useState(selectedEvent?.position || initialEmployee?.position || '');
  const [locationId, setLocationId] = useState(selectedEvent?.locationId || '');
  const [time, setTime] = useState(selectedEvent ? selectedEvent.time : '');
  const [timeEnd, setTimeEnd] = useState(selectedEvent ? selectedEvent.timeEnd : '');
  const [eventDate, setEventDate] = useState(
    selectedEvent
      ? dayjs(selectedEvent.date).format('YYYY-MM-DD')
      : daySelected?.format('YYYY-MM-DD') || dayjs().format('YYYY-MM-DD')
  );
  const [isRecurring, setIsRecurring] = useState(selectedEvent?.isRecurring || false);
  const [recurringPattern, setRecurringPattern] = useState<'daily' | 'weekly' | 'monthly'>(
    selectedEvent?.recurringPattern || 'weekly'
  );
  const [recurringEndDate, setRecurringEndDate] = useState(
    selectedEvent?.recurringEndDate || dayjs().add(1, 'month').format('YYYY-MM-DD')
  );
  const [priority, setPriority] = useState<'low' | 'medium' | 'high'>(
    selectedEvent?.priority || 'medium'
  );
  const [notes, setNotes] = useState(selectedEvent?.notes || '');
  const [conflicts, setConflicts] = useState<any[]>([]);
  const [findingCover, setFindingCover] = useState(false);

  // employees can read a shift and comment, but not create/edit/delete.
  // the server enforces this too.
  const userContext = useUserContext();
  const canManage = can(userContext?.userInfo?.role, 'schedule.manage');

  useEffect(() => {
    if (initialEmployee) {
      setSelectedEmployee({
        employeeId: initialEmployee._id,
        name: initialEmployee.name,
        email: initialEmployee.email,
        company: initialEmployee.company
      });
    }
  }, [initialEmployee]);

  // picking a person fills the role in from their record, if the field is empty
  const pickEmployee = (person: { employeeId: string; name: string; email: string; company: string }) => {
    setSelectedEmployee(person);
    if (person.company !== selectedEmployee.company) setLocationId('');
    if (!position) {
      const record = employees.find((emp) => emp._id === person.employeeId);
      if (record?.position) setPosition(record.position);
    }
  };

  // Check for conflicts when key fields change
  useEffect(() => {
    if (selectedEmployee.name && time && timeEnd && eventDate) {
      const newEvent = {
        title: selectedEmployee.name,
        time,
        timeEnd,
        date: eventDate,
        email: selectedEmployee.email,
        company: selectedEmployee.company,
        id: selectedEvent?.id || 0,
        day: dayjs(eventDate).valueOf()
      };

      const foundConflicts = checkConflicts(newEvent);
      setConflicts(foundConflicts.filter(conflict => conflict.id !== selectedEvent?.id));
    }
  }, [selectedEmployee.name, selectedEmployee.company, selectedEmployee.email, time, timeEnd, eventDate, checkConflicts, selectedEvent?.id]);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    const selectedDate = dayjs(eventDate);

    const calendarEvent = {
      title: selectedEmployee.name,
      employeeId: selectedEmployee.employeeId || null,
      time,
      email: selectedEmployee.email,
      timeEnd,
      day: selectedDate.valueOf(),
      date: eventDate,
      id: selectedEvent ? selectedEvent.id : Date.now(),
      company: selectedEmployee.company,
      position,
      locationId: locationId || null,
      isRecurring,
      recurringPattern: isRecurring ? recurringPattern : undefined,
      recurringEndDate: isRecurring ? recurringEndDate : undefined,
      priority,
      notes,
    };

    // the server expands a recurring shift into its dates, so both cases are
    // one request and the calendar gets back whatever it created
    dispatchCalEvent({
      type: selectedEvent ? 'update' : 'push',
      payload: calendarEvent
    });

    handleClose();
  }

  const handleClose = () => {
    setShowEventModal(false);
    onClose();
  };

  const handleDelete = () => {
    if (selectedEvent) {
      dispatchCalEvent({
        type: 'delete',
        payload: selectedEvent,
      });
    }
    handleClose();
  };

  return (
    <div className="fixed inset-0 bg-black/50 dark:bg-black/70 backdrop-blur-md flex items-center justify-center z-50 p-4">
      <div className="relative w-full max-w-2xl max-h-[95vh] overflow-hidden">
        {/* Main modal container - Ultra clean */}
        <div className="bg-white dark:bg-gray-800 rounded-3xl shadow-2xl border border-gray-100/50 dark:border-gray-700/50 overflow-hidden">
          {/* Header */}
          <EventModalHeader
            selectedEvent={selectedEvent}
            daySelected={daySelected}
            onClose={handleClose}
            onDelete={handleDelete}
            canManage={canManage}
          />

          {/* Form */}
          <div className="max-h-[calc(95vh-140px)] overflow-y-auto">
            <form onSubmit={handleSubmit} className="p-6 space-y-8">
              {!canManage && (
                <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 text-sm text-amber-800 dark:text-amber-300">
                  View only. You don't have permission to change shifts. You can still
                  read the details and post in the comments below.
                </div>
              )}

              {selectedEvent && draftLabel(selectedEvent) && (
                <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 text-sm text-amber-800 dark:text-amber-300">
                  {selectedEvent.publishState === 'draft' ? (
                    <span>
                      <span className="font-semibold">Draft.</span> {selectedEvent.title} cannot see
                      this yet. Publish the schedule to send it out.
                    </span>
                  ) : (
                    <span>
                      <span className="font-semibold">Changed since it was published.</span>{' '}
                      {selectedEvent.pendingChanges?.length
                        ? `The ${selectedEvent.pendingChanges.join(' and ')} moved. `
                        : ''}
                      {selectedEvent.title} still sees the old version until you publish again.
                    </span>
                  )}
                </div>
              )}

              {/* approval state, only shows once the shift has been worked */}
              {selectedEvent && (() => {
                const approval = getApprovalView(selectedEvent);
                if (!approval) return null;
                return (
                  <div className={`p-3 rounded-xl border text-sm ${toneClasses[approval.tone]}`}>
                    <span className="font-semibold">{approval.label}.</span> {approval.detail}.
                  </div>
                );
              })()}

              {/* Employee Selection */}
              <EmployeeSelector
                employees={employees}
                selectedEmployee={selectedEmployee}
                onEmployeeChange={pickEmployee}
              />

              <PositionSelector value={position} onChange={setPosition} disabled={!canManage} />

              <LocationSelector
                company={selectedEmployee.company}
                value={locationId}
                onChange={setLocationId}
                disabled={!canManage}
              />

              {/* Date and Time */}
              <DateTimeSelector
                eventDate={eventDate}
                time={time}
                timeEnd={timeEnd}
                onDateChange={setEventDate}
                onTimeChange={setTime}
                onTimeEndChange={setTimeEnd}
              />

              {/* Conflicts Warning */}
              <ConflictWarning conflicts={conflicts} />

              {/* Priority and Options */}
              <PriorityAndOptions
                priority={priority}
                isRecurring={isRecurring}
                onPriorityChange={setPriority}
                onRecurringChange={setIsRecurring}
              />

              {/* Recurring Options */}
              <RecurringOptions
                isRecurring={isRecurring}
                recurringPattern={recurringPattern}
                recurringEndDate={recurringEndDate}
                eventDate={eventDate}
                onPatternChange={setRecurringPattern}
                onEndDateChange={setRecurringEndDate}
              />

              {/* Notes */}
              <NotesSection
                notes={notes}
                onNotesChange={setNotes}
              />

              {canManage && selectedEvent?._id && !selectedEvent.isOpen && (
                findingCover ? (
                  <ReplanPanel shift={selectedEvent} onApplied={refreshShifts} />
                ) : (
                  <button
                    type="button"
                    onClick={() => setFindingCover(true)}
                    className="inline-flex items-center gap-2 text-sm font-semibold text-blue-600 dark:text-blue-400 hover:underline"
                  >
                    <UserMinus className="w-4 h-4" />
                    {selectedEvent.title} called out, find cover
                  </button>
                )
              )}

              {/* clock in/out record, only there once someone has started the shift */}
              {selectedEvent?._id && <ShiftAttendance shiftId={selectedEvent._id} />}

              {/* comments only show once the shift is saved and has an id */}
              {selectedEvent?._id && (
                <ShiftComments shiftId={selectedEvent._id} ownerId={selectedEvent.userId} />
              )}

              {/* Action Buttons - Clean */}
              <div className="flex justify-end space-x-4 pt-8 border-t border-gray-100/50 dark:border-gray-700/50">
                <button
                  type="button"
                  onClick={handleClose}
                  className="px-8 py-3.5 text-sm font-semibold text-gray-600 dark:text-gray-400 bg-gray-50/80 dark:bg-gray-700/80 hover:bg-gray-100/80 dark:hover:bg-gray-600/80 rounded-xl transition-all duration-200 tracking-tight"
                >
                  {canManage ? 'Cancel' : 'Close'}
                </button>
                {canManage && (
                  <button
                    type="submit"
                    className="inline-flex items-center px-8 py-3.5 text-sm font-semibold text-white bg-black hover:bg-gray-800 dark:bg-gray-700 dark:hover:bg-gray-600 rounded-xl transition-all duration-200 shadow-sm tracking-tight"
                  >
                    <Save className="w-4 h-4 mr-2.5" />
                    {selectedEvent ? 'Update Shift' : 'Create Shift'}
                  </button>
                )}
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
} 