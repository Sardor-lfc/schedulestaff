import { useState } from 'react';
import { Clock, MapPin, Coffee, LogOut } from 'lucide-react';
import { getCurrentCoords } from '../../utils/geolocation';
import { useMyToday, usePunch } from './queries';
import { Skeleton } from '../ui/skeleton';

function ShiftSkeleton() {
  return (
    <div className="rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-4 shadow-sm">
      <div className="flex items-center justify-between gap-3">
        <div className="space-y-2">
          <Skeleton className="h-5 w-32" />
          <Skeleton className="h-4 w-40" />
        </div>
        <Skeleton className="h-11 w-28 rounded-xl" />
      </div>
    </div>
  );
}

function MyClockPage() {
  const { data, isPending, error: loadError } = useMyToday();
  const punchMutation = usePunch();
  const [error, setError] = useState('');

  const rows = data?.shifts || [];
  const openLog = data?.openLog || null;
  const busy = punchMutation.isPending;

  // every punch needs a location, so each action grabs coords first, then posts.
  const punch = async (path: string, extra: Record<string, unknown> = {}) => {
    setError('');
    try {
      const coords = await getCurrentCoords();
      await punchMutation.mutateAsync({ path, body: { ...extra, coords } });
    } catch (e: any) {
      setError(e.message);
    }
  };

  const clockIn = (shiftId: string) => punch('clock-in', { shiftId });

  const clockOut = () => openLog && punch(`${openLog._id}/clock-out`);

  // breaks don't need a location, just start or end the one on the open entry
  const onBreak = openLog?.breaks?.some((b) => !b.end);
  const toggleBreak = async (kind: 'start' | 'end') => {
    if (!openLog) return;
    setError('');
    try {
      await punchMutation.mutateAsync({
        path: `${openLog._id}/break-${kind}`,
        body: kind === 'start' ? { paid: false } : {}
      });
    } catch (e: any) {
      setError(e.message);
    }
  };

  const message = error || loadError?.message;

  return (
    <div className="max-w-2xl mx-auto px-4 pt-24 pb-12">
      <div className="flex items-center gap-3 mb-6">
        <Clock className="w-7 h-7 text-blue-600" />
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Time Clock</h1>
      </div>

      {message && (
        <div className="mb-4 rounded-lg bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 px-4 py-3 text-sm text-red-700 dark:text-red-300">
          {message}
        </div>
      )}

      {isPending && (
        <div className="space-y-3">
          <ShiftSkeleton />
          <ShiftSkeleton />
        </div>
      )}

      {/* already on the clock */}
      {!isPending && openLog && (
        <div className="rounded-2xl border-2 border-green-300 dark:border-green-700 bg-green-50 dark:bg-green-900/20 p-6 text-center">
          <p className="text-green-800 dark:text-green-300 font-semibold text-lg">
            You're clocked in since {openLog.clockIn}
          </p>
          {onBreak && (
            <p className="mt-1 text-amber-700 dark:text-amber-400 text-sm">On a break right now</p>
          )}
          <div className="mt-5 flex flex-col sm:flex-row gap-3 justify-center">
            {onBreak ? (
              <button
                onClick={() => toggleBreak('end')}
                disabled={busy}
                className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-amber-500 text-white font-semibold hover:bg-amber-600 disabled:opacity-50"
              >
                <Coffee className="w-5 h-5" /> End break
              </button>
            ) : (
              <button
                onClick={() => toggleBreak('start')}
                disabled={busy}
                className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 text-gray-800 dark:text-gray-200 font-semibold hover:bg-gray-50 dark:hover:bg-gray-700 disabled:opacity-50"
              >
                <Coffee className="w-5 h-5" /> Start break
              </button>
            )}
            <button
              onClick={clockOut}
              disabled={busy || onBreak}
              className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-red-600 text-white font-semibold hover:bg-red-700 disabled:opacity-50"
            >
              <LogOut className="w-5 h-5" /> Clock out
            </button>
          </div>
          {busy && <p className="mt-3 text-sm text-gray-500">Checking your location...</p>}
        </div>
      )}

      {/* today's shifts, ready to start */}
      {!isPending && !openLog && (
        <>
          {rows.length === 0 && (
            <div className="rounded-xl border border-gray-200 dark:border-gray-700 p-8 text-center text-gray-500">
              No shifts for you today ({data?.date}).
            </div>
          )}
          <div className="space-y-3">
            {rows.map(({ shift, jobSite }) => (
              <div
                key={shift._id}
                className="rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-4 shadow-sm"
              >
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <div className="font-semibold text-gray-900 dark:text-white">
                      {shift.time} - {shift.timeEnd}
                    </div>
                    <div className="mt-1 flex items-center gap-1.5 text-sm text-gray-600 dark:text-gray-400">
                      <MapPin className="w-4 h-4" />
                      {shift.company}
                      {jobSite?.locationName ? ` · ${jobSite.locationName}` : ''}
                      {shift.position ? ` · ${shift.position}` : ''}
                    </div>
                    {jobSite?.address && (
                      <div className="text-xs text-gray-500 dark:text-gray-500 pl-5">{jobSite.address}</div>
                    )}
                  </div>
                  <button
                    onClick={() => clockIn(shift._id)}
                    disabled={busy || !jobSite}
                    title={!jobSite ? 'No job site pinned for this company yet' : ''}
                    className="px-5 py-2.5 rounded-xl bg-blue-600 text-white font-semibold hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Clock in
                  </button>
                </div>
                {!jobSite && (
                  <p className="mt-2 text-xs text-amber-600 dark:text-amber-400">
                    Your manager hasn't pinned a location for {shift.company} yet.
                  </p>
                )}
              </div>
            ))}
          </div>
          {busy && <p className="mt-3 text-sm text-gray-500">Checking your location...</p>}
        </>
      )}
    </div>
  );
}

export default MyClockPage;
