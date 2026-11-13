import { useState } from 'react';
import { Users, ChevronLeft, ChevronRight, MapPin } from 'lucide-react';
import { TeamShift, useMyProfile, useTeamSchedule } from './queries';
import { Skeleton } from '../ui/skeleton';

function toDateString(date: Date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function shiftDays(date: string, days: number) {
  const [y, m, d] = date.split('-').map(Number);
  const next = new Date(y, m - 1, d + days);
  return toDateString(next);
}

function prettyDate(date: string) {
  const [y, m, d] = date.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'short' });
}

function datesBetween(from: string, to: string) {
  const dates = [];
  for (let date = from; date <= to; date = shiftDays(date, 1)) dates.push(date);
  return dates;
}

function whereLabel(shift: TeamShift) {
  const parts = [shift.company];
  if (shift.locationName) parts.push(shift.locationName);
  if (shift.position) parts.push(shift.position);
  return parts.join(' · ');
}

// the whole team's week, one block per day. your own shifts are highlighted
// so you can see at a glance who you're on with.
function TeamSchedulePage() {
  const [anchor, setAnchor] = useState(() => toDateString(new Date()));
  const { data, isPending, error } = useTeamSchedule(anchor);
  const { data: me } = useMyProfile();

  const today = toDateString(new Date());
  const days = data ? datesBetween(data.from, data.to) : [];

  const byDate = (data?.shifts || []).reduce<Record<string, TeamShift[]>>((acc, s) => {
    (acc[s.date] = acc[s.date] || []).push(s);
    return acc;
  }, {});

  const isMine = (shift: TeamShift) =>
    !!me && (shift.employeeId === me.id || shift.name === me.name);

  return (
    <div className="max-w-3xl mx-auto px-4 pt-24 pb-12">
      <div className="flex items-center gap-3 mb-6">
        <Users className="w-7 h-7 text-blue-600" />
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Team Schedule</h1>
      </div>

      <div className="flex items-center justify-between mb-6 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 px-3 py-2">
        <button
          onClick={() => setAnchor(shiftDays(anchor, -7))}
          className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700"
          aria-label="Previous week"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>
        <div className="text-center">
          <div className="font-semibold text-gray-900 dark:text-white">
            {data ? `${prettyDate(data.from)} to ${prettyDate(data.to)}` : 'Loading week'}
          </div>
          {anchor !== today && (
            <button onClick={() => setAnchor(today)} className="text-xs text-blue-600 hover:underline">
              Back to this week
            </button>
          )}
        </div>
        <button
          onClick={() => setAnchor(shiftDays(anchor, 7))}
          className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700"
          aria-label="Next week"
        >
          <ChevronRight className="w-5 h-5" />
        </button>
      </div>

      {error && <p className="text-red-600">{error.message}</p>}

      {isPending && (
        <div className="space-y-4">
          {[0, 1, 2].map((i) => (
            <div key={i} className="space-y-2">
              <Skeleton className="h-4 w-40" />
              <Skeleton className="h-14 w-full rounded-xl" />
            </div>
          ))}
        </div>
      )}

      <div className="space-y-6">
        {days.map((date) => {
          const shifts = byDate[date] || [];
          return (
            <div key={date}>
              <h2 className={`text-sm font-semibold uppercase tracking-wide mb-2 ${
                date === today ? 'text-blue-600' : 'text-gray-500 dark:text-gray-400'
              }`}>
                {prettyDate(date)}{date === today ? ' · today' : ''}
              </h2>

              {shifts.length === 0 ? (
                <p className="text-sm text-gray-400 dark:text-gray-500 pl-1">Nobody on.</p>
              ) : (
                <div className="rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 divide-y divide-gray-100 dark:divide-gray-700 overflow-hidden">
                  {shifts.map((shift) => (
                    <div
                      key={shift._id}
                      className={`flex items-center justify-between gap-3 px-4 py-3 ${
                        isMine(shift) ? 'bg-blue-50 dark:bg-blue-900/20' : ''
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="font-medium text-gray-900 dark:text-white truncate">
                          {shift.isOpen ? (
                            <span className="text-amber-700 dark:text-amber-400">Open shift</span>
                          ) : (
                            shift.name
                          )}
                          {isMine(shift) && <span className="ml-2 text-xs text-blue-600">you</span>}
                        </div>
                        <div className="flex items-center gap-1 text-xs text-gray-500 dark:text-gray-400 truncate">
                          <MapPin className="w-3 h-3 shrink-0" />
                          {whereLabel(shift)}
                        </div>
                      </div>
                      <div className="text-sm font-semibold text-gray-700 dark:text-gray-200 whitespace-nowrap">
                        {shift.time} - {shift.timeEnd}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default TeamSchedulePage;
