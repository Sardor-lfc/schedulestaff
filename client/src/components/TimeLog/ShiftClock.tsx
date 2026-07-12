import React, { useState, useEffect, useCallback } from 'react';
import { MapPin, Play, AlertTriangle, Loader2 } from 'lucide-react';
import { apiGet, apiPost } from '../../utils/api';
import { getCurrentCoords } from '../../utils/geolocation';
import { MyShifts, ShiftToStart } from './types';

interface Props {
  employee: string;
  onPunch: () => void; // refresh the entries list after a successful clock in
}

// today's shifts for one person, each with the job site and a start button.
// the server does the real distance check, we just hand it the coords.
function ShiftClock({ employee, onPunch }: Props) {
  const [data, setData] = useState<MyShifts | null>(null);
  const [loading, setLoading] = useState(false);
  const [starting, setStarting] = useState('');
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    if (!employee) {
      setData(null);
      return;
    }
    setLoading(true);
    try {
      const result = (await apiGet(
        `/time-logs/my-shifts?employee=${encodeURIComponent(employee)}`
      )) as MyShifts;
      setData(result);
    } catch (e) {
      console.error('Failed to load shifts:', e);
    } finally {
      setLoading(false);
    }
  }, [employee]);

  useEffect(() => {
    load();
  }, [load]);

  const start = async (row: ShiftToStart) => {
    setError('');
    setStarting(row.shift._id);
    try {
      const coords = await getCurrentCoords();
      await apiPost('/time-logs/clock-in', { shiftId: row.shift._id, coords });
      await load();
      onPunch();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not clock in');
    } finally {
      setStarting('');
    }
  };

  if (!employee) return null;

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-5 space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold text-gray-900 dark:text-white">
          {employee}'s shifts today
        </h3>
        {loading && <Loader2 className="w-4 h-4 animate-spin text-gray-400" />}
      </div>

      {data?.shifts.length === 0 && (
        <p className="text-sm text-gray-500 dark:text-gray-400">
          Nothing scheduled today.
        </p>
      )}

      {data?.shifts.map((row) => {
        const site = row.jobSite;
        const alreadyOn = Boolean(data.openLog);

        return (
          <div
            key={row.shift._id}
            className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 p-3 rounded-lg border border-gray-200 dark:border-gray-700"
          >
            <div className="min-w-0">
              <p className="font-medium text-gray-900 dark:text-white">
                {row.shift.time} – {row.shift.timeEnd}
                <span className="text-gray-500 dark:text-gray-400 font-normal ml-2">
                  {row.shift.company}
                </span>
              </p>

              {site ? (
                <p className="text-sm text-gray-500 dark:text-gray-400 flex items-center gap-1.5 mt-1">
                  <MapPin className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">
                    {site.address || `${site.lat.toFixed(5)}, ${site.lng.toFixed(5)}`}
                  </span>
                  <span className="shrink-0">· must be within {site.radiusMeters}m</span>
                </p>
              ) : (
                <p className="text-sm text-amber-600 dark:text-amber-400 flex items-center gap-1.5 mt-1">
                  <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                  No job site pinned for {row.shift.company}, a manager has to add one first
                </p>
              )}
            </div>

            <button
              onClick={() => start(row)}
              disabled={!site || alreadyOn || starting === row.shift._id}
              title={alreadyOn ? 'Already clocked in' : undefined}
              className="flex items-center justify-center gap-1.5 px-4 py-2 shrink-0 rounded-lg text-sm font-medium bg-green-600 text-white hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {starting === row.shift._id ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" /> Checking location...
                </>
              ) : (
                <>
                  <Play className="w-4 h-4" /> Start shift
                </>
              )}
            </button>
          </div>
        );
      })}

      {error && <p className="text-sm text-red-600 dark:text-red-400">{error}</p>}
    </div>
  );
}

export default ShiftClock;
