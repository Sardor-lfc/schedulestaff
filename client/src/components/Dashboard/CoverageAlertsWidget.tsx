import { useState } from 'react';
import dayjs from 'dayjs';
import { Link } from 'react-router-dom';
import {
  ShieldCheck,
  TriangleAlert,
  CalendarX,
  UserX,
  Clock,
  Send,
  Hand,
  Timer
} from 'lucide-react';
import { useCoverageAlerts, AlertSeverity, AlertType } from './queries';
import { Skeleton } from '../ui/skeleton';

const WINDOWS = [7, 14, 30];

const icons: Record<AlertType, typeof CalendarX> = {
  no_coverage: CalendarX,
  open_shift: Hand,
  on_leave: UserX,
  unavailable: UserX,
  short_rest: Timer,
  overtime: Clock,
  unpublished: Send
};

const severityStyles: Record<AlertSeverity, string> = {
  high: 'bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800 text-red-800 dark:text-red-300',
  medium: 'bg-amber-50 dark:bg-amber-900/20 border-amber-200 dark:border-amber-800 text-amber-800 dark:text-amber-300',
  low: 'bg-gray-50 dark:bg-gray-700/50 border-gray-200 dark:border-gray-600 text-gray-700 dark:text-gray-300'
};

const severityLabels: Record<AlertSeverity, string> = {
  high: 'Needs fixing',
  medium: 'Worth a look',
  low: 'Minor'
};

function CoverageSkeleton() {
  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl p-4 sm:p-6 shadow-sm border border-gray-200 dark:border-gray-700">
      <div className="flex items-center space-x-3 mb-6">
        <Skeleton className="w-10 h-10 rounded-xl" />
        <div className="space-y-2">
          <Skeleton className="h-6 w-44" />
          <Skeleton className="h-4 w-32" />
        </div>
      </div>
      <div className="space-y-3">
        {[0, 1, 2].map((i) => (
          <Skeleton key={i} className="h-14 w-full rounded-xl" />
        ))}
      </div>
    </div>
  );
}

const CoverageAlertsWidget = () => {
  const [days, setDays] = useState(WINDOWS[0]);
  const [showAll, setShowAll] = useState(false);

  const { data, isPending, isError } = useCoverageAlerts(days);

  if (isPending) return <CoverageSkeleton />;
  if (isError || !data) return null;

  const visible = showAll ? data.alerts : data.alerts.slice(0, 5);
  const hidden = data.alerts.length - visible.length;

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl p-4 sm:p-6 shadow-sm border border-gray-200 dark:border-gray-700">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-6">
        <div className="flex items-center space-x-3">
          <div className="p-2 bg-blue-50 dark:bg-blue-900/20 rounded-xl">
            {data.total === 0 ? (
              <ShieldCheck className="w-5 h-5 text-blue-600 dark:text-blue-400" />
            ) : (
              <TriangleAlert className="w-5 h-5 text-blue-600 dark:text-blue-400" />
            )}
          </div>
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white">Schedule Check</h2>
            <p className="text-gray-600 dark:text-gray-400 text-sm">
              {dayjs(data.window.from).format('MMM D')} to {dayjs(data.window.to).format('MMM D')}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1 p-1 bg-gray-50 dark:bg-gray-700 rounded-lg self-start sm:self-auto">
          {WINDOWS.map((option) => (
            <button
              key={option}
              onClick={() => { setDays(option); setShowAll(false); }}
              className={`px-3 py-1.5 text-sm font-semibold rounded-md transition-colors ${
                option === days
                  ? 'bg-white dark:bg-gray-800 text-gray-900 dark:text-white shadow-sm'
                  : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
              }`}
            >
              {option}d
            </button>
          ))}
        </div>
      </div>

      {data.total === 0 ? (
        <div className="flex items-center gap-3 px-4 py-6 rounded-xl bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800">
          <ShieldCheck className="w-5 h-5 text-green-600 dark:text-green-400 shrink-0" />
          <div>
            <p className="text-sm font-semibold text-green-800 dark:text-green-300">
              Nothing to sort out.
            </p>
            <p className="text-sm text-green-700 dark:text-green-400">
              Every day is covered, everyone is published, and nobody is double booked.
            </p>
          </div>
        </div>
      ) : (
        <>
          <div className="flex flex-wrap gap-2 mb-4">
            {(Object.keys(severityLabels) as AlertSeverity[])
              .filter((severity) => data.counts[severity] > 0)
              .map((severity) => (
                <span
                  key={severity}
                  className={`px-3 py-1 rounded-full border text-xs font-semibold ${severityStyles[severity]}`}
                >
                  {data.counts[severity]} {severityLabels[severity].toLowerCase()}
                </span>
              ))}
          </div>

          <div className="space-y-2">
            {visible.map((alert, index) => {
              const Icon = icons[alert.type];
              return (
                <div
                  key={`${alert.type}-${alert.date}-${alert.employee || ''}-${index}`}
                  className={`flex items-start gap-3 px-4 py-3 rounded-xl border ${severityStyles[alert.severity]}`}
                >
                  <Icon className="w-4 h-4 mt-0.5 shrink-0" />
                  <p className="text-sm">{alert.message}</p>
                </div>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 mt-4">
            {hidden > 0 ? (
              <button
                onClick={() => setShowAll(true)}
                className="text-sm font-semibold text-blue-600 dark:text-blue-400 hover:underline"
              >
                Show {hidden} more
              </button>
            ) : (
              <span />
            )}

            <Link
              to="/shifts"
              className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold"
            >
              Open the schedule
            </Link>
          </div>
        </>
      )}
    </div>
  );
};

export default CoverageAlertsWidget;
