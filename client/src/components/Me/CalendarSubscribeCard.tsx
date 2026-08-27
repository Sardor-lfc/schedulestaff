import { useState } from 'react';
import { CalendarPlus, Copy, Check, RefreshCw, ChevronDown } from 'lucide-react';
import { useMyCalendarUrl, useRotateCalendarUrl } from './queries';

function webcalUrl(url: string) {
  return url.replace(/^https?:/, 'webcal:');
}

function googleUrl(url: string) {
  return `https://calendar.google.com/calendar/r?cid=${encodeURIComponent(url)}`;
}

function CalendarSubscribeCard() {
  const { data, isPending } = useMyCalendarUrl();
  const rotate = useRotateCalendarUrl();
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState('');

  const url = data?.url || '';

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setError('Could not copy. Select the link and copy it by hand.');
    }
  };

  const makeNewLink = async () => {
    if (!window.confirm('This kills the old link. Any calendar using it stops updating until you re-subscribe. Carry on?')) {
      return;
    }
    setError('');
    try {
      await rotate.mutateAsync();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Something went wrong');
    }
  };

  if (isPending) return null;

  return (
    <div className="mb-6 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 shadow-sm">
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between gap-3 px-4 py-3 text-left"
      >
        <span className="flex items-center gap-2 text-sm font-medium text-gray-900 dark:text-white">
          <CalendarPlus className="w-5 h-5 text-blue-600" />
          Put these shifts in your own calendar
        </span>
        <ChevronDown className={`w-4 h-4 text-gray-400 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>

      {open && (
        <div className="px-4 pb-4 border-t border-gray-100 dark:border-gray-700 pt-4">
          <p className="text-sm text-gray-600 dark:text-gray-400">
            Subscribe once and your phone's calendar keeps itself up to date. New shifts turn up
            on their own, cancelled ones drop off, and you get a reminder an hour before each one.
          </p>

          <div className="mt-3 flex flex-col sm:flex-row gap-2">
            <a
              href={webcalUrl(url)}
              className="inline-flex items-center justify-center px-4 py-2.5 rounded-xl bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700"
            >
              Add to Apple or Outlook
            </a>
            <a
              href={googleUrl(url)}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center justify-center px-4 py-2.5 rounded-xl bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 text-sm font-semibold hover:bg-gray-50 dark:hover:bg-gray-700"
            >
              Add to Google Calendar
            </a>
          </div>

          <div className="mt-4">
            <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-1.5">
              Or paste this link yourself
            </label>
            <div className="flex gap-2">
              <input
                readOnly
                value={url}
                onFocus={(e) => e.target.select()}
                className="flex-1 min-w-0 px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-900 text-xs text-gray-600 dark:text-gray-400 font-mono"
              />
              <button
                onClick={copy}
                className="shrink-0 inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700"
              >
                {copied ? <Check className="w-4 h-4 text-green-600" /> : <Copy className="w-4 h-4" />}
                {copied ? 'Copied' : 'Copy'}
              </button>
            </div>
          </div>

          <p className="mt-3 text-xs text-gray-500 dark:text-gray-400">
            Anyone with this link can see your shifts, so keep it to yourself.
          </p>

          <button
            onClick={makeNewLink}
            disabled={rotate.isPending}
            className="mt-2 inline-flex items-center gap-1.5 text-xs text-red-600 dark:text-red-400 hover:underline disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${rotate.isPending ? 'animate-spin' : ''}`} />
            Shared it by mistake? Get a new link
          </button>

          {error && <p className="mt-2 text-xs text-red-600 dark:text-red-400">{error}</p>}
        </div>
      )}
    </div>
  );
}

export default CalendarSubscribeCard;
