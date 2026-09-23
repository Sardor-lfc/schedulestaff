export interface SlotTemplate {
  time: string;
  timeEnd: string;
  position: string;
  staff: number;
}

export interface Slot {
  date: string;
  time: string;
  timeEnd: string;
  position?: string;
}

export interface DraftAssignment {
  date: string;
  time: string;
  timeEnd: string;
  position?: string;
  employee: string;
  email: string;
  company: string;
  score: number;
  reasons: string[];
}

export interface UnfilledSlot {
  date: string;
  time: string;
  timeEnd: string;
  position?: string;
  reason: string;
}

export interface AutofillDraft {
  summary: { slots: number; filled: number; unfilled: number };
  assignments: DraftAssignment[];
  unfilled: UnfilledSlot[];
  range?: { start: string; end: string };
  source?: string;
  warnings?: string[];
}

export interface AutofillOptions {
  assumeAvailableIfUnset: boolean;
}

export interface SaveResult {
  created: number;
  failures: string[];
}
