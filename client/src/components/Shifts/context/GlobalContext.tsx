import React from "react";
import { Dayjs } from "dayjs";

export interface CalendarEvent {
  id: number;
  title: string;
  time: string;
  timeEnd: string;
  day: number;
  email: string;
  date: string;
  company: string;
  isRecurring?: boolean;
  recurringPattern?: 'daily' | 'weekly' | 'monthly';
  recurringEndDate?: string;
  parentRecurringId?: number;
  templateId?: number;
  priority?: 'low' | 'medium' | 'high';
  notes?: string;
}

export interface ShiftTemplate {
  id: number;
  name: string;
  time: string;
  timeEnd: string;
  defaultEmployee?: string;
  defaultCompany?: string;
  description?: string;
  tags?: string[];
}

export interface EmployeeAvailability {
  employeeId: string;
  dayOfWeek: number; // 0-6 (Sunday-Saturday)
  startTime: string;
  endTime: string;
  isAvailable: boolean;
}

interface GlobalContextType {
  monthIndex: number;
  setMonthIndex: (index: number) => void;
  smallCalendarMonth: number | null;
  setSmallCalendarMonth: (index: number | null) => void;
  daySelected: Dayjs | null;
  setDaySelected: (day: Dayjs) => void;
  showEventModal: boolean;
  setShowEventModal: (show: boolean) => void;
  dispatchCalEvent: (action: { type: string; payload: CalendarEvent }) => void;
  savedEvents: CalendarEvent[];
  selectedEvent: CalendarEvent | null;
  setSelectedEvent: (event: CalendarEvent | null) => void;
  setLabels: (labels: { label: string; checked: boolean }[]) => void;
  labels: { label: string; checked: boolean }[];
  updateLabel: (label: { label: string; checked: boolean }) => void;
  filteredEvents: CalendarEvent[];
  employeeHours: Record<string, number>;
  shiftTemplates: ShiftTemplate[];
  setShiftTemplates: (templates: ShiftTemplate[]) => void;
  employeeAvailability: EmployeeAvailability[];
  setEmployeeAvailability: (availability: EmployeeAvailability[]) => void;
  calendarView: 'month' | 'week' | 'day';
  setCalendarView: (view: 'month' | 'week' | 'day') => void;
  checkConflicts: (newEvent: CalendarEvent) => CalendarEvent[];
  createRecurringShifts: (event: CalendarEvent) => CalendarEvent[];
}

const GlobalContext = React.createContext<GlobalContextType>({
  monthIndex: 0,
  setMonthIndex: () => {},
  smallCalendarMonth: 0,
  setSmallCalendarMonth: () => {},
  daySelected: null,
  setDaySelected: () => {},
  showEventModal: false,
  setShowEventModal: () => {},
  dispatchCalEvent: () => {},
  savedEvents: [],
  selectedEvent: null,
  setSelectedEvent: () => {},
  setLabels: () => {},
  labels: [],
  updateLabel: () => {},
  filteredEvents: [],
  employeeHours: {},
  shiftTemplates: [],
  setShiftTemplates: () => {},
  employeeAvailability: [],
  setEmployeeAvailability: () => {},
  calendarView: 'month',
  setCalendarView: () => {},
  checkConflicts: () => [],
  createRecurringShifts: () => [],
});

export default GlobalContext; 