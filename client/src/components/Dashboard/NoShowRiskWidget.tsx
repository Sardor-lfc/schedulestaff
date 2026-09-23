import { useState } from 'react';
import dayjs from 'dayjs';
import { ShieldAlert, Info, CheckCircle2, Sparkles } from 'lucide-react';
import { RiskyShift, useUpcomingRisk } from './queries';
import { Skeleton } from '../ui/skeleton';

const WINDOWS = [7, 14];

const bandStyles: Record<string, string> = {
  high: 'bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800 text-red-800 dark:text-red-300',
  medium: 'bg-amber-50 dark:bg-amber-900/20 border-amber-200 dark:border-amber-800 text-amber-800 dark:text-amber-300',
  low: 'bg-gray-50 dark:bg-gray-700/50 border-gray-200 dark:border-gray-600 text-gray-700 dark:text-gray-300'
};

function RiskSkeleton() {
  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl p-4 sm:p-6 shadow-sm border border-gray-200 dark:border-gray-700">
      <div className="flex items-center space-x-3 mb-6">
        <Skeleton className="w-10 h-10 rounded-xl" />
        <div className="space-y-2">
          <Skeleton className="h-6 w-36" />
          <Skeleton className="h-4 w-24" />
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

function Header({ children }: { children?: React.ReactNode }) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-6">
      <div className="flex items-center space-x-3">
        <div className="p-2 bg-blue-50 dark:bg-blue-900/20 rounded-xl">
          <ShieldAlert className="w-5 h-5 text-blue-600 dark:text-blue-400" />
        </div>
        <h2 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white">No-show Risk</h2>
      </div>
      {children}
    </div>
  );
}

function RiskRow({ shift }: { shift: RiskyShift }) {
  const style = bandStyles[shift.band] || bandStyles.low;

  return (
    <div className={`flex items-start gap-3 px-4 py-3 rounded-xl border ${style}`}>
      <span className="text-sm font-bold tabular-nums w-10 shrink-0">
        {Math.round(shift.risk * 100)}%
      </span>
      <div className="min-w-0">
        <p className="text-sm font-semibold">
          {shift.employee}, {dayjs(shift.date).format('ddd D MMM')}
          {shift.time && ` ${shift.time}-${shift.timeEnd}`}
        </p>
        {shift.reasons.length > 0 && (
          <p className="mt-0.5 flex items-start gap-1.5 text-xs">
            <Sparkles className="w-3.5 h-3.5 mt-0.5 shrink-0" />
            {shift.reasons.join(', ')}
          </p>
        )}
        {shift.confirmation === 'pending' && (
          <p className="mt-0.5 text-xs">Has not confirmed their reminder yet.</p>
        )}
      </div>
    </div>
  );
}

const NoShowRiskWidget = () => {
  const [days, setDays] = useState(WINDOWS[0]);
  const { data, isPending, error } = useUpcomingRisk(days);

  if (isPending) return <RiskSkeleton />;

  if (error) {
    return (
      <div className="bg-white dark:bg-gray-800 rounded-xl p-4 sm:p-6 shadow-sm border border-gray-200 dark:border-gray-700">
        <Header />
        <div className="flex items-start gap-2 text-sm text-gray-600 dark:text-gray-400">
          <Info className="w-4 h-4 mt-0.5 shrink-0" />
          <p>{error.message}</p>
        </div>
      </div>
    );
  }

  if (!data) return null;

  const worrying = data.shifts.filter((shift) => shift.band !== 'low');

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl p-4 sm:p-6 shadow-sm border border-gray-200 dark:border-gray-700">
      <Header>
        <div className="flex items-center gap-1 p-1 bg-gray-50 dark:bg-gray-700 rounded-lg self-start sm:self-auto">
          {WINDOWS.map((option) => (
            <button
              key={option}
              onClick={() => setDays(option)}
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
      </Header>

      {worrying.length === 0 ? (
        <div className="flex items-center gap-3 px-4 py-6 rounded-xl bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800">
          <CheckCircle2 className="w-5 h-5 text-green-600 dark:text-green-400 shrink-0" />
          <p className="text-sm text-green-800 dark:text-green-300">
            Nothing in the next {days} days looks shaky.
          </p>
        </div>
      ) : (
        <>
          <p className="mb-3 text-sm text-gray-600 dark:text-gray-400">
            {worrying.length} {worrying.length === 1 ? 'shift is' : 'shifts are'} worth a phone call.
            Worst first.
          </p>
          <div className="space-y-2">
            {worrying.slice(0, 6).map((shift) => (
              <RiskRow key={shift.shiftId} shift={shift} />
            ))}
          </div>
        </>
      )}

      <p className="mt-4 text-xs text-gray-500 dark:text-gray-400">
        {data.source === 'model'
          ? `Learned from your own history${data.trainedAt ? `, last trained ${dayjs(data.trainedAt).format('D MMM')}` : ''}.`
          : 'Not enough finished shifts to learn from yet, so this is a rough baseline.'}
      </p>
    </div>
  );
};

export default NoShowRiskWidget;
