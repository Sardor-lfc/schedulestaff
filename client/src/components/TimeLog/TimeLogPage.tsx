import React, { useState } from 'react';
import { Clock, RefreshCw, LogOut, Trash2, Plus, MapPin, Coffee, Play } from 'lucide-react';
import { getCurrentCoords } from '../../utils/geolocation';
import { todayString } from '../../utils/localDate';
import { useEmployees } from '../../hooks/useEmployeesQuery';
import { TimeLog } from './types';
import WeeklySummaryTable from './WeeklySummary';
import ShiftClock from './ShiftClock';
import PunchDetails from './PunchDetails';
import {
  useTimeLogs,
  useWeeklySummary,
  useClockOut,
  useToggleBreak,
  useDeleteTimeLog,
  useAddManualEntry
} from './queries';
import { Skeleton, SkeletonTableRows } from '../ui/skeleton';

function toMinutes(time: string): number {
  const [h, m] = time.split(':').map(Number);
  return h * 60 + m;
}

// breaks they logged. the timesheet can deduct more than this when a shift was long
// enough to owe a break, so this is the floor, not the final payroll number.
function unpaidBreakMinutes(log: TimeLog): number {
  let total = 0;

  for (const b of log.breaks || []) {
    if (b.paid || !b.end) continue;
    const minutes = toMinutes(b.end) - toMinutes(b.start);
    if (minutes > 0) total += minutes;
  }

  return total;
}

function isOnBreak(log: TimeLog): boolean {
  return (log.breaks || []).some((b) => !b.end);
}

// worked hours for one entry, for display. open entries read as "in progress".
function hoursLabel(log: TimeLog): string {
  if (!log.clockOut) return 'in progress';
  const mins = toMinutes(log.clockOut) - toMinutes(log.clockIn) - unpaidBreakMinutes(log);
  if (mins <= 0) return '—';
  return `${(mins / 60).toFixed(1)}h`;
}

function TimeLogPage() {
  const { data: employees = [] } = useEmployees();
  const logsQuery = useTimeLogs();
  const summaryQuery = useWeeklySummary();

  const clockOutMutation = useClockOut();
  const toggleBreakMutation = useToggleBreak();
  const deleteLog = useDeleteTimeLog();
  const addManualEntry = useAddManualEntry();

  const [selected, setSelected] = useState('');
  const [clockingOut, setClockingOut] = useState('');
  const [error, setError] = useState('');
  const [openDetails, setOpenDetails] = useState(''); // id of the entry showing its location

  // manual entry form
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    date: todayString(),
    clockIn: '',
    clockOut: '',
    breakMinutes: ''
  });

  const logs = logsQuery.data || [];
  const selectedEmployee = employees.find((e) => e.name === selected);

  const refreshAll = () => {
    logsQuery.refetch();
    summaryQuery.refetch();
  };

  // entries that started from a shift carry a job site, so they need coords to
  // close out. manual ones have nothing to check against and just close.
  const clockOut = async (log: TimeLog) => {
    setClockingOut(log._id);
    setError('');
    try {
      const coords = log.jobSite ? await getCurrentCoords() : undefined;
      await clockOutMutation.mutateAsync({ logId: log._id, coords });
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not clock out');
    } finally {
      setClockingOut('');
    }
  };

  const toggleBreak = async (log: TimeLog) => {
    setError('');
    try {
      await toggleBreakMutation.mutateAsync({ logId: log._id, onBreak: isOnBreak(log) });
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not update the break');
    }
  };

  const removeLog = async (id: string) => {
    setError('');
    try {
      await deleteLog.mutateAsync(id);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not delete');
    }
  };

  const addManual = async () => {
    if (!selected) {
      setError('Pick an employee first');
      return;
    }
    if (!form.clockIn || !form.clockOut) {
      setError('Enter both a start and end time');
      return;
    }
    setError('');
    try {
      await addManualEntry.mutateAsync({
        employeeName: selected,
        employeeEmail: selectedEmployee?.email || '',
        date: form.date,
        clockIn: form.clockIn,
        clockOut: form.clockOut,
        breakMinutes: Number(form.breakMinutes) || 0
      });
      setForm({ date: todayString(), clockIn: '', clockOut: '', breakMinutes: '' });
      setShowForm(false);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not save entry');
    }
  };

  const openEntries = logs.filter((l) => !l.clockOut);
  const doneEntries = logs.filter((l) => l.clockOut);

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors duration-300 pt-20">
      <div className="max-w-7xl mx-auto p-4 sm:p-6 space-y-6">
        {/* header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
              <Clock className="w-7 h-7 text-blue-600" />
              Time Clock
            </h1>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
              Log the hours people actually work and see the weekly totals
            </p>
          </div>
          <button
            onClick={refreshAll}
            className="p-2 self-start text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"
          >
            <RefreshCw className={`w-5 h-5 ${logsQuery.isFetching ? 'animate-spin' : ''}`} />
          </button>
        </div>

        {/* clock in panel */}
        <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-5 space-y-3">
          <div className="flex flex-col sm:flex-row gap-3">
            <select
              value={selected}
              onChange={(e) => setSelected(e.target.value)}
              className="flex-1 px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm"
            >
              <option value="">Select an employee...</option>
              {employees.map((e) => (
                <option key={e._id} value={e.name}>{e.name}</option>
              ))}
            </select>
            <button
              onClick={() => setShowForm((v) => !v)}
              className="flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
            >
              <Plus className="w-4 h-4" /> Log past hours
            </button>
          </div>

          {showForm && (
            <div className="grid grid-cols-1 sm:grid-cols-5 gap-3 pt-1">
              <input
                type="date"
                value={form.date}
                onChange={(e) => setForm({ ...form, date: e.target.value })}
                className="px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm"
              />
              <input
                type="time"
                value={form.clockIn}
                onChange={(e) => setForm({ ...form, clockIn: e.target.value })}
                className="px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm"
              />
              <input
                type="time"
                value={form.clockOut}
                onChange={(e) => setForm({ ...form, clockOut: e.target.value })}
                className="px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm"
              />
              <input
                type="number"
                min={0}
                value={form.breakMinutes}
                onChange={(e) => setForm({ ...form, breakMinutes: e.target.value })}
                placeholder="Break (min)"
                className="px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm"
              />
              <button
                onClick={addManual}
                disabled={addManualEntry.isPending}
                className="px-4 py-2 rounded-lg text-sm font-medium bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-50 transition-colors"
              >
                Save entry
              </button>
            </div>
          )}

          {error && <p className="text-sm text-red-600 dark:text-red-400">{error}</p>}
        </div>

        {/* today's shifts for the person picked above, this is where they start */}
        <ShiftClock employee={selected} />

        {/* currently on the clock */}
        {openEntries.length > 0 && (
          <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-5">
            <h3 className="font-semibold text-gray-900 dark:text-white mb-3">On the clock now</h3>
            <div className="space-y-2">
              {openEntries.map((log) => {
                const onBreak = isOnBreak(log);
                return (
                  <div
                    key={log._id}
                    className={`flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 py-2 px-3 rounded-lg ${
                      onBreak ? 'bg-amber-50 dark:bg-amber-900/20' : 'bg-green-50 dark:bg-green-900/20'
                    }`}
                  >
                    <div className="min-w-0">
                      <span className="font-medium text-gray-900 dark:text-white">{log.employeeName}</span>
                      <span className="text-sm text-gray-500 dark:text-gray-400 ml-2">since {log.clockIn}</span>
                      {onBreak && (
                        <span className="ml-2 text-xs px-1.5 py-0.5 rounded bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-400">
                          on break
                        </span>
                      )}
                      {log.jobSite && (
                        <p className="text-xs text-gray-500 dark:text-gray-400 flex items-center gap-1 mt-0.5">
                          <MapPin className="w-3 h-3" />
                          {log.jobSite.companyName} · clock out on site, within {log.jobSite.radiusMeters}m
                        </p>
                      )}
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        onClick={() => toggleBreak(log)}
                        className="flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:bg-white dark:hover:bg-gray-700 transition-colors"
                      >
                        {onBreak ? <Play className="w-4 h-4" /> : <Coffee className="w-4 h-4" />}
                        {onBreak ? 'Back from break' : 'Start break'}
                      </button>
                      <button
                        onClick={() => clockOut(log)}
                        disabled={clockingOut === log._id || onBreak}
                        title={onBreak ? 'End the break first' : ''}
                        className="flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium bg-gray-900 text-white hover:bg-gray-700 disabled:opacity-50 transition-colors"
                      >
                        <LogOut className="w-4 h-4" />
                        {clockingOut === log._id ? 'Checking location...' : 'Clock out'}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* weekly summary */}
        {summaryQuery.isPending ? (
          <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 border-b border-gray-200 dark:border-gray-700">
              <Skeleton className="h-5 w-64" />
              <Skeleton className="h-4 w-20" />
            </div>
            <div className="divide-y divide-gray-100 dark:divide-gray-700">
              {[0, 1, 2].map((i) => (
                <div key={i} className="px-5 py-3 space-y-2">
                  <div className="flex items-center justify-between">
                    <Skeleton className="h-4 w-32" />
                    <Skeleton className="h-4 w-16" />
                  </div>
                  <Skeleton className="h-2 w-full rounded-full" />
                </div>
              ))}
            </div>
          </div>
        ) : (
          <WeeklySummaryTable summary={summaryQuery.data || null} />
        )}

        {/* recent entries */}
        <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden">
          <div className="px-5 py-4 border-b border-gray-200 dark:border-gray-700">
            <h3 className="font-semibold text-gray-900 dark:text-white">Recent entries</h3>
          </div>
          {!logsQuery.isPending && doneEntries.length === 0 ? (
            <div className="p-8 text-center text-gray-500 dark:text-gray-400">No entries yet</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-gray-500 dark:text-gray-400 border-b border-gray-100 dark:border-gray-700">
                    <th className="px-5 py-2 font-medium">Employee</th>
                    <th className="px-5 py-2 font-medium">Date</th>
                    <th className="px-5 py-2 font-medium">In</th>
                    <th className="px-5 py-2 font-medium">Out</th>
                    <th className="px-5 py-2 font-medium">Break</th>
                    <th className="px-5 py-2 font-medium">Hours</th>
                    <th className="px-5 py-2 font-medium">Site</th>
                    <th className="px-5 py-2"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                  {logsQuery.isPending ? (
                    <SkeletonTableRows rows={5} columns={8} />
                  ) : (
                    doneEntries.map((log) => (
                      <React.Fragment key={log._id}>
                        <tr className="text-gray-900 dark:text-gray-200">
                          <td className="px-5 py-2.5 font-medium">{log.employeeName}</td>
                          <td className="px-5 py-2.5">{log.date}</td>
                          <td className="px-5 py-2.5">{log.clockIn}</td>
                          <td className="px-5 py-2.5">{log.clockOut}</td>
                          <td className="px-5 py-2.5 text-gray-500 dark:text-gray-400">
                            {unpaidBreakMinutes(log) > 0 ? `${unpaidBreakMinutes(log)}m` : '—'}
                          </td>
                          <td className="px-5 py-2.5">{hoursLabel(log)}</td>
                          <td className="px-5 py-2.5">
                            <button
                              onClick={() => setOpenDetails(openDetails === log._id ? '' : log._id)}
                              className="flex items-center gap-1 text-blue-600 dark:text-blue-400 hover:underline"
                            >
                              <MapPin className="w-3.5 h-3.5" />
                              {log.jobSite?.companyName || 'manual'}
                            </button>
                          </td>
                          <td className="px-5 py-2.5 text-right">
                            <button
                              onClick={() => removeLog(log._id)}
                              className="p-1.5 text-red-500 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </td>
                        </tr>
                        {openDetails === log._id && (
                          <tr className="bg-gray-50 dark:bg-gray-900/40">
                            <td colSpan={8} className="px-5 py-3">
                              <PunchDetails log={log} />
                            </td>
                          </tr>
                        )}
                      </React.Fragment>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default TimeLogPage;
