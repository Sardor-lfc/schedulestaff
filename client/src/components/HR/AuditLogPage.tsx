import React, { useState, useEffect, useCallback } from 'react';
import { History, RefreshCw, Monitor } from 'lucide-react';
import { apiGet } from '../../utils/api';

interface Change {
  field: string;
  from: any;
  to: any;
}

interface AuditEntry {
  _id: string;
  actorName: string;
  action: string;
  entityType?: string;
  entityName?: string;
  changes: Change[];
  summary?: string;
  ipAddress: string;
  createdAt: string;
}

// turns 'salary.update' into 'Salary update' for the badge
function actionLabel(action: string) {
  return action.replace(/[._]/g, ' ').replace(/^\w/, (c) => c.toUpperCase());
}

function fmt(value: any) {
  if (value === null || value === undefined || value === '') return '—';
  return String(value);
}

function AuditLogPage() {
  const [logs, setLogs] = useState<AuditEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const data = (await apiGet('/audit')) as AuditEntry[];
      setLogs(data);
    } catch (err) {
      console.error('Failed to load audit log:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const shown = filter
    ? logs.filter((l) =>
        `${l.actorName} ${l.action} ${l.entityName} ${l.summary}`.toLowerCase().includes(filter.toLowerCase())
      )
    : logs;

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors duration-300 pt-20">
      <div className="max-w-6xl mx-auto p-4 sm:p-6 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
              <History className="w-7 h-7 text-slate-600" />
              Audit Log
            </h1>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
              A record of who changed what, when, and from which IP address
            </p>
          </div>
          <button
            onClick={load}
            className="p-2 self-start text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"
          >
            <RefreshCw className={`w-5 h-5 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>

        <input
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          placeholder="Search by person, action or employee..."
          className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm"
        />

        <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden">
          {shown.length === 0 ? (
            <div className="p-8 text-center text-gray-500 dark:text-gray-400">
              {loading ? 'Loading...' : 'Nothing recorded yet'}
            </div>
          ) : (
            <div className="divide-y divide-gray-100 dark:divide-gray-700">
              {shown.map((log) => (
                <div key={log._id} className="p-4 sm:px-5">
                  <div className="flex flex-wrap items-center gap-2 mb-1">
                    <span className="px-2 py-0.5 rounded-md text-xs font-medium bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-200">
                      {actionLabel(log.action)}
                    </span>
                    <span className="font-medium text-gray-900 dark:text-white">{log.actorName}</span>
                    {log.entityName && (
                      <span className="text-sm text-gray-500 dark:text-gray-400">on {log.entityName}</span>
                    )}
                  </div>

                  {log.summary && (
                    <p className="text-sm text-gray-700 dark:text-gray-300">{log.summary}</p>
                  )}

                  {log.changes?.length > 0 && (
                    <div className="mt-1.5 space-y-0.5">
                      {log.changes.map((c, i) => (
                        <p key={i} className="text-sm text-gray-600 dark:text-gray-400">
                          <span className="font-medium">{c.field}</span>: {fmt(c.from)}{' '}
                          <span className="text-gray-400">→</span> {fmt(c.to)}
                        </p>
                      ))}
                    </div>
                  )}

                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-2 text-xs text-gray-400 dark:text-gray-500">
                    <span>{new Date(log.createdAt).toLocaleString()}</span>
                    <span className="flex items-center gap-1">
                      <Monitor className="w-3.5 h-3.5" /> {log.ipAddress}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default AuditLogPage;
