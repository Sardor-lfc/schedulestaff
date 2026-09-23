export interface ReplanWeek {
  start: string;
  end: string;
}

export interface ReplanStart {
  planId: string;
  week: ReplanWeek;
  slots: number;
  brokenShiftIds: string[];
  maxSeconds: number;
}

export interface ReplanChange {
  shiftId: string | null;
  date: string | null;
  time: string | null;
  timeEnd: string | null;
  position: string;
  from: string | null;
  to: string | null;
  wasNotified: boolean;
}

export interface ReplanUnfilled {
  date: string;
  time: string;
  timeEnd: string;
  position?: string;
  reason: string;
}

export interface ReplanPlan {
  planId?: string;
  status: string;
  score?: string;
  summary?: { slots: number; filled: number; unfilled: number };
  unfilled?: ReplanUnfilled[];
  changes: ReplanChange[];
  week: ReplanWeek;
}

export interface ReplanApplyResult {
  applied: number;
  failures: string[];
}
