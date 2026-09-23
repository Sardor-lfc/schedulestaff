import { useEffect, useState } from 'react';
import dayjs from 'dayjs';
import { UserMinus, Loader2, Check, ArrowRight, BellRing, TriangleAlert } from 'lucide-react';
import { CalendarEvent } from '../context/GlobalContext';
import { useApplyReplan, useReplanPlan, useStartReplan, useStopReplan } from './queries';
import { ReplanChange } from './types';

interface ReplanPanelProps {
  shift: CalendarEvent;
  onApplied: () => void;
}

function changeKey(change: ReplanChange) {
  return `${change.shiftId}-${change.from}-${change.to}`;
}

function usable(change: ReplanChange) {
  return Boolean(change.shiftId && change.to);
}

function whenLabel(change: ReplanChange) {
  if (!change.date) return '';
  return `${dayjs(change.date).format('ddd D MMM')} ${change.time}-${change.timeEnd}`;
}

function ReplanPanel({ shift, onApplied }: ReplanPanelProps) {
  const startReplan = useStartReplan();
  const applyReplan = useApplyReplan();
  const stopReplan = useStopReplan();

  const [running, setRunning] = useState(false);
  const [dropped, setDropped] = useState<Record<string, boolean>>({});
  const [applied, setApplied] = useState<number | null>(null);
  const [error, setError] = useState('');

  const { data: plan } = useReplanPlan(running);

  useEffect(() => {
    return () => {
      if (running) stopReplan.mutate();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running]);

  const start = async () => {
    setError('');
    setApplied(null);

    try {
      await startReplan.mutateAsync({ date: shift.date, shiftIds: [String(shift._id)] });
      setRunning(true);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not start a replan');
    }
  };

  const apply = async () => {
    const keep = (plan?.changes || []).filter((change) => usable(change) && !dropped[changeKey(change)]);
    if (keep.length === 0) return;

    setError('');
    try {
      const result = await applyReplan.mutateAsync(keep);
      setApplied(result.applied);
      setRunning(false);
      if (result.failures.length > 0) setError(result.failures.join('. '));
      onApplied();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not apply the plan');
    }
  };

  if (applied !== null) {
    return (
      <div className="rounded-xl bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 p-4">
        <p className="flex items-center gap-2 text-sm font-semibold text-green-800 dark:text-green-300">
          <Check className="w-4 h-4" />
          {applied} {applied === 1 ? 'shift' : 'shifts'} moved.
        </p>
        <p className="mt-1 text-xs text-green-700 dark:text-green-400">
          Publish the week to tell everyone whose shift changed.
        </p>
        {error && <p className="mt-2 text-xs text-red-700 dark:text-red-400">{error}</p>}
      </div>
    );
  }

  if (!running) {
    return (
      <div className="rounded-xl bg-gray-50 dark:bg-gray-700/50 border border-gray-200 dark:border-gray-600 p-4">
        <p className="text-sm font-semibold text-gray-900 dark:text-white">
          {shift.title} cannot work this one?
        </p>
        <p className="mt-1 text-xs text-gray-600 dark:text-gray-400">
          The optimizer looks at the whole week and works out who can cover, moving as few other
          people as it can.
        </p>
        <button
          type="button"
          onClick={start}
          disabled={startReplan.isPending}
          className="mt-3 inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white text-sm font-medium"
        >
          {startReplan.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <UserMinus className="w-4 h-4" />}
          Find cover
        </button>
        {error && <p className="mt-2 text-xs text-red-700 dark:text-red-400">{error}</p>}
      </div>
    );
  }

  const changes = (plan?.changes || []).filter(usable);
  const solving = !plan || plan.status === 'SOLVING' || plan.status === 'SOLVING_ACTIVE';
  const keeping = changes.filter((change) => !dropped[changeKey(change)]);

  return (
    <div className="rounded-xl bg-gray-50 dark:bg-gray-700/50 border border-gray-200 dark:border-gray-600 p-4">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm font-semibold text-gray-900 dark:text-white">Cover for {shift.title}</p>
        <span className="flex items-center gap-1.5 text-xs text-gray-600 dark:text-gray-400">
          {solving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
          {solving ? 'Still looking' : 'Best plan found'}
        </span>
      </div>

      {changes.length === 0 ? (
        <p className="mt-3 text-xs text-gray-600 dark:text-gray-400">
          {solving
            ? 'Working through the week, this takes a few seconds.'
            : 'Nobody in the week can take it without breaking availability, leave or a booking. Put it out as an open shift instead.'}
        </p>
      ) : (
        <>
          <p className="mt-3 text-xs text-gray-600 dark:text-gray-400">
            Untick anything you would rather leave alone.
          </p>

          <ul className="mt-2 space-y-2">
            {changes.map((change) => {
              const key = changeKey(change);
              return (
                <li
                  key={key}
                  className="flex items-start gap-3 rounded-lg bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-600 px-3 py-2"
                >
                  <input
                    type="checkbox"
                    checked={!dropped[key]}
                    onChange={(e) => setDropped((prev) => ({ ...prev, [key]: !e.target.checked }))}
                    className="mt-1 rounded border-gray-300 dark:border-gray-600"
                  />
                  <div className="min-w-0">
                    <p className="flex flex-wrap items-center gap-1.5 text-sm text-gray-900 dark:text-white">
                      <span className="text-gray-500 dark:text-gray-400 line-through">
                        {change.from || 'Open'}
                      </span>
                      <ArrowRight className="w-3.5 h-3.5 text-gray-400" />
                      <span className="font-semibold">{change.to}</span>
                    </p>
                    <p className="text-xs text-gray-600 dark:text-gray-400">{whenLabel(change)}</p>
                    {change.wasNotified && (
                      <p className="mt-1 flex items-center gap-1.5 text-xs text-amber-700 dark:text-amber-400">
                        <BellRing className="w-3.5 h-3.5" />
                        {change.from} has already had a reminder for this one
                      </p>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>

          <button
            type="button"
            onClick={apply}
            disabled={applyReplan.isPending || keeping.length === 0}
            className="mt-3 inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 disabled:opacity-60 disabled:cursor-not-allowed text-white text-sm font-medium"
          >
            {applyReplan.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
            Apply {keeping.length} {keeping.length === 1 ? 'change' : 'changes'}
          </button>
        </>
      )}

      {plan?.unfilled && plan.unfilled.length > 0 && (
        <p className="mt-3 flex items-start gap-1.5 text-xs text-amber-700 dark:text-amber-400">
          <TriangleAlert className="w-3.5 h-3.5 mt-0.5 shrink-0" />
          {plan.unfilled.length} {plan.unfilled.length === 1 ? 'shift' : 'shifts'} in the week would
          still have nobody on it.
        </p>
      )}

      {error && <p className="mt-2 text-xs text-red-700 dark:text-red-400">{error}</p>}
    </div>
  );
}

export default ReplanPanel;
