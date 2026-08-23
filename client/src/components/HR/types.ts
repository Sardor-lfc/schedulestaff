// What the HR endpoints return. Moved out of the pages so the hooks can use them too.

export interface Promotion {
  _id: string;
  employeeName: string;
  fromPosition: string;
  toPosition: string;
  fromSalary: number;
  newSalary: number;
  reason: string;
  status: 'pending' | 'manager_approved' | 'approved' | 'rejected';
  requestedByName: string;
  managerApprovedByName?: string;
  hrApprovedByName?: string;
  rejectionReason?: string;
}

export interface SalaryChange {
  _id: string;
  field: 'salary' | 'hourlyRate';
  oldValue: number;
  newValue: number;
  reason: string;
  source: string;
  effectiveDate: string;
  changedByName: string;
}

export interface ChecklistItem {
  title: string;
  category: string;
  done: boolean;
  completedAt: string | null;
}

export interface Checklist {
  _id: string;
  employeeName: string;
  items: ChecklistItem[];
  progress: { done: number; total: number; percent: number };
}

export interface Review {
  employeeId: string;
  employeeName: string;
  employeePosition?: string;
  index: number;
  reviewDate?: string;
  reviewer?: string;
  overallRating?: number;
  goals?: string[];
  achievements?: string[];
  areasForImprovement?: string[];
  nextReviewDate?: string;
}

export type NotificationType =
  | 'birthday'
  | 'contract_expiry'
  | 'credential_expiry'
  | 'leave_request'
  | 'shift_comment'
  | 'shift_approval'
  | 'availability_request'
  | 'system';

export interface Notification {
  _id: string;
  type: NotificationType;
  title: string;
  message: string;
  read: boolean;
  createdAt: string;
}

export interface AuditChange {
  field: string;
  from: any;
  to: any;
}

export interface AuditEntry {
  _id: string;
  actorName: string;
  action: string;
  entityType?: string;
  entityName?: string;
  changes: AuditChange[];
  summary?: string;
  ipAddress: string;
  createdAt: string;
}

export interface BudgetRow {
  _id: string | null;
  department: string;
  period: string;
  budgetAmount: number;
  actual: number;
  remaining: number;
  headcount: number;
  overBudget: boolean;
  usedPercent: number;
}

export interface Analytics {
  month: string;
  totals: {
    scheduledShifts: number;
    lateArrivals: number;
    avgHours: number;
    absenteePercent: number;
    absentCount: number;
  };
  daily: { date: string; present: number }[];
  lateArrivals: {
    employeeName: string;
    date: string;
    scheduled: string;
    actual: string;
    minutesLate: number;
  }[];
  perEmployee: {
    name: string;
    scheduled: number;
    worked: number;
    late: number;
    absent: number;
    hours: number;
  }[];
}
