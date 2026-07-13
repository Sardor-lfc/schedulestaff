import React, { useState } from 'react';
import { ChevronDown, ChevronRight, Pencil, Lock, Check, X, Coffee } from 'lucide-react';
import { apiPost } from '../../utils/api';
import { EmployeeSheet as Sheet, TimesheetEntry } from './types';
import { money, breakLabel, statusBadge } from './timesheetUtils';
import EditEntryModal from './EditEntryModal';

interface Props {
  sheet: Sheet;
  period: { from: string; to: string };
  onChanged: () => void;
}

// one person's week: pay summary on top, their punches underneath
function EmployeeSheetCard({ sheet, period, onChanged }: Props) {
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<TimesheetEntry | null>(null);
  const [busy, setBusy] = useState('');
  const [error, setError] = useState('');

  // approve, reject and lock take the same body, so one helper covers all three
  const act = async (action: 'approve' | 'reject' | 'lock') => {
    setBusy(action);
    setError('');
    try {
      await apiPost(`/timesheets/${action}`, { ...period, employeeName: sheet.name });
      onChanged();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Something went wrong');
    } finally {
      setBusy('');
    }
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden">
      <div className="flex flex-col lg:flex-row lg:items-center gap-4 px-5 py-4">
        <button
          onClick={() => setOpen(!open)}
          className="flex items-center gap-2 min-w-[180px] text-left"
        >
          {open
            ? <ChevronDown className="w-4 h-4 text-gray-400" />
            : <ChevronRight className="w-4 h-4 text-gray-400" />}
          <span className="font-semibold text-gray-900 dark:text-white">{sheet.name}</span>
          {sheet.locked && <Lock className="w-3.5 h-3.5 text-gray-400" />}
        </button>

        <div className="flex-1 grid grid-cols-2 sm:grid-cols-4 gap-3 text-sm">
          <div>
            <p className="text-gray-500 dark:text-gray-400 text-xs">Regular</p>
            <p className="font-medium text-gray-900 dark:text-white">{sheet.regularHours}h</p>
          </div>
          <div>
            <p className="text-gray-500 dark:text-gray-400 text-xs">Overtime</p>
            <p className={`font-medium ${sheet.overtimeHours + sheet.doubleHours > 0 ? 'text-orange-600 dark:text-orange-400' : 'text-gray-900 dark:text-white'}`}>
              {sheet.overtimeHours}h{sheet.doubleHours > 0 ? ` + ${sheet.doubleHours}h 2x` : ''}
            </p>
          </div>
          <div>
            <p className="text-gray-500 dark:text-gray-400 text-xs">Unpaid break</p>
            <p className="font-medium text-gray-900 dark:text-white">{sheet.breakHours}h</p>
          </div>
          <div>
            <p className="text-gray-500 dark:text-gray-400 text-xs">Gross</p>
            <p className="font-medium text-gray-900 dark:text-white">
              {sheet.hasRate ? money(sheet.gross) : <span className="text-yellow-600 dark:text-yellow-500">no rate set</span>}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {sheet.openEntries > 0 && (
            <span className="text-xs px-2 py-1 rounded bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400">
              {sheet.openEntries} on the clock
            </span>
          )}
          {sheet.locked ? (
            <span className="text-xs px-2 py-1 rounded bg-gray-100 dark:bg-gray-700 text-gray-500 dark:text-gray-400">
              Locked
            </span>
          ) : (
            <>
              <button
                onClick={() => act('approve')}
                disabled={!!busy || sheet.pending === 0}
                title={sheet.pending === 0 ? 'Nothing waiting on you' : 'Approve this week'}
                className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-sm font-medium bg-green-600 text-white hover:bg-green-700 disabled:opacity-40"
              >
                <Check className="w-4 h-4" />
                Approve{sheet.pending > 0 ? ` (${sheet.pending})` : ''}
              </button>
              <button
                onClick={() => act('reject')}
                disabled={!!busy || sheet.pending === 0}
                className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-sm font-medium border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 disabled:opacity-40"
              >
                <X className="w-4 h-4" />
              </button>
              {sheet.approved && (
                <button
                  onClick={() => act('lock')}
                  disabled={!!busy}
                  title="Payroll has been run, freeze these hours"
                  className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-sm font-medium bg-gray-900 text-white hover:bg-gray-700 disabled:opacity-40"
                >
                  <Lock className="w-4 h-4" /> Lock
                </button>
              )}
            </>
          )}
        </div>
      </div>

      {error && <p className="px-5 pb-3 text-sm text-red-600 dark:text-red-400">{error}</p>}

      {open && (
        <div className="border-t border-gray-100 dark:border-gray-700 overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-gray-500 dark:text-gray-400 bg-gray-50 dark:bg-gray-900/40">
                <th className="px-5 py-2 font-medium">Date</th>
                <th className="px-5 py-2 font-medium">In</th>
                <th className="px-5 py-2 font-medium">Out</th>
                <th className="px-5 py-2 font-medium">Break</th>
                <th className="px-5 py-2 font-medium">Paid hours</th>
                <th className="px-5 py-2 font-medium">Status</th>
                <th className="px-5 py-2"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
              {sheet.entries.map((entry) => (
                <tr key={entry._id} className="text-gray-900 dark:text-gray-200">
                  <td className="px-5 py-2.5">{entry.date}</td>
                  <td className="px-5 py-2.5">{entry.clockIn}</td>
                  <td className="px-5 py-2.5">
                    {entry.clockOut || <span className="text-green-600 dark:text-green-400">still in</span>}
                  </td>
                  <td className="px-5 py-2.5">
                    <span className="flex items-center gap-1">
                      {entry.breakMinutes > 0 && <Coffee className="w-3.5 h-3.5 text-gray-400" />}
                      {breakLabel(entry.breakMinutes)}
                    </span>
                  </td>
                  <td className="px-5 py-2.5 font-medium">{entry.open ? '—' : `${entry.hours}h`}</td>
                  <td className="px-5 py-2.5">
                    <span className={`text-xs px-2 py-0.5 rounded ${statusBadge[entry.approvalStatus]}`}>
                      {entry.approvalStatus}
                    </span>
                    {entry.edits.length > 0 && (
                      <span className="ml-1.5 text-xs text-gray-400" title={`${entry.edits.length} correction(s)`}>
                        edited
                      </span>
                    )}
                  </td>
                  <td className="px-5 py-2.5 text-right">
                    <button
                      onClick={() => setEditing(entry)}
                      disabled={entry.locked}
                      title={entry.locked ? 'Locked, payroll already ran on this' : 'Fix this entry'}
                      className="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg disabled:opacity-30 disabled:hover:bg-transparent"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {editing && (
        <EditEntryModal
          entry={editing}
          employeeName={sheet.name}
          onClose={() => setEditing(null)}
          onSaved={onChanged}
        />
      )}
    </div>
  );
}

export default EmployeeSheetCard;
