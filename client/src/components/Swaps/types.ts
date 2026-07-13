export interface SwapCandidate {
  employeeId: string;
  name: string;
  score: number;
  reasons: string[];
}

// 'swap' is someone giving a shift up, 'open' is a manager posting one nobody is on.
// same pool, same claim and assign flow.
export type SwapKind = 'swap' | 'open';

export interface SwapRequest {
  _id: string;
  kind: SwapKind;
  shiftId: string;
  requestedByName: string;  // empty on an open shift, nobody had it
  date: string;
  time: string;
  timeEnd: string;
  position?: string;
  reason: string;
  candidates: SwapCandidate[];
  status: 'open' | 'claimed' | 'filled' | 'cancelled';
  claimedByName?: string;
  filledByName?: string;
  createdAt: string;
}

export interface SwapStats {
  open: number;
  claimed: number;
  filled: number;
  openShifts: number;
}

export interface UpcomingShift {
  _id: string;
  title: string;
  date: string;
  time: string;
  timeEnd: string;
  swapRequested?: boolean;
}
