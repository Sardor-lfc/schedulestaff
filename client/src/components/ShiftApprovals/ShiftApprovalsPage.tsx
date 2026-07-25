import React, { useState } from 'react';
import {
  ClipboardCheck,
  Check,
  X,
  Clock,
  User,
  Mail,
  Building,
  CalendarDays,
  FileText,
  AlertTriangle
} from 'lucide-react';
import { calculateHoursBetweenTimes } from '../../utils/timeCalculations';
import { usePendingShifts, useApproveShift, useRejectShift } from './queries';
import { Skeleton } from '../ui/skeleton';

function ApprovalCardSkeleton() {
  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-5">
      <div className="flex items-start justify-between gap-3">
        <Skeleton className="h-6 w-44" />
        <Skeleton className="h-5 w-24 rounded-full" />
      </div>
      <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
        {[0, 1, 2, 3].map((i) => (
          <Skeleton key={i} className="h-4 w-40" />
        ))}
      </div>
      <div className="mt-4 flex justify-end gap-2 border-t border-gray-100 dark:border-gray-700 pt-4">
        <Skeleton className="h-9 w-28 rounded-lg" />
        <Skeleton className="h-9 w-24 rounded-lg" />
      </div>
    </div>
  );
}

function ShiftApprovalsPage() {
  const { data: shifts = [], isPending } = usePendingShifts();
  const approveShift = useApproveShift();
  const rejectShift = useRejectShift();

  // which card currently has its reason box open
  const [rejectingId, setRejectingId] = useState<string | null>(null);
  const [note, setNote] = useState('');
  const [error, setError] = useState('');

  const approve = async (id: string) => {
    setError('');
    try {
      await approveShift.mutateAsync(id);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not approve that one.');
    }
  };

  const reject = async (id: string) => {
    const reason = note;

    // close the box, the card has already left the list
    setRejectingId(null);
    setNote('');
    setError('');

    try {
      await rejectShift.mutateAsync({ id, note: reason });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not disapprove that one.');
    }
  };

  const startReject = (id: string) => {
    setRejectingId(id);
    setNote('');
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors duration-300 pt-20">
      <div className="max-w-3xl mx-auto p-4 sm:p-6 space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
            <ClipboardCheck className="w-7 h-7 text-blue-600" />
            Shift Approvals
            {shifts.length > 0 && (
              <span className="text-sm font-medium px-2 py-0.5 rounded-full bg-amber-100 text-amber-700 dark:bg-amber-900 dark:text-amber-200">
                {shifts.length} waiting
              </span>
            )}
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            Worked shifts that need a decision. Approve the ones that look right,
            or disapprove and add a reason.
          </p>
        </div>

        {error && (
          <div className="flex items-start gap-2 rounded-lg border border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-900/30 p-3 text-sm text-red-700 dark:text-red-300">
            <AlertTriangle className="w-4 h-4 mt-0.5 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <div className="space-y-4">
          {isPending ? (
            <>
              <ApprovalCardSkeleton />
              <ApprovalCardSkeleton />
            </>
          ) : shifts.length === 0 ? (
            <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-8 text-center text-gray-500 dark:text-gray-400">
              Nothing waiting. All worked shifts have been reviewed.
            </div>
          ) : (
            shifts.map((shift) => {
              const hours = calculateHoursBetweenTimes(shift.time, shift.timeEnd);
              const isRejecting = rejectingId === shift._id;

              return (
                <div
                  key={shift._id}
                  className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-5"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-2 text-lg font-semibold text-gray-900 dark:text-white">
                      <User className="w-5 h-5 text-gray-400" />
                      {shift.title}
                    </div>
                    <span className="text-sm font-medium px-2 py-0.5 rounded-full bg-amber-100 text-amber-700 dark:bg-amber-900 dark:text-amber-200">
                      Unapproved
                    </span>
                  </div>

                  <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm text-gray-600 dark:text-gray-300">
                    <div className="flex items-center gap-2">
                      <Mail className="w-4 h-4 text-gray-400" />
                      {shift.email}
                    </div>
                    <div className="flex items-center gap-2">
                      <Building className="w-4 h-4 text-gray-400" />
                      {shift.company}
                    </div>
                    <div className="flex items-center gap-2">
                      <CalendarDays className="w-4 h-4 text-gray-400" />
                      {shift.date}
                    </div>
                    <div className="flex items-center gap-2">
                      <Clock className="w-4 h-4 text-gray-400" />
                      {shift.time} - {shift.timeEnd} ({hours.toFixed(1)} h)
                    </div>
                    {shift.notes && (
                      <div className="flex items-start gap-2 sm:col-span-2">
                        <FileText className="w-4 h-4 text-gray-400 mt-0.5" />
                        <span>{shift.notes}</span>
                      </div>
                    )}
                  </div>

                  {isRejecting ? (
                    <div className="mt-4 space-y-3">
                      <textarea
                        value={note}
                        onChange={(e) => setNote(e.target.value)}
                        placeholder="Reason (optional). The employee will see this."
                        rows={2}
                        className="w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900 text-gray-900 dark:text-white text-sm p-3 focus:outline-none focus:border-blue-500"
                      />
                      <div className="flex justify-end gap-2">
                        <button
                          onClick={() => setRejectingId(null)}
                          className="px-4 py-2 text-sm font-medium text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg"
                        >
                          Cancel
                        </button>
                        <button
                          onClick={() => reject(shift._id)}
                          className="flex items-center gap-1.5 px-4 py-2 text-sm font-semibold text-white bg-red-600 hover:bg-red-700 rounded-lg"
                        >
                          <X className="w-4 h-4" />
                          Confirm disapprove
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="mt-4 flex justify-end gap-2 border-t border-gray-100 dark:border-gray-700 pt-4">
                      <button
                        onClick={() => startReject(shift._id)}
                        className="flex items-center gap-1.5 px-4 py-2 text-sm font-semibold text-red-600 dark:text-red-400 border border-red-200 dark:border-red-800 hover:bg-red-50 dark:hover:bg-red-900 rounded-lg"
                      >
                        <X className="w-4 h-4" />
                        Disapprove
                      </button>
                      <button
                        onClick={() => approve(shift._id)}
                        className="flex items-center gap-1.5 px-4 py-2 text-sm font-semibold text-white bg-green-600 hover:bg-green-700 rounded-lg"
                      >
                        <Check className="w-4 h-4" />
                        Approve
                      </button>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}

export default ShiftApprovalsPage;
