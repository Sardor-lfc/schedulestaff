import React, { useState } from 'react';
import { BarChart3, RefreshCw, Clock, UserX, CalendarDays } from 'lucide-react';
import { useAttendanceAnalytics } from './queries';
import { Skeleton, SkeletonStatTiles, SkeletonTableRows } from '../ui/skeleton';

// small stat card used across the top row
function Stat({ icon: Icon, label, value, color }: { icon: any; label: string; value: string; color: string }) {
  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-4">
      <div className={`flex items-center gap-2 ${color}`}>
        <Icon className="w-5 h-5" />
        <span className="text-xs font-medium text-gray-500 dark:text-gray-400">{label}</span>
      </div>
      <p className="text-2xl font-bold text-gray-900 dark:text-white mt-2">{value}</p>
    </div>
  );
}

function AttendanceAnalyticsPage() {
  const [month, setMonth] = useState(new Date().toISOString().slice(0, 7));
  const { data, isPending, isFetching, refetch } = useAttendanceAnalytics(month);

  // tallest bar sets the scale so the chart fills the height
  const peak = data ? Math.max(1, ...data.daily.map((d) => d.present)) : 1;

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors duration-300 pt-20">
      <div className="max-w-5xl mx-auto p-4 sm:p-6 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
              <BarChart3 className="w-7 h-7 text-purple-600" />
              Attendance Analytics
            </h1>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
              How the month looked: who showed up, who was late, and the hours worked
            </p>
          </div>
          <div className="flex items-center gap-2">
            <input
              type="month"
              value={month}
              onChange={(e) => setMonth(e.target.value)}
              className="px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm"
            />
            <button onClick={() => refetch()} className="p-2 text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg">
              <RefreshCw className={`w-5 h-5 ${isFetching ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>

        {isPending && (
          <>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
              <SkeletonStatTiles count={4} />
            </div>
            <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-5">
              <Skeleton className="h-5 w-48 mb-4" />
              <Skeleton className="h-40 w-full" />
            </div>
            <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden">
              <div className="px-5 py-4 border-b border-gray-200 dark:border-gray-700">
                <Skeleton className="h-5 w-28" />
              </div>
              <table className="w-full text-sm">
                <tbody>
                  <SkeletonTableRows rows={5} columns={6} />
                </tbody>
              </table>
            </div>
          </>
        )}

        {data && (
          <>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
              <Stat icon={CalendarDays} label="Scheduled shifts" value={String(data.totals.scheduledShifts)} color="text-blue-600" />
              <Stat icon={Clock} label="Avg hours / shift" value={`${data.totals.avgHours}h`} color="text-green-600" />
              <Stat icon={Clock} label="Late arrivals" value={String(data.totals.lateArrivals)} color="text-amber-600" />
              <Stat icon={UserX} label="Absentee rate" value={`${data.totals.absenteePercent}%`} color="text-rose-600" />
            </div>

            {/* daily attendance graph */}
            <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-5">
              <h3 className="font-semibold text-gray-900 dark:text-white mb-4">People present each day</h3>
              {data.daily.length === 0 ? (
                <p className="text-sm text-gray-400">No clock-ins recorded this month</p>
              ) : (
                <div className="flex items-end gap-1 h-40 overflow-x-auto">
                  {data.daily.map((d) => (
                    <div key={d.date} className="flex flex-col items-center gap-1 flex-1 min-w-[18px]" title={`${d.date}: ${d.present} present`}>
                      <div
                        className="w-full bg-purple-500 dark:bg-purple-500/80 rounded-t"
                        style={{ height: `${(d.present / peak) * 100}%` }}
                      />
                      <span className="text-[10px] text-gray-400">{d.date.slice(8)}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* late arrivals */}
            <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-5">
              <h3 className="font-semibold text-gray-900 dark:text-white mb-3">Late arrivals</h3>
              {data.lateArrivals.length === 0 ? (
                <p className="text-sm text-gray-400">Nobody clocked in late. Nice.</p>
              ) : (
                <div className="space-y-1.5">
                  {data.lateArrivals.map((l, i) => (
                    <div key={i} className="flex items-center justify-between text-sm py-1.5 px-3 rounded-lg bg-amber-50 dark:bg-amber-900/20">
                      <span className="font-medium text-gray-900 dark:text-white">{l.employeeName}</span>
                      <span className="text-gray-500 dark:text-gray-400">
                        {l.date} · scheduled {l.scheduled}, clocked {l.actual}
                        <span className="text-amber-600 dark:text-amber-400 font-medium ml-2">+{l.minutesLate}m</span>
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* per employee */}
            <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden">
              <div className="px-5 py-4 border-b border-gray-200 dark:border-gray-700">
                <h3 className="font-semibold text-gray-900 dark:text-white">By employee</h3>
              </div>
              {data.perEmployee.length === 0 ? (
                <div className="p-8 text-center text-gray-500 dark:text-gray-400">No scheduled shifts this month</div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="text-left text-gray-500 dark:text-gray-400 border-b border-gray-100 dark:border-gray-700">
                        <th className="px-5 py-2 font-medium">Employee</th>
                        <th className="px-5 py-2 font-medium">Scheduled</th>
                        <th className="px-5 py-2 font-medium">Worked</th>
                        <th className="px-5 py-2 font-medium">Late</th>
                        <th className="px-5 py-2 font-medium">Absent</th>
                        <th className="px-5 py-2 font-medium">Hours</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                      {data.perEmployee.map((e) => (
                        <tr key={e.name} className="text-gray-900 dark:text-gray-200">
                          <td className="px-5 py-2.5 font-medium">{e.name}</td>
                          <td className="px-5 py-2.5">{e.scheduled}</td>
                          <td className="px-5 py-2.5">{e.worked}</td>
                          <td className="px-5 py-2.5">{e.late || '—'}</td>
                          <td className="px-5 py-2.5">{e.absent || '—'}</td>
                          <td className="px-5 py-2.5">{e.hours}h</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default AttendanceAnalyticsPage;
