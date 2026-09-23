import { useState } from 'react';
import dayjs from 'dayjs';
import { Plane, Loader2, Trash2 } from 'lucide-react';
import { LeaveRequest, useMyLeave, useRequestLeave, useWithdrawLeave } from './queries';
import { Skeleton } from '../ui/skeleton';

const TYPES = [
  { value: 'vacation', label: 'Holiday' },
  { value: 'sick', label: 'Sick' },
  { value: 'personal', label: 'Personal' }
];

const statusStyles: Record<LeaveRequest['status'], string> = {
  pending: 'bg-amber-50 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300',
  approved: 'bg-green-50 text-green-700 dark:bg-green-900/30 dark:text-green-300',
  rejected: 'bg-red-50 text-red-700 dark:bg-red-900/30 dark:text-red-300'
};

const statusLabels: Record<LeaveRequest['status'], string> = {
  pending: 'Waiting on your manager',
  approved: 'Approved',
  rejected: 'Turned down'
};

function typeLabel(value: string) {
  return TYPES.find((type) => type.value === value)?.label || value;
}

function RequestCard({ request }: { request: LeaveRequest }) {
  const withdrawLeave = useWithdrawLeave();
  const [error, setError] = useState('');

  const withdraw = async () => {
    setError('');
    try {
      await withdrawLeave.mutateAsync(request._id);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not withdraw that request');
    }
  };

  const days = dayjs(request.endDate).diff(dayjs(request.startDate), 'day') + 1;

  return (
    <div className="rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-5 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="font-semibold text-gray-900 dark:text-white">
            {dayjs(request.startDate).format('D MMM')} to {dayjs(request.endDate).format('D MMM YYYY')}
          </h2>
          <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
            {typeLabel(request.type)}, {days} {days === 1 ? 'day' : 'days'}
          </p>
          {request.description && (
            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400 italic">{request.description}</p>
          )}
          {request.status === 'rejected' && request.rejectionReason && (
            <p className="mt-2 text-sm text-red-600 dark:text-red-400">{request.rejectionReason}</p>
          )}
        </div>

        <span
          className={`shrink-0 text-xs font-medium px-2.5 py-1 rounded-full ${statusStyles[request.status]}`}
        >
          {statusLabels[request.status]}
        </span>
      </div>

      {request.status === 'pending' && (
        <button
          onClick={withdraw}
          disabled={withdrawLeave.isPending}
          className="mt-3 inline-flex items-center gap-1.5 text-sm font-medium text-gray-600 dark:text-gray-400 hover:text-red-600 dark:hover:text-red-400 disabled:opacity-50"
        >
          <Trash2 className="w-4 h-4" />
          Withdraw
        </button>
      )}

      {error && <p className="mt-2 text-sm text-red-600 dark:text-red-400">{error}</p>}
    </div>
  );
}

function MyTimeOffPage() {
  const { data: requests = [], isPending } = useMyLeave();
  const requestLeave = useRequestLeave();

  const [startDate, setStartDate] = useState(dayjs().add(7, 'day').format('YYYY-MM-DD'));
  const [endDate, setEndDate] = useState(dayjs().add(7, 'day').format('YYYY-MM-DD'));
  const [type, setType] = useState('vacation');
  const [description, setDescription] = useState('');
  const [error, setError] = useState('');

  const send = async () => {
    setError('');

    if (endDate < startDate) {
      setError('The last day has to be on or after the first day.');
      return;
    }

    try {
      await requestLeave.mutateAsync({ startDate, endDate, type, description });
      setDescription('');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not send your request');
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 pt-24 pb-12">
      <div className="flex items-center gap-3 mb-2">
        <Plane className="w-7 h-7 text-blue-600" />
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">My Time Off</h1>
      </div>
      <p className="mb-6 text-sm text-gray-500 dark:text-gray-400">
        Ask for days off and see where each request got to. Nothing is booked until your manager
        approves it.
      </p>

      <div className="rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-5 shadow-sm">
        <h2 className="font-semibold text-gray-900 dark:text-white mb-4">Ask for time off</h2>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">
              First day
            </label>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">
              Last day
            </label>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">
              Type
            </label>
            <select
              value={type}
              onChange={(e) => setType(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
            >
              {TYPES.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <input
          type="text"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Anything your manager should know (optional)"
          maxLength={500}
          className="mt-3 w-full px-3 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
        />

        <button
          onClick={send}
          disabled={requestLeave.isPending}
          className="mt-4 inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white font-semibold"
        >
          {requestLeave.isPending && <Loader2 className="w-4 h-4 animate-spin" />}
          Send request
        </button>

        {error && <p className="mt-3 text-sm text-red-600 dark:text-red-400">{error}</p>}
      </div>

      <h2 className="mt-8 mb-3 font-semibold text-gray-900 dark:text-white">What you have asked for</h2>

      {isPending && (
        <div className="space-y-3">
          <Skeleton className="h-28 w-full rounded-xl" />
          <Skeleton className="h-28 w-full rounded-xl" />
        </div>
      )}

      {!isPending && requests.length === 0 && (
        <div className="rounded-xl border border-gray-200 dark:border-gray-700 p-8 text-center text-gray-500">
          You have not asked for any time off yet.
        </div>
      )}

      <div className="space-y-3">
        {requests.map((request) => (
          <RequestCard key={request._id} request={request} />
        ))}
      </div>
    </div>
  );
}

export default MyTimeOffPage;
