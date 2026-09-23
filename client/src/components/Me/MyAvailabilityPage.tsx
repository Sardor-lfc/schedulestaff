import { useEffect, useState } from 'react';
import { CalendarClock, Check, Loader2 } from 'lucide-react';
import { AvailabilityDay, useMyAvailability, useSaveMyAvailability } from './queries';
import { Skeleton } from '../ui/skeleton';

const DAYS = [
  { value: 1, label: 'Monday' },
  { value: 2, label: 'Tuesday' },
  { value: 3, label: 'Wednesday' },
  { value: 4, label: 'Thursday' },
  { value: 5, label: 'Friday' },
  { value: 6, label: 'Saturday' },
  { value: 0, label: 'Sunday' }
];

function blankWeek(): AvailabilityDay[] {
  return DAYS.map((day) => ({
    dayOfWeek: day.value,
    startTime: '09:00',
    endTime: '17:00',
    isAvailable: false
  }));
}

function mergeSaved(saved: AvailabilityDay[]) {
  return blankWeek().map((day) => saved.find((row) => row.dayOfWeek === day.dayOfWeek) || day);
}

function MyAvailabilityPage() {
  const { data: saved, isPending } = useMyAvailability();
  const saveAvailability = useSaveMyAvailability();

  const [week, setWeek] = useState<AvailabilityDay[]>(blankWeek);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (saved) setWeek(mergeSaved(saved));
  }, [saved]);

  const change = (dayOfWeek: number, patch: Partial<AvailabilityDay>) => {
    setMessage('');
    setWeek((prev) => prev.map((day) => (day.dayOfWeek === dayOfWeek ? { ...day, ...patch } : day)));
  };

  const save = async () => {
    setError('');
    setMessage('');

    const offending = week.find(
      (day) => day.isAvailable && day.endTime <= day.startTime
    );
    if (offending) {
      const label = DAYS.find((day) => day.value === offending.dayOfWeek)?.label;
      setError(`On ${label}, the time you finish has to be after the time you start.`);
      return;
    }

    try {
      await saveAvailability.mutateAsync(week.filter((day) => day.isAvailable));
      setMessage('Saved. Your manager will see this when they build the schedule.');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not save your availability');
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 pt-24 pb-12">
      <div className="flex items-center gap-3 mb-2">
        <CalendarClock className="w-7 h-7 text-blue-600" />
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">When I Can Work</h1>
      </div>
      <p className="mb-6 text-sm text-gray-500 dark:text-gray-400">
        Tick the days you can work and give the hours. This is what your manager sees when they
        fill the rota, so keeping it up to date means fewer shifts you cannot make.
      </p>

      {isPending ? (
        <div className="space-y-3">
          {DAYS.map((day) => (
            <Skeleton key={day.value} className="h-16 w-full rounded-xl" />
          ))}
        </div>
      ) : (
        <>
          <div className="space-y-3">
            {week.map((day) => {
              const label = DAYS.find((row) => row.value === day.dayOfWeek)?.label;

              return (
                <div
                  key={day.dayOfWeek}
                  className="flex flex-wrap items-center gap-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 px-4 py-3"
                >
                  <label className="flex items-center gap-3 w-36">
                    <input
                      type="checkbox"
                      checked={day.isAvailable}
                      onChange={(e) => change(day.dayOfWeek, { isAvailable: e.target.checked })}
                      className="rounded border-gray-300 dark:border-gray-600"
                    />
                    <span className="text-sm font-medium text-gray-900 dark:text-white">{label}</span>
                  </label>

                  {day.isAvailable ? (
                    <div className="flex items-center gap-2">
                      <input
                        type="time"
                        value={day.startTime}
                        onChange={(e) => change(day.dayOfWeek, { startTime: e.target.value })}
                        className="px-3 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                      />
                      <span className="text-sm text-gray-500 dark:text-gray-400">to</span>
                      <input
                        type="time"
                        value={day.endTime}
                        onChange={(e) => change(day.dayOfWeek, { endTime: e.target.value })}
                        className="px-3 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                      />
                    </div>
                  ) : (
                    <span className="text-sm text-gray-500 dark:text-gray-400">Cannot work</span>
                  )}
                </div>
              );
            })}
          </div>

          <button
            onClick={save}
            disabled={saveAvailability.isPending}
            className="mt-6 inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white font-semibold"
          >
            {saveAvailability.isPending ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Check className="w-4 h-4" />
            )}
            Save my week
          </button>

          {message && <p className="mt-3 text-sm text-green-700 dark:text-green-400">{message}</p>}
          {error && <p className="mt-3 text-sm text-red-600 dark:text-red-400">{error}</p>}
        </>
      )}
    </div>
  );
}

export default MyAvailabilityPage;
