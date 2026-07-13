import React, { useState } from 'react';
import { X, History } from 'lucide-react';
import { apiPut } from '../../utils/api';
import { TimesheetEntry } from './types';

interface Props {
  entry: TimesheetEntry;
  employeeName: string;
  onClose: () => void;
  onSaved: () => void;
}

// the reason is optional, but we ask. six weeks later nobody remembers why a clock
// out moved by 40 minutes.
function EditEntryModal({ entry, employeeName, onClose, onSaved }: Props) {
  const [clockIn, setClockIn] = useState(entry.clockIn);
  const [clockOut, setClockOut] = useState(entry.clockOut || '');
  const [notes, setNotes] = useState(entry.notes || '');
  const [reason, setReason] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const save = async () => {
    if (clockOut && clockOut <= clockIn) {
      setError('The clock out has to be after the clock in');
      return;
    }
    setSaving(true);
    setError('');
    try {
      await apiPut(`/time-logs/${entry._id}`, { clockIn, clockOut: clockOut || null, notes, reason });
      onSaved();
      onClose();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not save the change');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-md bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 shadow-xl">
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-200 dark:border-gray-700">
          <div>
            <h3 className="font-semibold text-gray-900 dark:text-white">Fix this entry</h3>
            <p className="text-sm text-gray-500 dark:text-gray-400">{employeeName} · {entry.date}</p>
          </div>
          <button onClick={onClose} className="p-1 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <label className="block">
              <span className="text-sm text-gray-600 dark:text-gray-400">Clock in</span>
              <input
                type="time"
                value={clockIn}
                onChange={(e) => setClockIn(e.target.value)}
                className="mt-1 w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm"
              />
            </label>
            <label className="block">
              <span className="text-sm text-gray-600 dark:text-gray-400">Clock out</span>
              <input
                type="time"
                value={clockOut}
                onChange={(e) => setClockOut(e.target.value)}
                className="mt-1 w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm"
              />
            </label>
          </div>

          <label className="block">
            <span className="text-sm text-gray-600 dark:text-gray-400">Why the change</span>
            <input
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Forgot to clock out, left at 5"
              className="mt-1 w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm"
            />
          </label>

          <label className="block">
            <span className="text-sm text-gray-600 dark:text-gray-400">Notes on the entry</span>
            <input
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="mt-1 w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm"
            />
          </label>

          {entry.approvalStatus === 'approved' && (
            <p className="text-xs text-yellow-700 dark:text-yellow-500">
              This entry is approved. Saving a change sends it back to pending so it gets a second look.
            </p>
          )}

          {entry.edits.length > 0 && (
            <div className="pt-1">
              <p className="text-xs font-medium text-gray-500 dark:text-gray-400 flex items-center gap-1 mb-1.5">
                <History className="w-3.5 h-3.5" /> Already changed
              </p>
              <ul className="space-y-1">
                {entry.edits.map((edit, i) => (
                  <li key={i} className="text-xs text-gray-500 dark:text-gray-400">
                    {edit.editedByName} changed {edit.field} from {edit.from || '—'} to {edit.to || '—'}
                    {edit.reason ? ` (${edit.reason})` : ''}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {error && <p className="text-sm text-red-600 dark:text-red-400">{error}</p>}
        </div>

        <div className="flex justify-end gap-2 px-5 py-4 border-t border-gray-200 dark:border-gray-700">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-lg text-sm font-medium border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700"
          >
            Cancel
          </button>
          <button
            onClick={save}
            disabled={saving}
            className="px-4 py-2 rounded-lg text-sm font-medium bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-50"
          >
            {saving ? 'Saving...' : 'Save'}
          </button>
        </div>
      </div>
    </div>
  );
}

export default EditEntryModal;
