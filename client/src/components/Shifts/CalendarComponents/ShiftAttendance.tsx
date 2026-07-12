import React, { useEffect, useState } from 'react';
import { Clock } from 'lucide-react';
import { apiGet } from '../../../utils/api';
import { TimeLog } from '../../TimeLog/types';
import PunchDetails from '../../TimeLog/PunchDetails';

// where the person actually clocked in and out for this shift. shows nothing
// until they've started it.
export default function ShiftAttendance({ shiftId }: { shiftId: string }) {
  const [log, setLog] = useState<TimeLog | null>(null);

  useEffect(() => {
    apiGet(`/time-logs/by-shift/${shiftId}`)
      .then(setLog)
      .catch(() => setLog(null));
  }, [shiftId]);

  if (!log) return null;

  return (
    <div className="p-4 rounded-xl bg-gray-50 dark:bg-gray-900/40 border border-gray-100 dark:border-gray-700 space-y-2">
      <p className="text-sm font-semibold text-gray-900 dark:text-white flex items-center gap-2">
        <Clock className="w-4 h-4" />
        Clocked {log.clockIn}
        {log.clockOut ? ` – ${log.clockOut}` : ' (still on the clock)'}
      </p>
      <PunchDetails log={log} />
    </div>
  );
}
