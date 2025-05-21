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
});

export default GlobalContext; 