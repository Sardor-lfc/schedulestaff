// a shift only needs approval once it's been worked, so once its end time
// has passed. these helpers work out what to show for that.

export type ApprovalStatus = 'pending' | 'approved' | 'rejected';

interface ShiftLike {
  date: string;
  timeEnd: string;
  approvalStatus?: ApprovalStatus;
  reviewedBy?: string;
  reviewNote?: string;
}

export function hasShiftEnded(shift: ShiftLike): boolean {
  const end = new Date(`${shift.date}T${shift.timeEnd}`);
  return end.getTime() <= Date.now();
}

export interface ApprovalView {
  label: string;
  detail: string;
  tone: 'amber' | 'green' | 'red';
}

// what to show for a worked shift, or null if it hasn't ended yet
export function getApprovalView(shift: ShiftLike): ApprovalView | null {
  if (!hasShiftEnded(shift)) return null;

  const status = shift.approvalStatus || 'pending';

  if (status === 'approved') {
    return {
      label: 'Approved',
      detail: shift.reviewedBy ? `Approved by ${shift.reviewedBy}` : 'Approved',
      tone: 'green'
    };
  }
  if (status === 'rejected') {
    return {
      label: 'Not approved',
      detail: shift.reviewNote ? `Not approved: ${shift.reviewNote}` : 'Not approved by your manager',
      tone: 'red'
    };
  }
  return {
    label: 'Unapproved',
    detail: 'Waiting for a manager to approve this shift',
    tone: 'amber'
  };
}

export const toneClasses: Record<ApprovalView['tone'], string> = {
  amber: 'bg-amber-100 text-amber-800 border-amber-300 dark:bg-amber-900 dark:text-amber-200 dark:border-amber-700',
  green: 'bg-green-100 text-green-800 border-green-300 dark:bg-green-900 dark:text-green-200 dark:border-green-700',
  red: 'bg-red-100 text-red-800 border-red-300 dark:bg-red-900 dark:text-red-200 dark:border-red-700'
};
