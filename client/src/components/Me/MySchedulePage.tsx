import { CalendarDays, MapPin, Clock } from 'lucide-react';
import { MyShift, useMySchedule } from './queries';
import CalendarSubscribeCard from './CalendarSubscribeCard';
import { Skeleton } from '../ui/skeleton';

// "2026-07-15" -> "Tue 15 Jul"
function prettyDate(date: string) {
  const [y, m, d] = date.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  return dt.toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short' });
}

const STATUS_STYLES: Record<string, string> = {
  scheduled: 'bg-blue-50 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300',
  in_progress: 'bg-amber-50 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300',
  completed: 'bg-green-50 text-green-700 dark:bg-green-900/30 dark:text-green-300',
  cancelled: 'bg-gray-100 text-gray-500 dark:bg-gray-700 dark:text-gray-400'
};

function ShiftSkeleton() {
  return (
    <div className="rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-4 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div className="space-y-2">
          <Skeleton className="h-5 w-32" />
          <Skeleton className="h-4 w-44" />
        </div>
        <Skeleton className="h-6 w-20 rounded-full" />
      </div>
    </div>
  );
}

function MySchedulePage() {
  const { data: shifts = [], isPending, error } = useMySchedule();

  // group by date so the same day's shifts sit together
  const byDate = shifts.reduce<Record<string, MyShift[]>>((acc, s) => {
    (acc[s.date] = acc[s.date] || []).push(s);
    return acc;
  }, {});
  const dates = Object.keys(byDate).sort();

  return (
    <div className="max-w-3xl mx-auto px-4 pt-24 pb-12">
      <div className="flex items-center gap-3 mb-6">
        <CalendarDays className="w-7 h-7 text-blue-600" />
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">My Schedule</h1>
      </div>

      <CalendarSubscribeCard />

      {error && <p className="text-red-600">{error.message}</p>}

      {isPending && (
        <div className="space-y-6">
          {[0, 1].map((group) => (
            <div key={group}>
              <Skeleton className="h-4 w-28 mb-2" />
              <div className="space-y-3">
                <ShiftSkeleton />
                <ShiftSkeleton />
              </div>
            </div>
          ))}
        </div>
      )}

      {!isPending && !error && dates.length === 0 && (
        <div className="rounded-xl border border-gray-200 dark:border-gray-700 p-8 text-center text-gray-500">
          Nothing scheduled for the next 30 days.
        </div>
      )}

      <div className="space-y-6">
        {dates.map((date) => (
          <div key={date}>
            <h2 className="text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-2">
              {prettyDate(date)}
            </h2>
            <div className="space-y-3">
              {byDate[date].map((shift) => (
                <div
                  key={shift._id}
                  className="rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-4 shadow-sm"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2 text-gray-900 dark:text-white font-semibold">
                        <Clock className="w-4 h-4 text-blue-600" />
                        {shift.time} - {shift.timeEnd}
                      </div>
                      <div className="mt-1 flex items-center gap-1.5 text-sm text-gray-600 dark:text-gray-400">
                        <MapPin className="w-4 h-4" />
                        {shift.company}
                        {shift.position ? ` · ${shift.position}` : ''}
                      </div>
                      {shift.notes && (
                        <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">{shift.notes}</p>
                      )}
                    </div>
                    <span
                      className={`text-xs font-medium px-2.5 py-1 rounded-full ${STATUS_STYLES[shift.status] || STATUS_STYLES.scheduled}`}
                    >
                      {shift.status.replace('_', ' ')}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default MySchedulePage;
