import dayjs from 'dayjs';
import { SlotTemplate, Slot } from './types';

export const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

// walks every day in the range and, for the weekdays the manager picked, emits
// one slot per staff member each template asks for. this flat list is what the
// autofill endpoint scores.
export function buildSlots(
  startDate: string,
  endDate: string,
  selectedDays: number[],
  templates: SlotTemplate[]
): Slot[] {
  const slots: Slot[] = [];
  let cursor = dayjs(startDate);
  const end = dayjs(endDate);

  while (cursor.isSame(end) || cursor.isBefore(end)) {
    if (selectedDays.includes(cursor.day())) {
      const date = cursor.format('YYYY-MM-DD');
      templates.forEach(t => {
        const count = Math.max(1, t.staff || 1);
        for (let i = 0; i < count; i++) {
          slots.push({
            date,
            time: t.time,
            timeEnd: t.timeEnd,
            position: t.position.trim() || undefined
          });
        }
      });
    }
    cursor = cursor.add(1, 'day');
  }

  return slots;
}
