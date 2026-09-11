import { CalendarEvent } from '../context/GlobalContext';

type Shift = Pick<CalendarEvent, 'publishState'>;

// null once the shift is live, otherwise the word that goes on the chip
export function draftLabel(shift: Shift): string | null {
  if (shift.publishState === 'draft') return 'Draft';
  if (shift.publishState === 'edited') return 'Edited';
  return null;
}

export function draftRing(shift: Shift): string {
  if (shift.publishState === 'draft') return 'ring-2 ring-dashed ring-amber-400 dark:ring-amber-500';
  if (shift.publishState === 'edited') return 'ring-2 ring-amber-400 dark:ring-amber-500';
  return '';
}
