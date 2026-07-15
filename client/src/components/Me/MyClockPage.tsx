import { useCallback, useEffect, useState } from 'react';
import { Clock, MapPin, Coffee, LogOut } from 'lucide-react';
import { apiGet, apiPost } from '../../utils/api';
import { getCurrentCoords, Coords } from '../../utils/geolocation';

interface Shift {
  _id: string;
  time: string;
  timeEnd: string;
  company: string;
  position?: string;
}
interface JobSite {
  companyName: string;
  radiusMeters: number;
}
interface Row {
  shift: Shift;
  jobSite: JobSite | null;
}
interface Break {
  start: string;
  end: string | null;
  paid: boolean;
}
interface OpenLog {
  _id: string;
  clockIn: string;
  breaks: Break[];
  jobSite: JobSite | null;
}

function MyClockPage() {
  const [rows, setRows] = useState<Row[]>([]);
  const [openLog, setOpenLog] = useState<OpenLog | null>(null);
  const [date, setDate] = useState('');
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setError('');
    try {
      const data = await apiGet('/me/today');
      setRows(data.shifts || []);
      setOpenLog(data.openLog || null);
      setDate(data.date);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  // every punch needs a location, so each action grabs coords first, then posts.
  const punch = async (fn: (coords: Coords) => Promise<void>) => {
    setBusy(true);
    setError('');
    try {
      const coords = await getCurrentCoords();
      await fn(coords);
      await load();
    } catch (e: any) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  };

  const clockIn = (shiftId: string) =>
    punch((coords) => apiPost('/me/clock-in', { shiftId, coords }));

  const clockOut = () =>
    openLog && punch((coords) => apiPost(`/me/${openLog._id}/clock-out`, { coords }));

  // breaks don't need a location, just start or end the one on the open entry
  const onBreak = openLog?.breaks?.some((b) => !b.end);
  const toggleBreak = async (kind: 'start' | 'end') => {
    if (!openLog) return;
    setBusy(true);
    setError('');
    try {
      await apiPost(`/me/${openLog._id}/break-${kind}`, kind === 'start' ? { paid: false } : {});
      await load();
    } catch (e: any) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto px-4 pt-24 pb-12">
      <div className="flex items-center gap-3 mb-6">
        <Clock className="w-7 h-7 text-blue-600" />
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Time Clock</h1>
      </div>

      {error && (
        <div className="mb-4 rounded-lg bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 px-4 py-3 text-sm text-red-700 dark:text-red-300">
          {error}
        </div>
      )}

      {loading && <p className="text-gray-500">Loading...</p>}

      {/* already on the clock */}
      {!loading && openLog && (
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
      {!loading && !openLog && (
        <>
          {rows.length === 0 && (
            <div className="rounded-xl border border-gray-200 dark:border-gray-700 p-8 text-center text-gray-500">
              No shifts for you today ({date}).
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
                      {shift.position ? ` · ${shift.position}` : ''}
                    </div>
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
                    Your manager hasn't pinned a job site for {shift.company} yet.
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
