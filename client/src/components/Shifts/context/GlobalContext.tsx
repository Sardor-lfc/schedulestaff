import React from "react";
import { Dayjs } from "dayjs";

export type PublishState = 'draft' | 'published' | 'edited';

export interface PublishResult {
  published: number;
  added: number;
  changed: number;
  notified: number;
  unreachable: string[];
  message: string;
}

export interface CopyWeekSkip {
  date: string;
  time: string;
  timeEnd: string;
  employee: string | null;
  reason: string;
}

export interface CopyWeekResult {
  from: { start: string; end: string };
  to: { start: string; end: string };
  weeks: number;
  source: number;
  copied: number;
  skipped: CopyWeekSkip[];
  preview: boolean;
}

export interface CalendarEvent {
  id: number | string; // Support both old number IDs and new MongoDB string IDs
  _id?: string; // MongoDB ID from API
  title: string;
  employeeId?: string | null;
  time: string;
  timeEnd: string;
  day: number;
  email: string;
  date: string;
  company: string;
  position?: string;
  locationId?: string | null;
  locationName?: string;
  confirmation?: 'pending' | 'confirmed' | 'declined';
  label?: string; // For filtering compatibility
  isRecurring?: boolean;
  recurringPattern?: 'daily' | 'weekly' | 'monthly';
  recurringEndDate?: string;
  parentRecurringId?: number;
  templateId?: number | string;
  priority?: 'low' | 'medium' | 'high';
  notes?: string;
  status?: 'scheduled' | 'in_progress' | 'completed' | 'cancelled';
  approvalStatus?: 'pending' | 'approved' | 'rejected';
  reviewedBy?: string; // manager/admin who approved or rejected
  reviewedAt?: string;
  reviewNote?: string;
  publishState?: PublishState;
  pendingChanges?: string[];
  publishedAt?: string | null;
  isOpen?: boolean;
  userId?: string; // For API compatibility
}

export interface ShiftTemplate {
  id: number | string; // Support both old and new IDs
  _id?: string; // MongoDB ID from API
  name: string;
  time: string;
  timeEnd: string;
  defaultEmployee?: string;
  defaultCompany?: string;
  description?: string;
  tags?: string[];
  category?: string;
  isActive?: boolean;
  userId?: string; // For API compatibility
}

export interface EmployeeAvailability {
  _id?: string; // MongoDB ID from API
  employeeId: string;
  employeeName?: string;
  dayOfWeek: number; // 0-6 (Sunday-Saturday)
  startTime: string;
  endTime: string;
  isAvailable: boolean;
  notes?: string;
  isRecurring?: boolean;
  userId?: string; // For API compatibility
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
  dispatchCalEvent: (action: { type: string; payload: CalendarEvent }) => Promise<CalendarEvent[] | void>;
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
  moveShift: (event: CalendarEvent, target: { date: string; time?: string }) => Promise<CalendarEvent | void>;
  weekStartsOn: number;
  orgPositions: string[];
  locationFilter: string;
  setLocationFilter: (locationName: string) => void;
  publishSchedule: (from: string, to: string) => Promise<PublishResult>;
  copyWeek: (from: string, to: string, options?: { includeOpen?: boolean; preview?: boolean }) => Promise<CopyWeekResult>;
  refreshShifts: () => Promise<void>;
  loading: boolean;
  error: string | null;
  setError: (error: string | null) => void;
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
  dispatchCalEvent: async () => {},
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
  moveShift: async () => {},
  weekStartsOn: 0,
  orgPositions: [],
  locationFilter: '',
  setLocationFilter: () => {},
  publishSchedule: async () => ({
    published: 0,
    added: 0,
    changed: 0,
    notified: 0,
    unreachable: [],
    message: ''
  }),
  copyWeek: async () => ({
    from: { start: '', end: '' },
    to: { start: '', end: '' },
    weeks: 0,
    source: 0,
    copied: 0,
    skipped: [],
    preview: true
  }),
  refreshShifts: async () => {},
  loading: false,
  error: null,
  setError: () => {},
});

export default GlobalContext; 