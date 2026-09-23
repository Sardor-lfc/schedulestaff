import { useContext, useMemo } from 'react';
import dayjs from 'dayjs';
import { TrendingUp, Info } from 'lucide-react';
import GlobalContext from '../Shifts/context/GlobalContext';
import { calculateHoursBetweenTimes } from '../../utils/timeCalculations';
import { useForecastCoverage } from './queries';
import { Skeleton } from '../ui/skeleton';

function ForecastSkeleton() {
  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl p-4 sm:p-6 shadow-sm border border-gray-200 dark:border-gray-700">
      <div className="flex items-center space-x-3 mb-6">
        <Skeleton className="w-10 h-10 rounded-xl" />
        <div className="space-y-2">
          <Skeleton className="h-6 w-40" />
          <Skeleton className="h-4 w-28" />
        </div>
      </div>
      <div className="space-y-2">
        {[0, 1, 2, 3, 4, 5, 6].map((i) => (
          <Skeleton key={i} className="h-6 w-full rounded-md" />
        ))}
      </div>
    </div>
  );
}

function Unavailable({ message }: { message: string }) {
  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl p-4 sm:p-6 shadow-sm border border-gray-200 dark:border-gray-700">
      <div className="flex items-center space-x-3 mb-3">
        <div className="p-2 bg-blue-50 dark:bg-blue-900/20 rounded-xl">
          <TrendingUp className="w-5 h-5 text-blue-600 dark:text-blue-400" />
        </div>
        <h2 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white">Demand Forecast</h2>
      </div>
      <div className="flex items-start gap-2 text-sm text-gray-600 dark:text-gray-400">
        <Info className="w-4 h-4 mt-0.5 shrink-0" />
        <p>{message}</p>
      </div>
    </div>
  );
}

const ForecastCoverageWidget = () => {
  const { data, isPending, error } = useForecastCoverage();
  const { savedEvents } = useContext(GlobalContext);

  const scheduledByDate = useMemo(() => {
    const totals = new Map<string, number>();

    for (const event of savedEvents) {
      const hours = calculateHoursBetweenTimes(event.time, event.timeEnd);
      totals.set(event.date, (totals.get(event.date) || 0) + hours);
    }

    return totals;
  }, [savedEvents]);

  if (isPending) return <ForecastSkeleton />;
  if (error) return <Unavailable message={error.message} />;
  if (!data) return null;

  const rows = data.days.map((day) => ({
    date: day.date,
    holiday: day.holiday,
    needed: day.staffHours,
    scheduled: Math.round((scheduledByDate.get(day.date) || 0) * 10) / 10
  }));

  const widest = Math.max(1, ...rows.map((row) => Math.max(row.needed, row.scheduled)));
  const totalNeeded = Math.round(rows.reduce((sum, row) => sum + row.needed, 0) * 10) / 10;
  const totalScheduled = Math.round(rows.reduce((sum, row) => sum + row.scheduled, 0) * 10) / 10;
  const gap = Math.round((totalNeeded - totalScheduled) * 10) / 10;

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl p-4 sm:p-6 shadow-sm border border-gray-200 dark:border-gray-700">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-6">
        <div className="flex items-center space-x-3">
          <div className="p-2 bg-blue-50 dark:bg-blue-900/20 rounded-xl">
            <TrendingUp className="w-5 h-5 text-blue-600 dark:text-blue-400" />
          </div>
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white">Demand Forecast</h2>
            <p className="text-gray-600 dark:text-gray-400 text-sm">
              {dayjs(data.range.start).format('MMM D')} to {dayjs(data.range.end).format('MMM D')}, from {data.source}
            </p>
          </div>
        </div>

        <div className="text-right self-start sm:self-auto">
          <div className="text-2xl font-bold text-gray-900 dark:text-white">{totalNeeded}h</div>
          <div className="text-sm text-gray-600 dark:text-gray-400">forecast, {totalScheduled}h booked</div>
        </div>
      </div>

      {gap > 0 ? (
        <p className="mb-4 text-sm font-semibold text-amber-700 dark:text-amber-400">
          You are {gap}h short of what the forecast expects.
        </p>
      ) : (
        <p className="mb-4 text-sm font-semibold text-green-700 dark:text-green-400">
          The week is covered against the forecast.
        </p>
      )}

      <div className="space-y-3">
        {rows.map((row) => (
          <div key={row.date}>
            <div className="flex items-center justify-between text-sm mb-1">
              <span className="text-gray-600 dark:text-gray-400">
                {dayjs(row.date).format('ddd D MMM')}
                {row.holiday && (
                  <span className="ml-2 text-xs text-blue-600 dark:text-blue-400">{row.holiday}</span>
                )}
              </span>
              <span className="text-gray-900 dark:text-white font-semibold">
                {row.scheduled}h of {row.needed}h
              </span>
            </div>

            <div className="space-y-1">
              <div className="h-3 bg-gray-100 dark:bg-gray-700 rounded-md overflow-hidden">
                <div
                  className="h-full bg-blue-200 dark:bg-blue-900 rounded-md"
                  style={{ width: `${(row.needed / widest) * 100}%` }}
                />
              </div>
              <div className="h-3 bg-gray-100 dark:bg-gray-700 rounded-md overflow-hidden">
                <div
                  className={`h-full rounded-md ${
                    row.scheduled >= row.needed ? 'bg-green-500' : 'bg-blue-500 dark:bg-blue-600'
                  }`}
                  style={{ width: `${(row.scheduled / widest) * 100}%` }}
                />
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="flex items-center gap-4 mt-4 text-xs text-gray-500 dark:text-gray-400">
        <span className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-sm bg-blue-200 dark:bg-blue-900" />
          Forecast
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-sm bg-blue-500 dark:bg-blue-600" />
          Scheduled
        </span>
      </div>

      {data.warnings.length > 0 && (
        <ul className="mt-4 space-y-1">
          {data.warnings.map((warning) => (
            <li key={warning} className="text-xs text-gray-500 dark:text-gray-400">
              {warning}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default ForecastCoverageWidget;
