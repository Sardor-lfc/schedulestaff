import { useEffect, useState } from 'react';
import { Hand, MapPin, Clock, Timer, Sparkles } from 'lucide-react';
import { ShiftOffer, useAnswerOffer, useMyOffers } from './queries';
import { Skeleton } from '../ui/skeleton';

function prettyDate(date: string) {
  const [y, m, d] = date.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  return dt.toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'short' });
}

function hoursBetween(time: string, timeEnd: string) {
  const [sh, sm] = time.split(':').map(Number);
  const [eh, em] = timeEnd.split(':').map(Number);
  let minutes = eh * 60 + em - (sh * 60 + sm);
  if (minutes <= 0) minutes += 24 * 60;
  return Math.round((minutes / 60) * 10) / 10;
}

function countdown(expiresAt: string, now: number) {
  const left = new Date(expiresAt).getTime() - now;
  if (left <= 0) return 'closing now';

  const minutes = Math.floor(left / 60000);
  if (minutes >= 60) {
    const hours = Math.floor(minutes / 60);
    return `${hours}h ${minutes % 60}m left`;
  }
  if (minutes >= 1) return `${minutes}m left`;
  return `${Math.floor(left / 1000)}s left`;
}

function OfferSkeleton() {
  return (
    <div className="rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-5 shadow-sm">
      <div className="space-y-2">
        <Skeleton className="h-5 w-40" />
        <Skeleton className="h-4 w-52" />
      </div>
      <div className="mt-4 flex gap-3">
        <Skeleton className="h-11 flex-1 rounded-xl" />
        <Skeleton className="h-11 w-28 rounded-xl" />
      </div>
    </div>
  );
}

function OfferCard({ offer, now }: { offer: ShiftOffer; now: number }) {
  const answerOffer = useAnswerOffer();
  const [error, setError] = useState('');
  const [done, setDone] = useState('');

  const busy = answerOffer.isPending;
  const hours = hoursBetween(offer.time, offer.timeEnd);
  const place = [offer.company, offer.position].filter(Boolean).join(' · ');

  const answer = async (choice: 'accept' | 'decline') => {
    setError('');
    try {
      const result = await answerOffer.mutateAsync({ id: offer._id, answer: choice });
      setDone(result.message);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Something went wrong');
    }
  };

  if (done) {
    return (
      <div className="rounded-xl border border-green-200 dark:border-green-800 bg-green-50 dark:bg-green-900/20 p-5 text-sm text-green-800 dark:text-green-300">
        {done}
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-5 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="font-semibold text-gray-900 dark:text-white">{prettyDate(offer.date)}</h2>
          <div className="mt-1 flex items-center gap-1.5 text-sm text-gray-600 dark:text-gray-400">
            <Clock className="w-4 h-4" />
            {offer.time} - {offer.timeEnd}
            <span className="text-gray-400">({hours}h)</span>
          </div>
          {place && (
            <div className="mt-1 flex items-center gap-1.5 text-sm text-gray-600 dark:text-gray-400">
              <MapPin className="w-4 h-4" />
              {place}
            </div>
          )}
        </div>

        <span className="shrink-0 inline-flex items-center gap-1 text-xs font-medium px-2.5 py-1 rounded-full bg-amber-50 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300">
          <Timer className="w-3.5 h-3.5" />
          {countdown(offer.expiresAt, now)}
        </span>
      </div>

      {offer.reasons.length > 0 && (
        <p className="mt-3 flex items-start gap-1.5 text-xs text-gray-500 dark:text-gray-400">
          <Sparkles className="w-3.5 h-3.5 mt-0.5 shrink-0 text-blue-500" />
          You came up because you are {offer.reasons.join(', ')}.
        </p>
      )}

      {offer.notes && (
        <p className="mt-2 text-sm text-gray-500 dark:text-gray-400 italic">{offer.notes}</p>
      )}

      <div className="mt-4 flex gap-3">
        <button
          onClick={() => answer('accept')}
          disabled={busy}
          className="flex-1 px-5 py-3 rounded-xl bg-blue-600 text-white font-semibold hover:bg-blue-700 disabled:opacity-50"
        >
          Take this shift
        </button>
        <button
          onClick={() => answer('decline')}
          disabled={busy}
          className="px-5 py-3 rounded-xl bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 font-semibold hover:bg-gray-50 dark:hover:bg-gray-700 disabled:opacity-50"
        >
          Not me
        </button>
      </div>

      {error && <p className="mt-3 text-sm text-red-600 dark:text-red-400">{error}</p>}
    </div>
  );
}

function MyOffersPage() {
  const { data: offers = [], isPending, error } = useMyOffers();
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="max-w-3xl mx-auto px-4 pt-24 pb-12">
      <div className="flex items-center gap-3 mb-2">
        <Hand className="w-7 h-7 text-blue-600" />
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Shifts Going Spare</h1>
      </div>
      <p className="mb-6 text-sm text-gray-500 dark:text-gray-400">
        Shifts you have been offered because you are free and a good fit. First to take one gets it.
      </p>

      {error && <p className="mb-4 text-red-600">{error.message}</p>}

      {isPending && (
        <div className="space-y-3">
          <OfferSkeleton />
          <OfferSkeleton />
        </div>
      )}

      {!isPending && !error && offers.length === 0 && (
        <div className="rounded-xl border border-gray-200 dark:border-gray-700 p-8 text-center text-gray-500">
          Nothing on offer right now. We will let you know when a shift needs covering.
        </div>
      )}

      <div className="space-y-3">
        {offers.map((offer) => (
          <OfferCard key={offer._id} offer={offer} now={now} />
        ))}
      </div>
    </div>
  );
}

export default MyOffersPage;
