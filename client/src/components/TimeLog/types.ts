export interface TimeLog {
  _id: string;
  employeeName: string;
  employeeEmail: string;
  date: string;      // YYYY-MM-DD
  clockIn: string;   // HH:mm
  clockOut: string | null;
  notes: string;
  createdAt?: string;
}

export interface WeeklyRow {
  name: string;
  workType: string | null;
  target: number | null;
  hours: number;
  entries: number;
  openEntries: number;
  overTarget: number;
}

export interface WeeklySummary {
  week: { start: string; end: string };
  totalHours: number;
  byEmployee: WeeklyRow[];
}
