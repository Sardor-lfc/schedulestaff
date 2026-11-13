import { Check, X } from 'lucide-react';
import { CalendarEvent } from '../context/GlobalContext';

// a tick when the person said yes, a cross when they said no. nothing while
// they haven't answered, which is most shifts.
export function confirmationMark(event: CalendarEvent) {
  if (event.confirmation === 'confirmed') {
    return <Check className="w-3 h-3 shrink-0 text-green-500" aria-label="Confirmed" />;
  }
  if (event.confirmation === 'declined') {
    return <X className="w-3 h-3 shrink-0 text-red-500" aria-label="Declined" />;
  }
  return null;
}
