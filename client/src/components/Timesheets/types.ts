export type ApprovalStatus = 'pending' | 'approved' | 'rejected';

export interface EntryEdit {
  field: string;
  from: string;
  to: string;
  reason: string;
  editedByName: string;
  editedAt: string;
}

export interface EntryBreak {
  _id: string;
  start: string;
  end: string | null;
  paid: boolean;
  minutes: number;
}

// one punch, as the timesheet table shows it
export interface TimesheetEntry {
  _id: string;
  date: string;
  clockIn: string;
  clockOut: string | null;
  hours: number;
  breakMinutes: number;
  breaks: EntryBreak[];
  onBreak: boolean;
  open: boolean;          // still on the clock
  approvalStatus: ApprovalStatus;
  locked: boolean;
  reviewedByName: string;
  reviewNote: string;
  edits: EntryEdit[];
  notes: string;
  jobSite: string | null;
}

// one person's block: their entries plus what they get paid for them
export interface EmployeeSheet {
  name: string;
  rate: number;
  hasRate: boolean;
  regularHours: number;
  overtimeHours: number;
  doubleHours: number;
  totalHours: number;
  breakHours: number;
  nightHours: number;
  weekendHours: number;
  premiumPay: number;
  gross: number;
  entries: TimesheetEntry[];
  pending: number;
  openEntries: number;
  approved: boolean;
  locked: boolean;
}

export interface PayRules {
  dailyOvertimeAfter: number;
  dailyDoubleAfter: number;
  weeklyOvertimeAfter: number;
  seventhDayRule: boolean;
  overtimeMultiplier: number;
  doubleMultiplier: number;
  nightPremiumPerHour: number;
  nightStartHour: number;
  nightEndHour: number;
  weekendPremiumPerHour: number;
  breakRequiredAfterHours: number;
  breakMinutes: number;
}

export interface Timesheet {
  period: { from: string; to: string };
  rules: PayRules;
  employees: EmployeeSheet[];
  totals: {
    hours: number;
    overtimeHours: number;
    gross: number;
    pending: number;
    unratedCount: number;
  };
}
