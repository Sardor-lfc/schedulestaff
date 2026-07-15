import { useCallback, useEffect, useState } from 'react';
import { FileSpreadsheet, ChevronLeft, ChevronRight } from 'lucide-react';
import { apiGet } from '../../utils/api';

interface Entry {
  id: string;
  date: string;
  clockIn: string;
  clockOut: string | null;
  hours: number;
  approvalStatus: string;
  locked: boolean;
}
interface Timesheet {
  week: { start: string; end: string };
  totalHours: number;
  entries: Entry[];
}

const STATUS_STYLES: Record<string, string> = {
  pending: 'bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-300',
  approved: 'bg-green-50 text-green-700 dark:bg-green-900/30 dark:text-green-300',
  rejected: 'bg-red-50 text-red-700 dark:bg-red-900/30 dark:text-red-300'
};

// shift a YYYY-MM-DD by whole days, so prev/next week stay on the same weekday
function addDays(date: string, days: number) {
  const [y, m, d] = date.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + days));
  return dt.toISOString().split('T')[0];
}

function prettyDate(date: string) {
  const [y, m, d] = date.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short' });
}

function MyTimesheetPage() {
  const [week, setWeek] = useState('');
  const [data, setData] = useState<Timesheet | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async (anchor?: string) => {
    setLoading(true);
    setError('');
    try {
      const qs = anchor ? `?week=${anchor}` : '';
      const res = await apiGet(`/me/timesheet${qs}`);
      setData(res);
      setWeek(res.week.start);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <div className="max-w-3xl mx-auto px-4 pt-24 pb-12">
      <div className="flex items-center gap-3 mb-6">
        <FileSpreadsheet className="w-7 h-7 text-blue-600" />
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">My Timesheet</h1>
      </div>

      <div className="flex items-center justify-between mb-4">
        <button
          onClick={() => load(addDays(week, -7))}
          className="p-2 rounded-lg border border-gray-300 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>
        <span className="text-sm font-medium text-gray-600 dark:text-gray-300">
          {data ? `${prettyDate(data.week.start)} - ${prettyDate(data.week.end)}` : ''}
        </span>
        <button
          onClick={() => load(addDays(week, 7))}
          className="p-2 rounded-lg border border-gray-300 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700"
        >
          <ChevronRight className="w-5 h-5" />
        </button>
      </div>

      {error && <p className="text-red-600 mb-4">{error}</p>}

      <div className="rounded-2xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 overflow-hidden shadow-sm">
        <div className="flex items-center justify-between px-5 py-4 bg-blue-50 dark:bg-blue-900/20 border-b border-gray-200 dark:border-gray-700">
          <span className="font-semibold text-gray-700 dark:text-gray-200">Total this week</span>
          <span className="text-xl font-bold text-blue-700 dark:text-blue-300">
            {data ? data.totalHours : 0}h
          </span>
        </div>

        {loading ? (
          <p className="px-5 py-6 text-gray-500">Loading...</p>
        ) : data && data.entries.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-gray-500 dark:text-gray-400 border-b border-gray-100 dark:border-gray-700">
                  <th className="px-5 py-3 font-medium">Day</th>
                  <th className="px-5 py-3 font-medium">In</th>
                  <th className="px-5 py-3 font-medium">Out</th>
                  <th className="px-5 py-3 font-medium text-right">Hours</th>
                  <th className="px-5 py-3 font-medium text-right">Status</th>
                </tr>
              </thead>
              <tbody>
                {data.entries.map((e) => (
                  <tr key={e.id} className="border-b border-gray-50 dark:border-gray-700/50">
                    <td className="px-5 py-3 text-gray-800 dark:text-gray-200">{prettyDate(e.date)}</td>
                    <td className="px-5 py-3 text-gray-600 dark:text-gray-400">{e.clockIn}</td>
                    <td className="px-5 py-3 text-gray-600 dark:text-gray-400">{e.clockOut || '—'}</td>
                    <td className="px-5 py-3 text-right font-semibold text-gray-900 dark:text-white">{e.hours}</td>
                    <td className="px-5 py-3 text-right">
                      <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${STATUS_STYLES[e.approvalStatus] || STATUS_STYLES.pending}`}>
                        {e.locked ? 'locked' : e.approvalStatus}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="px-5 py-6 text-gray-500">No hours logged this week.</p>
        )}
      </div>
    </div>
  );
}

export default MyTimesheetPage;
