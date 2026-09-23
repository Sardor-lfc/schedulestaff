import { useContext, useState } from 'react';
import dayjs from 'dayjs';
import { CopyPlus, ArrowRight, Loader2, Check, X } from 'lucide-react';
import GlobalContext, { CopyWeekResult } from '../context/GlobalContext';

function weekRange(date: string) {
  const start = dayjs(date).startOf('week');
  return `${start.format('ddd D MMM')} to ${start.add(6, 'day').format('ddd D MMM')}`;
}

function CopyWeekPanel() {
  const { copyWeek } = useContext(GlobalContext);

  const [open, setOpen] = useState(false);
  const [from, setFrom] = useState(dayjs().subtract(7, 'day').format('YYYY-MM-DD'));
  const [to, setTo] = useState(dayjs().add(7, 'day').format('YYYY-MM-DD'));
  const [includeOpen, setIncludeOpen] = useState(false);

  const [preview, setPreview] = useState<CopyWeekResult | null>(null);
  const [done, setDone] = useState<CopyWeekResult | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const outcome = done || preview;

  const reset = () => {
    setPreview(null);
    setDone(null);
    setError('');
  };

  const change = (setter: (value: string) => void) => (value: string) => {
    setter(value);
    reset();
  };

  const run = async (asPreview: boolean) => {
    setBusy(true);
    setError('');

    try {
      const result = await copyWeek(from, to, { includeOpen, preview: asPreview });
      if (asPreview) {
        setPreview(result);
      } else {
        setDone(result);
        setPreview(null);
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not copy that week');
    } finally {
      setBusy(false);
    }
  };

  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        className="flex items-center gap-2 px-4 py-2 rounded-lg bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 text-sm font-medium hover:bg-gray-50 dark:hover:bg-gray-700"
      >
        <CopyPlus className="w-4 h-4" />
        Copy a week
      </button>
    );
  }

  return (
    <div className="rounded-xl bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 px-4 py-3">
      <div className="flex items-center justify-between gap-3 mb-3">
        <div className="flex items-center gap-2">
          <CopyPlus className="w-4 h-4 text-blue-600 dark:text-blue-400" />
          <p className="text-sm font-semibold text-gray-900 dark:text-white">Copy a week</p>
        </div>
        <button
          onClick={() => { setOpen(false); reset(); }}
          className="p-1 rounded-lg text-gray-500 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-gray-700"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {done ? (
        <div className="rounded-lg bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 px-4 py-3">
          <p className="flex items-center gap-2 text-sm font-semibold text-green-800 dark:text-green-300">
            <Check className="w-4 h-4" />
            {done.copied} {done.copied === 1 ? 'shift' : 'shifts'} copied into {weekRange(done.to.start)}.
          </p>
          <p className="mt-1 text-xs text-green-700 dark:text-green-400">
            They are drafts, so publish the week once you are happy with it.
          </p>
        </div>
      ) : (
        <div className="flex flex-col lg:flex-row lg:items-start gap-3">
          <div>
            <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">
              Copy this week
            </label>
            <input
              type="date"
              value={from}
              onChange={(e) => change(setFrom)(e.target.value)}
              className="px-3 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
            />
            <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">{weekRange(from)}</p>
          </div>

          <ArrowRight className="hidden lg:block w-4 h-4 mt-8 text-gray-400 shrink-0" />

          <div>
            <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">
              Onto this week
            </label>
            <input
              type="date"
              value={to}
              onChange={(e) => change(setTo)(e.target.value)}
              className="px-3 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
            />
            <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">{weekRange(to)}</p>
          </div>

          <div className="flex items-center gap-3 lg:mt-7">
            <label className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300">
              <input
                type="checkbox"
                checked={includeOpen}
                onChange={(e) => { setIncludeOpen(e.target.checked); reset(); }}
                className="rounded border-gray-300 dark:border-gray-600"
              />
              Include open shifts
            </label>

            {preview ? (
              <button
                onClick={() => run(false)}
                disabled={busy || preview.copied === 0}
                className="flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 disabled:opacity-60 disabled:cursor-not-allowed text-white text-sm font-medium shrink-0"
              >
                {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <CopyPlus className="w-4 h-4" />}
                Copy {preview.copied} {preview.copied === 1 ? 'shift' : 'shifts'}
              </button>
            ) : (
              <button
                onClick={() => run(true)}
                disabled={busy}
                className="flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 text-sm font-medium hover:bg-gray-50 dark:hover:bg-gray-700 disabled:opacity-60 shrink-0"
              >
                {busy && <Loader2 className="w-4 h-4 animate-spin" />}
                Show me what would happen
              </button>
            )}
          </div>
        </div>
      )}

      {preview && (
        <p className="mt-3 text-sm text-gray-700 dark:text-gray-300">
          {preview.copied} of {preview.source} {preview.source === 1 ? 'shift' : 'shifts'} would copy into {weekRange(preview.to.start)}. Nothing has been saved yet.
        </p>
      )}

      {outcome && outcome.skipped.length > 0 && (
        <>
          <p className="mt-3 text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wide">
            Left out
          </p>
          <ul className="mt-1 space-y-1">
            {outcome.skipped.map((row, index) => (
              <li key={`${row.date}-${row.time}-${index}`} className="text-xs text-amber-800 dark:text-amber-300">
                {dayjs(row.date).format('ddd D MMM')} {row.time}-{row.timeEnd}: {row.reason}
              </li>
            ))}
          </ul>
        </>
      )}

      {error && <p className="mt-2 text-xs text-red-700 dark:text-red-400">{error}</p>}
    </div>
  );
}

export default CopyWeekPanel;
