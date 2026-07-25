import React, { useState } from 'react';
import { ArrowLeftRight, RefreshCw, Plus, Megaphone } from 'lucide-react';
import SwapCard from './SwapCard';
import OpenShiftForm from './OpenShiftForm';
import { useSwaps, useSwapStats, useUpcomingShifts, useOpenSwap } from './queries';
import { SkeletonCard, SkeletonStatTiles } from '../ui/skeleton';

type Tab = 'active' | 'filled' | 'cancelled';

function SwapsPage() {
  const swaps = useSwaps();
  const stats = useSwapStats();
  const { data: upcoming = [] } = useUpcomingShifts();
  const openSwapMutation = useOpenSwap();

  const [tab, setTab] = useState<Tab>('active');
  const [showForm, setShowForm] = useState(false);
  const [showOpenForm, setShowOpenForm] = useState(false);
  const [shiftId, setShiftId] = useState('');
  const [reason, setReason] = useState('');
  const [formError, setFormError] = useState('');

  const requests = swaps.data || [];
  const counts = stats.data || { open: 0, claimed: 0, filled: 0, openShifts: 0 };

  const openSwap = async () => {
    if (!shiftId) {
      setFormError('Pick a shift first');
      return;
    }
    setFormError('');
    try {
      await openSwapMutation.mutateAsync({ shiftId, reason });
      setShiftId('');
      setReason('');
      setShowForm(false);
    } catch (e) {
      setFormError(e instanceof Error ? e.message : 'Could not open the swap');
    }
  };

  const visible = requests.filter((r) => {
    if (tab === 'active') return r.status === 'open' || r.status === 'claimed';
    return r.status === tab;
  });

  const tabs: { key: Tab; label: string }[] = [
    { key: 'active', label: 'Active' },
    { key: 'filled', label: 'Filled' },
    { key: 'cancelled', label: 'Cancelled' }
  ];

  const refreshAll = () => {
    swaps.refetch();
    stats.refetch();
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors duration-300 pt-20">
      <div className="max-w-7xl mx-auto p-4 sm:p-6 space-y-6">
        {/* header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
              <ArrowLeftRight className="w-7 h-7 text-blue-600" />
              Swaps & Open Shifts
            </h1>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
              Cover for someone who can't make it, or post a shift nobody is on yet
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => { setShowOpenForm((v) => !v); setShowForm(false); }}
              className="flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium bg-blue-600 text-white hover:bg-blue-700 transition-colors"
            >
              <Megaphone className="w-4 h-4" /> Post open shift
            </button>
            <button
              onClick={() => { setShowForm((v) => !v); setShowOpenForm(false); }}
              className="flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
            >
              <Plus className="w-4 h-4" /> Open a swap
            </button>
            <button
              onClick={refreshAll}
              className="p-2 text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"
            >
              <RefreshCw className={`w-5 h-5 ${swaps.isFetching ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>

        {/* post a shift with nobody on it */}
        {showOpenForm && <OpenShiftForm onPosted={() => setShowOpenForm(false)} />}

        {/* open a swap form */}
        {showForm && (
          <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-5 space-y-3">
            <p className="text-sm font-medium text-gray-700 dark:text-gray-300">
              Put a shift up for swap
            </p>
            <select
              value={shiftId}
              onChange={(e) => setShiftId(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm"
            >
              <option value="">Select a shift...</option>
              {upcoming.map((s) => (
                <option key={s._id} value={s._id}>
                  {s.date} · {s.time}-{s.timeEnd} · {s.title}
                </option>
              ))}
            </select>
            <input
              type="text"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Reason (optional)"
              className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm"
            />
            {formError && <p className="text-sm text-red-600 dark:text-red-400">{formError}</p>}
            <button
              onClick={openSwap}
              disabled={openSwapMutation.isPending}
              className="px-4 py-2 rounded-lg text-sm font-medium bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-50 transition-colors"
            >
              {openSwapMutation.isPending ? 'Opening...' : 'Open swap'}
            </button>
          </div>
        )}

        {/* stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {stats.isPending ? (
            <SkeletonStatTiles count={4} />
          ) : (
            <>
              <StatTile label="Waiting to be covered" value={counts.open} color="text-blue-600 dark:text-blue-400" />
              <StatTile label="Open shifts" value={counts.openShifts} color="text-purple-600 dark:text-purple-400" />
              <StatTile label="Claimed" value={counts.claimed} color="text-yellow-600 dark:text-yellow-400" />
              <StatTile label="Filled" value={counts.filled} color="text-green-600 dark:text-green-400" />
            </>
          )}
        </div>

        {/* tabs */}
        <div className="flex gap-1 bg-gray-100 dark:bg-gray-800 p-1 rounded-xl w-fit">
          {tabs.map((t) => (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                tab === t.key
                  ? 'bg-white dark:bg-gray-700 text-gray-900 dark:text-white shadow-sm'
                  : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* list */}
        {swaps.isPending ? (
          <div className="grid gap-4 md:grid-cols-2">
            {[0, 1, 2, 3].map((i) => (
              <SkeletonCard key={i} lines={3} />
            ))}
          </div>
        ) : visible.length === 0 ? (
          <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-12 text-center">
            <ArrowLeftRight className="w-12 h-12 text-gray-300 dark:text-gray-600 mx-auto mb-3" />
            <p className="text-gray-500 dark:text-gray-400 text-lg font-medium">Nothing {tab} right now</p>
            <p className="text-gray-400 dark:text-gray-500 text-sm mt-1">
              Employees can text SWAP &lt;date&gt;, or post an open shift above
            </p>
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {visible.map((r) => (
              <SwapCard key={r._id} request={r} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function StatTile({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl p-4 border border-gray-200 dark:border-gray-700">
      <p className={`text-2xl font-bold ${color}`}>{value}</p>
      <p className="text-sm text-gray-500 dark:text-gray-400">{label}</p>
    </div>
  );
}

export default SwapsPage;
