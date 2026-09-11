import React, { useContext, useMemo, useState } from 'react';
import { Send, CheckCircle2, PencilLine, Users, Loader2 } from 'lucide-react';
import dayjs from 'dayjs';
import GlobalContext, { CalendarEvent } from '../context/GlobalContext';

interface PublishBarProps {
  from: string;
  to: string;
  rangeLabel: string;
}

function countWaiting(events: CalendarEvent[], from: string, to: string) {
  const inRange = events.filter((event) => event.date >= from && event.date <= to);
  const waiting = inRange.filter((event) => event.publishState && event.publishState !== 'published');

  return {
    drafts: waiting.filter((event) => event.publishState === 'draft').length,
    edited: waiting.filter((event) => event.publishState === 'edited').length,
    people: new Set(waiting.filter((event) => !event.isOpen).map((event) => event.title)).size,
    lastPublished: inRange.map((event) => event.publishedAt).filter(Boolean).sort().pop()
  };
}

function PublishBar({ from, to, rangeLabel }: PublishBarProps) {
  const { savedEvents, publishSchedule } = useContext(GlobalContext);

  const [publishing, setPublishing] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const counts = useMemo(() => countWaiting(savedEvents, from, to), [savedEvents, from, to]);
  const waiting = counts.drafts + counts.edited;

  const publish = async () => {
    setPublishing(true);
    setError('');
    setMessage('');

    try {
      const result = await publishSchedule(from, to);
      setMessage(result.message);

      if (result.unreachable.length > 0) {
        setError(`${result.unreachable.join(', ')} has no app login yet, so they will only get their shift reminder.`);
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not publish the schedule');
    } finally {
      setPublishing(false);
    }
  };

  if (waiting === 0) {
    return (
      <div className="flex flex-wrap items-center gap-2 px-4 py-2.5 rounded-xl bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800">
        <CheckCircle2 className="w-4 h-4 text-green-600 dark:text-green-400 shrink-0" />
        <span className="text-sm text-green-800 dark:text-green-300">
          {rangeLabel} is published. Everyone can see it.
        </span>
        {counts.lastPublished && (
          <span className="text-xs text-green-700/70 dark:text-green-400/70">
            Last sent {dayjs(counts.lastPublished).format('D MMM, HH:mm')}
          </span>
        )}
      </div>
    );
  }

  return (
    <div className="rounded-xl bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 px-4 py-3">
      <div className="flex flex-col lg:flex-row lg:items-center gap-3">
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold text-amber-900 dark:text-amber-200">
            {rangeLabel} is not published yet
          </p>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-1 text-xs text-amber-800 dark:text-amber-300">
            {counts.drafts > 0 && (
              <span className="flex items-center gap-1.5">
                <PencilLine className="w-3.5 h-3.5" />
                {counts.drafts} new {counts.drafts === 1 ? 'shift' : 'shifts'}
              </span>
            )}
            {counts.edited > 0 && (
              <span className="flex items-center gap-1.5">
                <PencilLine className="w-3.5 h-3.5" />
                {counts.edited} changed since last published
              </span>
            )}
            {counts.people > 0 && (
              <span className="flex items-center gap-1.5">
                <Users className="w-3.5 h-3.5" />
                {counts.people} {counts.people === 1 ? 'person' : 'people'} to notify
              </span>
            )}
          </div>
        </div>

        <button
          onClick={publish}
          disabled={publishing}
          className="flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-amber-600 hover:bg-amber-700 disabled:opacity-60 disabled:cursor-not-allowed text-white text-sm font-medium shrink-0"
        >
          {publishing ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
          {publishing ? 'Publishing' : `Publish ${rangeLabel}`}
        </button>
      </div>

      {message && <p className="mt-2 text-xs text-amber-900 dark:text-amber-200">{message}</p>}
      {error && <p className="mt-2 text-xs text-red-700 dark:text-red-400">{error}</p>}
    </div>
  );
}

export default PublishBar;
