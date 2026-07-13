import React, { useState, useEffect, useCallback } from 'react';
import { FileSpreadsheet, RefreshCw, ChevronLeft, ChevronRight, Download, Settings2, Check, Lock } from 'lucide-react';
import { apiGet, apiPost } from '../../utils/api';
import { Timesheet } from './types';
import { money, weekOf, shiftWeek } from './timesheetUtils';
import EmployeeSheetCard from './EmployeeSheet';
import PayRulesPanel from './PayRulesPanel';

// apiGet expects JSON and this comes back as a file, so fetch the blob and click a link at it
async function downloadCsv(from: string, to: string, detail: 'summary' | 'entries') {
  const serverUrl = process.env.REACT_APP_SERVER_URL || '';
  const query = `from=${from}&to=${to}&detail=${detail}`;

  const response = await fetch(`${serverUrl}/timesheets/export.csv?${query}`, {
    credentials: 'include'
  });
  if (!response.ok) throw new Error('Export failed');

  const blob = await response.blob();
  const url = URL.createObjectURL(blob);

  const link = document.createElement('a');
  link.href = url;
  link.download = `timesheet-${from}-to-${to}.csv`;
  link.click();

  URL.revokeObjectURL(url);
}

function TimesheetsPage() {
  const [sheet, setSheet] = useState<Timesheet | null>(null);
  const [period, setPeriod] = useState(() => weekOf(new Date()));
  const [loading, setLoading] = useState(true);
  const [showRules, setShowRules] = useState(false);
  const [busy, setBusy] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const fetchSheet = useCallback(async () => {
    setLoading(true);
    try {
      const data = await apiGet(`/timesheets?from=${period.from}&to=${period.to}`) as Timesheet;
      setSheet(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not load the timesheet');
    } finally {
      setLoading(false);
    }
  }, [period]);

  useEffect(() => {
    fetchSheet();
  }, [fetchSheet]);

  // no employeeName, so this hits everyone in the period
  const actOnPeriod = async (path: 'approve' | 'lock') => {
    setBusy(path);
    setError('');
    setMessage('');
    try {
      const result = await apiPost(`/timesheets/${path}`, period) as { message: string };
      setMessage(result.message);
      await fetchSheet();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Something went wrong');
    } finally {
      setBusy('');
    }
  };

  const exportCsv = async (detail: 'summary' | 'entries') => {
    setBusy('export');
    setError('');
    try {
      await downloadCsv(period.from, period.to, detail);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not export');
    } finally {
      setBusy('');
    }
  };

  const totals = sheet?.totals;

  // you can only lock a week once everyone in it has been signed off
  const employees = sheet?.employees || [];
  const readyToLock = employees.length > 0 && employees.every(e => e.approved || e.locked);

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors duration-300 pt-20">
      <div className="max-w-7xl mx-auto p-4 sm:p-6 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
              <FileSpreadsheet className="w-7 h-7 text-blue-600" />
              Timesheets
            </h1>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
              Check the hours, fix what's wrong, approve the week, send it to payroll
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowRules(!showRules)}
              className="p-2 text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg"
              title="Pay rules"
            >
              <Settings2 className="w-5 h-5" />
            </button>
            <button
              onClick={fetchSheet}
              className="p-2 text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg"
            >
              <RefreshCw className={`w-5 h-5 ${loading ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>

        {/* which week, and what it comes to */}
        <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-5">
          <div className="flex flex-col lg:flex-row lg:items-center gap-4">
            <div className="flex items-center gap-2">
              <button
                onClick={() => setPeriod(shiftWeek(period.from, -1))}
                className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-500 dark:text-gray-400"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <span className="text-sm font-medium text-gray-900 dark:text-white min-w-[190px] text-center">
                {period.from} to {period.to}
              </span>
              <button
                onClick={() => setPeriod(shiftWeek(period.from, 1))}
                className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-500 dark:text-gray-400"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
              <button
                onClick={() => setPeriod(weekOf(new Date()))}
                className="text-sm text-blue-600 dark:text-blue-400 hover:underline ml-1"
              >
                This week
              </button>
            </div>

            {totals && (
              <div className="flex-1 grid grid-cols-2 sm:grid-cols-4 gap-3 text-sm">
                <div>
                  <p className="text-xs text-gray-500 dark:text-gray-400">Hours</p>
                  <p className="font-semibold text-gray-900 dark:text-white">{totals.hours}h</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 dark:text-gray-400">Overtime</p>
                  <p className="font-semibold text-gray-900 dark:text-white">{totals.overtimeHours}h</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 dark:text-gray-400">Gross</p>
                  <p className="font-semibold text-gray-900 dark:text-white">{money(totals.gross)}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 dark:text-gray-400">Waiting on you</p>
                  <p className={`font-semibold ${totals.pending > 0 ? 'text-yellow-600 dark:text-yellow-500' : 'text-gray-900 dark:text-white'}`}>
                    {totals.pending} entries
                  </p>
                </div>
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2 mt-4 pt-4 border-t border-gray-100 dark:border-gray-700">
            <button
              onClick={() => actOnPeriod('approve')}
              disabled={!!busy || !totals || totals.pending === 0}
              className="flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium bg-green-600 text-white hover:bg-green-700 disabled:opacity-40"
            >
              <Check className="w-4 h-4" /> Approve everyone
            </button>
            <button
              onClick={() => exportCsv('summary')}
              disabled={!!busy}
              title="One row per person, approved hours only. This is the file payroll wants."
              className="flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-40"
            >
              <Download className="w-4 h-4" /> Export for payroll
            </button>
            <button
              onClick={() => exportCsv('entries')}
              disabled={!!busy}
              title="Every punch, for checking the summary against"
              className="flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 disabled:opacity-40"
            >
              <Download className="w-4 h-4" /> Export every punch
            </button>
            <button
              onClick={() => actOnPeriod('lock')}
              disabled={!!busy || !readyToLock}
              title={readyToLock ? 'Freeze these hours, payroll has run' : 'Approve the whole week first'}
              className="flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium bg-gray-900 text-white hover:bg-gray-700 disabled:opacity-40"
            >
              <Lock className="w-4 h-4" /> Lock the period
            </button>
          </div>

          {totals && totals.unratedCount > 0 && (
            <p className="text-sm text-yellow-700 dark:text-yellow-500 mt-3">
              {totals.unratedCount} {totals.unratedCount === 1 ? 'person has' : 'people have'} no hourly rate set, so their pay
              shows as zero. Add it on the employee record.
            </p>
          )}
          {message && <p className="text-sm text-green-600 dark:text-green-400 mt-3">{message}</p>}
          {error && <p className="text-sm text-red-600 dark:text-red-400 mt-3">{error}</p>}
        </div>

        {showRules && sheet && <PayRulesPanel rules={sheet.rules} onSaved={fetchSheet} />}

        {/* one card per person */}
        {loading ? (
          <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-8 text-center text-gray-500 dark:text-gray-400">
            Loading...
          </div>
        ) : !sheet || sheet.employees.length === 0 ? (
          <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-8 text-center text-gray-500 dark:text-gray-400">
            Nobody clocked any hours this week
          </div>
        ) : (
          <div className="space-y-3">
            {sheet.employees.map((employee) => (
              <EmployeeSheetCard
                key={employee.name}
                sheet={employee}
                period={sheet.period}
                onChanged={fetchSheet}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default TimesheetsPage;
