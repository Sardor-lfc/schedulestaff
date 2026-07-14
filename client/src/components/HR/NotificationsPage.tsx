import React, { useState, useEffect, useCallback } from 'react';
import { Bell, RefreshCw, Cake, FileClock, CalendarCheck, ClipboardCheck, UserCheck, Check } from 'lucide-react';
import { apiGet, apiPost, apiPut } from '../../utils/api';

interface Notification {
  _id: string;
  type: 'birthday' | 'contract_expiry' | 'leave_request' | 'shift_comment' | 'shift_approval' | 'availability_request' | 'system';
  title: string;
  message: string;
  read: boolean;
  createdAt: string;
}

const typeIcon: Record<string, any> = {
  birthday: Cake,
  contract_expiry: FileClock,
  leave_request: CalendarCheck,
  shift_comment: Bell,
  shift_approval: ClipboardCheck,
  availability_request: UserCheck,
  system: Bell
};

const typeColor: Record<string, string> = {
  birthday: 'text-pink-600',
  contract_expiry: 'text-amber-600',
  leave_request: 'text-blue-600',
  shift_comment: 'text-blue-600',
  shift_approval: 'text-green-600',
  availability_request: 'text-indigo-600',
  system: 'text-gray-500'
};

function NotificationsPage() {
  const [items, setItems] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const data = (await apiGet('/notifications')) as Notification[];
      setItems(data);
    } catch (err) {
      console.error('Failed to load notifications:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  // run the birthday + contract checks now, then reload
  const refresh = async () => {
    setLoading(true);
    try {
      await apiPost('/notifications/refresh', {});
      await load();
    } catch (err) {
      console.error('Refresh failed:', err);
      setLoading(false);
    }
  };

  const markRead = async (id: string) => {
    await apiPut(`/notifications/${id}/read`, {});
    setItems((list) => list.map((n) => (n._id === id ? { ...n, read: true } : n)));
  };

  const markAll = async () => {
    await apiPut('/notifications/read-all', {});
    setItems((list) => list.map((n) => ({ ...n, read: true })));
  };

  const unread = items.filter((n) => !n.read).length;

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors duration-300 pt-20">
      <div className="max-w-3xl mx-auto p-4 sm:p-6 space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
              <Bell className="w-7 h-7 text-amber-600" />
              Notifications
              {unread > 0 && (
                <span className="text-sm font-medium px-2 py-0.5 rounded-full bg-amber-100 dark:bg-amber-900/40 text-amber-700 dark:text-amber-300">
                  {unread} new
                </span>
              )}
            </h1>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
              Birthdays, contract expiries and new leave requests
            </p>
          </div>
          <div className="flex gap-2">
            {unread > 0 && (
              <button onClick={markAll} className="px-3 py-2 text-sm font-medium text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg">
                Mark all read
              </button>
            )}
            <button onClick={refresh} className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium bg-amber-600 text-white hover:bg-amber-700">
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} /> Check now
            </button>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 divide-y divide-gray-100 dark:divide-gray-700">
          {items.length === 0 ? (
            <div className="p-8 text-center text-gray-500 dark:text-gray-400">
              {loading ? 'Loading...' : 'Nothing here yet. Hit "Check now" to scan for birthdays and expiring contracts.'}
            </div>
          ) : (
            items.map((n) => {
              const Icon = typeIcon[n.type];
              return (
                <div key={n._id} className={`flex items-start gap-3 p-4 sm:px-5 ${n.read ? '' : 'bg-amber-50/50 dark:bg-amber-900/10'}`}>
                  <div className={`p-2 rounded-lg bg-gray-100 dark:bg-gray-700 ${typeColor[n.type]}`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <div className="flex-1">
                    <p className="font-medium text-gray-900 dark:text-white">{n.title}</p>
                    <p className="text-sm text-gray-600 dark:text-gray-300">{n.message}</p>
                    <p className="text-xs text-gray-400 mt-1">{new Date(n.createdAt).toLocaleString()}</p>
                  </div>
                  {!n.read && (
                    <button
                      onClick={() => markRead(n._id)}
                      className="p-1.5 text-gray-400 hover:text-green-600 hover:bg-green-50 dark:hover:bg-green-900/20 rounded-lg"
                      title="Mark as read"
                    >
                      <Check className="w-4 h-4" />
                    </button>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}

export default NotificationsPage;
