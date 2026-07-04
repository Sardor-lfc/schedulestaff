export interface BoardShift {
  _id: string;
  title: string;
  date: string;
  time: string;
  timeEnd: string;
  company: string;
  confirmation: 'pending' | 'confirmed' | 'declined';
  swapRequested: boolean;
  reminded: boolean;
}

export interface BoardSummary {
  total: number;
  confirmed: number;
  pending: number;
  declined: number;
  openSwaps: number;
  needsAttention: number;
}

export interface Board {
  generatedAt: string;
  range: { start: string; end: string };
  summary: BoardSummary;
  shifts: BoardShift[];
}

export type ShiftState = 'attention' | 'awaiting' | 'confirmed';

// which column a shift belongs in. declines and open swaps need a manager, so
// they float to the top regardless of confirmation.
export function shiftState(s: BoardShift): ShiftState {
  if (s.confirmation === 'declined' || s.swapRequested) return 'attention';
  if (s.confirmation === 'confirmed') return 'confirmed';
  return 'awaiting';
}
