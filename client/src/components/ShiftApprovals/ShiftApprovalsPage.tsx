import React, { useCallback, useEffect, useState } from 'react';
import {
  ClipboardCheck,
  Check,
  X,
  Clock,
  User,
  Mail,
  Building,
  CalendarDays,
  FileText
} from 'lucide-react';
import { apiGet, apiPut } from '../../utils/api';
import { calculateHoursBetweenTimes } from '../../utils/timeCalculations';

interface PendingShift {
  _id: string;
  title: string;   // employee name
  email: string;
  company: string;
  date: string;
  time: string;
  timeEnd: string;
  notes?: string;
}

function ShiftApprovalsPage() {
  const [shifts, setShifts] = useState<PendingShift[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);

  // which card currently has its reason box open
  const [rejectingId, setRejectingId] = useState<string | null>(null);
  const [note, setNote] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const data = (await apiGet('/shifts/pending-approval')) as PendingShift[];
      setShifts(data);
    } catch (err) {
      console.error('Failed to load shifts waiting for approval:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  // once a shift is decided it drops off this list, so just remove it locally
  const removeFromList = (id: string) =>
    setShifts((list) => list.filter((s) => s._id !== id));

  const approve = async (id: string) => {
    setBusyId(id);
    try {
      await apiPut(`/shifts/${id}/approve`, {});
      removeFromList(id);
    } catch (err) {
      console.error('Approve failed:', err);
    } finally {
      setBusyId(null);
    }
  };

  const reject = async (id: string) => {
    setBusyId(id);
    try {
      await apiPut(`/shifts/${id}/reject`, { note });
      removeFromList(id);
      setRejectingId(null);
      setNote('');
    } catch (err) {
      console.error('Disapprove failed:', err);
    } finally {
      setBusyId(null);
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

        <div className="space-y-4">
          {shifts.length === 0 ? (
            <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-8 text-center text-gray-500 dark:text-gray-400">
              {loading ? 'Loading...' : 'Nothing waiting. All worked shifts have been reviewed.'}
            </div>
          ) : (
            shifts.map((shift) => {
              const hours = calculateHoursBetweenTimes(shift.time, shift.timeEnd);
              const isBusy = busyId === shift._id;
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
                          disabled={isBusy}
                          className="px-4 py-2 text-sm font-medium text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg"
                        >
                          Cancel
                        </button>
                        <button
                          onClick={() => reject(shift._id)}
                          disabled={isBusy}
                          className="flex items-center gap-1.5 px-4 py-2 text-sm font-semibold text-white bg-red-600 hover:bg-red-700 rounded-lg disabled:opacity-60"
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
                        disabled={isBusy}
                        className="flex items-center gap-1.5 px-4 py-2 text-sm font-semibold text-red-600 dark:text-red-400 border border-red-200 dark:border-red-800 hover:bg-red-50 dark:hover:bg-red-900 rounded-lg disabled:opacity-60"
                      >
                        <X className="w-4 h-4" />
                        Disapprove
                      </button>
                      <button
                        onClick={() => approve(shift._id)}
                        disabled={isBusy}
                        className="flex items-center gap-1.5 px-4 py-2 text-sm font-semibold text-white bg-green-600 hover:bg-green-700 rounded-lg disabled:opacity-60"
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
