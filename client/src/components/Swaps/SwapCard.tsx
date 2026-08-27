import React, { useState } from 'react';
import { Calendar, Clock, User, RefreshCw, Check, X, Megaphone, Send } from 'lucide-react';
import { OfferSummary, SwapRequest } from './types';
import { useAssignSwap, useCancelSwap, useRefreshCandidates } from './queries';

interface Props {
  request: SwapRequest;
}

const statusBadge: Record<SwapRequest['status'], string> = {
  open: 'bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-400',
  claimed: 'bg-yellow-50 dark:bg-yellow-900/20 text-yellow-700 dark:text-yellow-400',
  filled: 'bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400',
  cancelled: 'bg-gray-100 dark:bg-gray-700 text-gray-500 dark:text-gray-400'
};

function offerLine(offers: OfferSummary, exhausted: boolean) {
  if (offers.accepted > 0) return 'Somebody took it, confirm them below.';

  const answered = [];
  if (offers.declined > 0) answered.push(`${offers.declined} passed`);
  if (offers.expired > 0) answered.push(`${offers.expired} ran out of time`);

  const tail = answered.length ? ` (${answered.join(', ')})` : '';

  if (exhausted) {
    return `Asked everyone who could work it, round ${offers.tier}${tail}. Nobody took it.`;
  }
  if (offers.sent > 0) {
    return `Waiting on ${offers.sent} ${offers.sent === 1 ? 'person' : 'people'}, round ${offers.tier}${tail}.`;
  }
  return `Round ${offers.tier} is up, widening shortly${tail}.`;
}

function OfferStrip({ request }: Props) {
  const offers = request.offers;
  if (!offers) return null;

  const total = offers.sent + offers.accepted + offers.declined + offers.expired + offers.withdrawn;
  if (total === 0) return null;

  const exhausted = !!request.offersExhaustedAt;

  return (
    <div className={`mt-3 flex items-start gap-2 p-2.5 rounded-lg text-sm ${
      exhausted
        ? 'bg-red-50 dark:bg-red-900/10 text-red-700 dark:text-red-400'
        : 'bg-blue-50 dark:bg-blue-900/10 text-blue-700 dark:text-blue-400'
    }`}>
      <Send className="w-4 h-4 mt-0.5 shrink-0" />
      <span>
        Offered to {total} {total === 1 ? 'person' : 'people'}. {offerLine(offers, exhausted)}
      </span>
    </div>
  );
}

function SwapCard({ request }: Props) {
  const assignSwap = useAssignSwap();
  const cancelSwap = useCancelSwap();
  const refreshCandidates = useRefreshCandidates();
  const [error, setError] = useState('');

  const active = request.status === 'open' || request.status === 'claimed';
  const isOpenShift = request.kind === 'open';
  const busy = assignSwap.isPending || cancelSwap.isPending || refreshCandidates.isPending;

  // claimer is the obvious pick, even if scored lower
  const claimer = request.claimedByName && request.claimedById
    ? request.candidates.find((c) => c.name === request.claimedByName)
      || { employeeId: request.claimedById, name: request.claimedByName, score: 0, reasons: [] }
    : null;

  const run = async (fn: () => Promise<unknown>) => {
    setError('');
    try {
      await fn();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Something went wrong');
    }
  };

  const assign = (employeeId: string, employeeName: string) =>
    run(() => assignSwap.mutateAsync({ swapId: request._id, employeeId, employeeName }));

  const cancel = () => run(() => cancelSwap.mutateAsync(request._id));

  const refresh = () => run(() => refreshCandidates.mutateAsync(request._id));

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-5">
      <div className="flex items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-gray-900 dark:text-white font-semibold">
            {isOpenShift ? (
              <>
                <Megaphone className="w-4 h-4 text-blue-500" />
                Open shift{request.position ? ` · ${request.position}` : ''}
              </>
            ) : (
              <>
                <User className="w-4 h-4 text-gray-400" />
                {request.requestedByName}
              </>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-1 text-sm text-gray-500 dark:text-gray-400">
            <span className="flex items-center gap-1"><Calendar className="w-4 h-4" />{request.date}</span>
            <span className="flex items-center gap-1"><Clock className="w-4 h-4" />{request.time} - {request.timeEnd}</span>
          </div>
          {request.reason && (
            <p className="text-sm text-gray-400 dark:text-gray-500 mt-1 italic">{request.reason}</p>
          )}
        </div>

        <span className={`px-2.5 py-1 rounded-lg text-xs font-medium capitalize ${statusBadge[request.status]}`}>
          {request.status}
        </span>
      </div>

      <OfferStrip request={request} />

      {request.status === 'filled' && request.filledByName && (
        <p className="mt-3 text-sm text-green-700 dark:text-green-400">
          {isOpenShift ? 'Taken by' : 'Covered by'} {request.filledByName}
        </p>
      )}

      {claimer && request.status === 'claimed' && (
        <div className="mt-4 p-3 rounded-lg bg-yellow-50 dark:bg-yellow-900/10 border border-yellow-200 dark:border-yellow-900/30">
          <p className="text-sm text-yellow-800 dark:text-yellow-300">
            <strong>{claimer.name}</strong> claimed this shift. Confirm to give it to them.
          </p>
          <button
            onClick={() => assign(claimer.employeeId, claimer.name)}
            disabled={busy}
            className="mt-2 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium bg-green-600 text-white hover:bg-green-700 disabled:opacity-50 transition-colors"
          >
            <Check className="w-4 h-4" /> Confirm {claimer.name}
          </button>
        </div>
      )}

      {active && (
        <div className="mt-4">
          <div className="flex items-center justify-between mb-2">
            <p className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide">
              {isOpenShift ? 'Who could take it' : 'Suggested cover'}
            </p>
            <button
              onClick={refresh}
              disabled={busy}
              className="flex items-center gap-1 text-xs text-gray-500 hover:text-gray-700 dark:hover:text-gray-200 disabled:opacity-50"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${refreshCandidates.isPending ? 'animate-spin' : ''}`} /> Refresh
            </button>
          </div>

          {request.candidates.length === 0 ? (
            <p className="text-sm text-gray-400 dark:text-gray-500">
              Nobody is free for this slot. Try refreshing later, or assign someone by hand from the Shifts page.
            </p>
          ) : (
            <ul className="space-y-2">
              {request.candidates.map((c) => (
                <li
                  key={c.employeeId}
                  className="flex items-center justify-between gap-3 p-2.5 rounded-lg bg-gray-50 dark:bg-gray-700/40"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-gray-900 dark:text-white truncate">{c.name}</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400 truncate">{c.reasons.join(' · ')}</p>
                  </div>
                  <button
                    onClick={() => assign(c.employeeId, c.name)}
                    disabled={busy}
                    className="shrink-0 px-3 py-1.5 rounded-lg text-sm font-medium bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-50 transition-colors"
                  >
                    Assign
                  </button>
                </li>
              ))}
            </ul>
          )}

          <button
            onClick={cancel}
            disabled={busy}
            title={isOpenShift ? 'Takes the shift back off the schedule' : ''}
            className="mt-3 inline-flex items-center gap-1.5 text-sm text-red-600 dark:text-red-400 hover:underline disabled:opacity-50"
          >
            <X className="w-4 h-4" /> {isOpenShift ? 'Pull this shift' : 'Cancel swap'}
          </button>
        </div>
      )}

      {error && <p className="mt-3 text-sm text-red-600 dark:text-red-400">{error}</p>}
    </div>
  );
}

export default SwapCard;
