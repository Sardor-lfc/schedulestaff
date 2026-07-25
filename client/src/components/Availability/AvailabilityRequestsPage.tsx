import React, { useState } from 'react';
import {
  CalendarCheck,
  Check,
  X,
  Clock,
  User,
  Building,
  MessageSquare,
  AlertTriangle
} from 'lucide-react';
import { calculateHoursBetweenTimes } from '../../utils/timeCalculations';
import {
  AvailabilityRequest,
  usePendingAvailability,
  useApproveAvailability,
  useDeclineAvailability
} from './queries';
import { Skeleton } from '../ui/skeleton';

// grouped by day, because the question a manager actually asks is "who can work
// tuesday", not "what did sardor send me".
interface DayGroup {
  date: string;
  requests: AvailabilityRequest[];
}

function groupByDate(requests: AvailabilityRequest[]): DayGroup[] {
  const byDate: Record<string, AvailabilityRequest[]> = {};

  for (const req of requests) {
    if (!byDate[req.date]) byDate[req.date] = [];
    byDate[req.date].push(req);
  }

  // dates are YYYY-MM-DD, so a plain sort puts them in order
  return Object.keys(byDate)
    .sort()
    .map((date) => ({ date, requests: byDate[date] }));
}

function formatDay(date: string) {
  // date is YYYY-MM-DD. adding the time stops the browser reading it as UTC and
  // showing the day before for anyone west of London.
  return new Date(`${date}T12:00:00`).toLocaleDateString(undefined, {
    weekday: 'long',
    month: 'short',
    day: 'numeric'
  });
}

function RequestSkeleton() {
  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-5">
      <div className="flex items-start justify-between gap-3">
        <Skeleton className="h-5 w-36" />
        <Skeleton className="h-5 w-14 rounded-full" />
      </div>
      <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-2">
        <Skeleton className="h-4 w-44" />
        <Skeleton className="h-4 w-32" />
      </div>
      <div className="mt-4 flex justify-end gap-2 border-t border-gray-100 dark:border-gray-700 pt-4">
        <Skeleton className="h-9 w-24 rounded-lg" />
        <Skeleton className="h-9 w-44 rounded-lg" />
      </div>
    </div>
  );
}

function AvailabilityRequestsPage() {
  const { data: requests = [], isPending } = usePendingAvailability();
  const approveRequest = useApproveAvailability();
  const declineRequest = useDeclineAvailability();

  const [error, setError] = useState<string | null>(null);

  // which card has its reason box open
  const [decliningId, setDecliningId] = useState<string | null>(null);
  const [note, setNote] = useState('');

  const approve = async (id: string) => {
    setError(null);
    try {
      await approveRequest.mutateAsync(id);
    } catch (err: any) {
      // usually a 409: someone scheduled them over this slot. rollback restores the card.
      setError(err.message || 'Could not approve that one.');
    }
  };

  const decline = async (id: string) => {
    const reason = note;

    setDecliningId(null);
    setNote('');
    setError(null);

    try {
      await declineRequest.mutateAsync({ id, note: reason });
    } catch (err: any) {
      setError(err.message || 'Could not decline that one.');
    }
  };

  const startDecline = (id: string) => {
    setDecliningId(id);
    setNote('');
  };

  const groups = groupByDate(requests);

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors duration-300 pt-20">
      <div className="max-w-3xl mx-auto p-4 sm:p-6 space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
            <CalendarCheck className="w-7 h-7 text-blue-600" />
            Availability
            {requests.length > 0 && (
              <span className="text-sm font-medium px-2 py-0.5 rounded-full bg-amber-100 text-amber-700 dark:bg-amber-900 dark:text-amber-200">
                {requests.length} waiting
              </span>
            )}
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            Days your team has told you they can work. Approving one puts them on
            the schedule and texts them the details.
          </p>
        </div>

        {error && (
          <div className="flex items-start gap-2 rounded-lg border border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-900/30 p-3 text-sm text-red-700 dark:text-red-300">
            <AlertTriangle className="w-4 h-4 mt-0.5 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {isPending ? (
          <div className="space-y-3">
            <Skeleton className="h-6 w-48" />
            <RequestSkeleton />
            <RequestSkeleton />
          </div>
        ) : groups.length === 0 ? (
          <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-8 text-center text-gray-500 dark:text-gray-400">
            Nothing waiting. Nobody has sent in new availability.
          </div>
        ) : (
          groups.map((group) => (
            <div key={group.date} className="space-y-3">
              <div className="flex items-baseline gap-2">
                <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                  {formatDay(group.date)}
                </h2>
                <span className="text-sm text-gray-500 dark:text-gray-400">
                  {group.requests.length} available
                </span>
              </div>

              {group.requests.map((req) => {
                const hours = calculateHoursBetweenTimes(req.startTime, req.endTime);
                const isDeclining = decliningId === req._id;

                return (
                  <div
                    key={req._id}
                    className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-5"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-2 text-base font-semibold text-gray-900 dark:text-white">
                        <User className="w-5 h-5 text-gray-400" />
                        {req.employeeName}
                      </div>
                      <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-300 uppercase">
                        {req.source}
                      </span>
                    </div>

                    <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm text-gray-600 dark:text-gray-300">
                      <div className="flex items-center gap-2">
                        <Clock className="w-4 h-4 text-gray-400" />
                        {req.startTime} - {req.endTime} ({hours.toFixed(1)} h)
                      </div>
                      {req.company && (
                        <div className="flex items-center gap-2">
                          <Building className="w-4 h-4 text-gray-400" />
                          {req.company}
                        </div>
                      )}
                      {req.rawMessage && (
                        <div className="flex items-start gap-2 sm:col-span-2 text-gray-500 dark:text-gray-400 italic">
                          <MessageSquare className="w-4 h-4 mt-0.5 shrink-0" />
                          <span>"{req.rawMessage}"</span>
                        </div>
                      )}
                    </div>

                    {isDeclining ? (
                      <div className="mt-4 space-y-3">
                        <textarea
                          value={note}
                          onChange={(e) => setNote(e.target.value)}
                          placeholder="Reason (optional). This gets texted to them."
                          rows={2}
                          className="w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900 text-gray-900 dark:text-white text-sm p-3 focus:outline-none focus:border-blue-500"
                        />
                        <div className="flex justify-end gap-2">
                          <button
                            onClick={() => setDecliningId(null)}
                            className="px-4 py-2 text-sm font-medium text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg"
                          >
                            Cancel
                          </button>
                          <button
                            onClick={() => decline(req._id)}
                            className="flex items-center gap-1.5 px-4 py-2 text-sm font-semibold text-white bg-red-600 hover:bg-red-700 rounded-lg"
                          >
                            <X className="w-4 h-4" />
                            Confirm decline
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="mt-4 flex justify-end gap-2 border-t border-gray-100 dark:border-gray-700 pt-4">
                        <button
                          onClick={() => startDecline(req._id)}
                          className="flex items-center gap-1.5 px-4 py-2 text-sm font-semibold text-red-600 dark:text-red-400 border border-red-200 dark:border-red-800 hover:bg-red-50 dark:hover:bg-red-900 rounded-lg"
                        >
                          <X className="w-4 h-4" />
                          Decline
                        </button>
                        <button
                          onClick={() => approve(req._id)}
                          className="flex items-center gap-1.5 px-4 py-2 text-sm font-semibold text-white bg-green-600 hover:bg-green-700 rounded-lg"
                        >
                          <Check className="w-4 h-4" />
                          Approve &amp; schedule
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export default AvailabilityRequestsPage;
