import React, { useState, useEffect } from 'react';
import { MonitorPlay, AlertTriangle, Clock3, CheckCircle2, Wifi, WifiOff, ArrowLeftRight } from 'lucide-react';
import { trpcClient } from '../../utils/trpcClient';
import { Board, BoardShift, ShiftState, shiftState } from './types';
import { Skeleton, SkeletonStatTiles } from '../ui/skeleton';

// dynamic router, cast so TS doesn't complain (same as the chat client)
const boardClient = (trpcClient as any).board;

const COLUMNS: { key: ShiftState; label: string; icon: any; accent: string }[] = [
  { key: 'attention', label: 'Needs attention', icon: AlertTriangle, accent: 'text-red-600 dark:text-red-400' },
  { key: 'awaiting', label: 'Awaiting confirmation', icon: Clock3, accent: 'text-amber-600 dark:text-amber-400' },
  { key: 'confirmed', label: 'Confirmed', icon: CheckCircle2, accent: 'text-green-600 dark:text-green-400' },
];

function BoardPage() {
  const [board, setBoard] = useState<Board | null>(null);
  const [live, setLive] = useState(false);
  const [error, setError] = useState('');

  // paint fast from a one-shot query, then let the subscription take over
  useEffect(() => {
    let active = true;
    boardClient.get.query()
      .then((b: Board) => { if (active) setBoard(b); })
      .catch(() => {});
    return () => { active = false; };
  }, []);

  // live updates over the websocket. onUpdate emits a fresh snapshot right away
  // and again on every change to this manager's shifts.
  useEffect(() => {
    const sub = boardClient.onUpdate.subscribe(undefined, {
      onData: (b: Board) => {
        setBoard(b);
        setLive(true);
        setError('');
      },
      onError: () => {
        setLive(false);
        setError('Live updates disconnected, showing the last snapshot');
      },
    });
    return () => sub.unsubscribe();
  }, []);

  const summary = board?.summary;

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors duration-300 pt-20">
      <div className="max-w-7xl mx-auto p-4 sm:p-6 space-y-6">
        {/* header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
              <MonitorPlay className="w-7 h-7 text-blue-600" />
              Fulfilment Board
            </h1>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
              Live view of the next 7 days. Updates the moment someone confirms, declines or a swap opens.
            </p>
          </div>
          <div className={`flex items-center gap-1.5 self-start px-3 py-1.5 rounded-full text-sm font-medium ${
            live
              ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
              : 'bg-gray-100 text-gray-500 dark:bg-gray-800 dark:text-gray-400'
          }`}>
            {live ? <Wifi className="w-4 h-4" /> : <WifiOff className="w-4 h-4" />}
            {live ? 'Live' : 'Connecting...'}
          </div>
        </div>

        {error && <p className="text-sm text-amber-600 dark:text-amber-400">{error}</p>}

        {/* summary tiles */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          {!summary ? (
            <SkeletonStatTiles count={5} />
          ) : (
            <>
              <Tile label="Shifts" value={summary.total} color="text-gray-900 dark:text-white" />
              <Tile label="Confirmed" value={summary.confirmed} color="text-green-600 dark:text-green-400" />
              <Tile label="Awaiting" value={summary.pending} color="text-amber-600 dark:text-amber-400" />
              <Tile label="Declined" value={summary.declined} color="text-red-600 dark:text-red-400" />
              <Tile label="Open swaps" value={summary.openSwaps} color="text-blue-600 dark:text-blue-400" />
            </>
          )}
        </div>

        {/* columns */}
        {!board ? (
          <BoardSkeleton />
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            {COLUMNS.map((col) => {
              const Icon = col.icon;
              const shifts = board.shifts.filter((s) => shiftState(s) === col.key);
              return (
                <div key={col.key} className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700">
                  <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100 dark:border-gray-700">
                    <div className={`flex items-center gap-2 font-semibold ${col.accent}`}>
                      <Icon className="w-5 h-5" />
                      {col.label}
                    </div>
                    <span className="text-sm font-medium text-gray-400">{shifts.length}</span>
                  </div>
                  <div className="p-3 space-y-2 min-h-[120px]">
                    {shifts.length === 0 ? (
                      <p className="text-sm text-gray-400 dark:text-gray-500 text-center py-6">Nothing here</p>
                    ) : (
                      shifts.map((s) => <ShiftCard key={s._id} shift={s} />)
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

// the columns never change, so only the cards inside need faking
function BoardSkeleton() {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
      {COLUMNS.map((col) => {
        const Icon = col.icon;
        return (
          <div key={col.key} className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700">
            <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100 dark:border-gray-700">
              <div className={`flex items-center gap-2 font-semibold ${col.accent}`}>
                <Icon className="w-5 h-5" />
                {col.label}
              </div>
              <Skeleton className="h-4 w-6" />
            </div>
            <div className="p-3 space-y-2 min-h-[120px]">
              {[0, 1].map((i) => (
                <div key={i} className="rounded-lg border border-gray-200 dark:border-gray-700 p-3 space-y-2">
                  <div className="flex items-center justify-between">
                    <Skeleton className="h-4 w-28" />
                    <Skeleton className="h-3 w-20" />
                  </div>
                  <Skeleton className="h-3.5 w-40" />
                  <Skeleton className="h-4 w-24 rounded" />
                </div>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}

function Tile({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl p-4 border border-gray-200 dark:border-gray-700">
      <p className={`text-2xl font-bold ${color}`}>{value}</p>
      <p className="text-sm text-gray-500 dark:text-gray-400">{label}</p>
    </div>
  );
}

function ShiftCard({ shift }: { shift: BoardShift }) {
  return (
    <div className="rounded-lg border border-gray-200 dark:border-gray-700 p-3">
      <div className="flex items-center justify-between">
        <span className="font-medium text-gray-900 dark:text-white">{shift.title}</span>
        <span className="text-xs text-gray-400">{shift.date}</span>
      </div>
      <div className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">
        {shift.time}–{shift.timeEnd} · {shift.company}
      </div>
      <div className="flex items-center gap-1.5 mt-2">
        {shift.swapRequested && (
          <span className="inline-flex items-center gap-1 text-xs px-1.5 py-0.5 rounded bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-400">
            <ArrowLeftRight className="w-3 h-3" /> swap open
          </span>
        )}
        {shift.confirmation === 'declined' && (
          <span className="text-xs px-1.5 py-0.5 rounded bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-400">
            declined
          </span>
        )}
        {shift.confirmation === 'pending' && !shift.swapRequested && (
          <span className="text-xs px-1.5 py-0.5 rounded bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-300">
            {shift.reminded ? 'reminded, no reply' : 'not reminded yet'}
          </span>
        )}
        {shift.confirmation === 'confirmed' && !shift.swapRequested && (
          <span className="text-xs px-1.5 py-0.5 rounded bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-400">
            confirmed
          </span>
        )}
      </div>
    </div>
  );
}

export default BoardPage;
