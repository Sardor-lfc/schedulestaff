export interface SwapCandidate {
  employeeId: string;
  name: string;
  score: number;
  reasons: string[];
}

export interface SwapRequest {
  _id: string;
  shiftId: string;
  requestedByName: string;
  date: string;
  time: string;
  timeEnd: string;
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
}

export interface UpcomingShift {
  _id: string;
  title: string;
  date: string;
  time: string;
  timeEnd: string;
  swapRequested?: boolean;
}
