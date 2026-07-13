// where someone was standing when they clocked in or out
export interface Punch {
  lat: number;
  lng: number;
  accuracy: number | null;
  distanceMeters: number | null;
  ip: string;
  device: string;
  capturedAt: string;
}

export interface JobSite {
  companyName: string;
  address: string;
  lat: number;
  lng: number;
  radiusMeters: number;
}

// end is null while they're still on it. unpaid breaks come off the paid hours.
export interface Break {
  _id: string;
  start: string;
  end: string | null;
  paid: boolean;
}

export interface TimeLog {
  _id: string;
  employeeName: string;
  employeeEmail: string;
  date: string;      // YYYY-MM-DD
  clockIn: string;   // HH:mm
  clockOut: string | null;
  notes: string;
  breaks: Break[];
  approvalStatus: 'pending' | 'approved' | 'rejected';
  locked: boolean;
  createdAt?: string;
  shiftId?: string | null;
  jobSite?: JobSite | null;
  clockInLocation?: Punch | null;
  clockOutLocation?: Punch | null;
}

// a shift the employee can start today. jobSite is null when nobody has pinned
// that company's site yet, which means the shift can't be started.
export interface ShiftToStart {
  shift: {
    _id: string;
    title: string;
    company: string;
    date: string;
    time: string;
    timeEnd: string;
  };
  jobSite: JobSite | null;
}

export interface MyShifts {
  date: string;
  shifts: ShiftToStart[];
  openLog: TimeLog | null;
}

export interface WeeklyRow {
  name: string;
  workType: string | null;
  target: number | null;
  hours: number;       // paid hours, unpaid breaks already taken off
  breakHours: number;
  entries: number;
  openEntries: number;
  overTarget: number;
}

export interface WeeklySummary {
  week: { start: string; end: string };
  totalHours: number;
  byEmployee: WeeklyRow[];
}
