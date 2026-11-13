import { CalendarEvent } from '../context/GlobalContext';


const TYPE = 'application/x-shift-id';

export function startShiftDrag(e: React.DragEvent, shift: CalendarEvent) {
  e.dataTransfer.setData(TYPE, String(shift.id));
  e.dataTransfer.effectAllowed = 'move';
}

export function isShiftDrag(e: React.DragEvent) {
  return Array.from(e.dataTransfer.types).includes(TYPE);
}

export function droppedShiftId(e: React.DragEvent) {
  return e.dataTransfer.getData(TYPE);
}

// "09:30" + 90 -> "11:00", wrapping past midnight the same way the server does
export function addMinutes(time: string, minutes: number) {
  const [h, m] = time.split(':').map(Number);
  const total = (((h * 60 + m + minutes) % 1440) + 1440) % 1440;
  return `${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`;
}

export function durationMinutes(shift: { time: string; timeEnd: string }) {
  const [sh, sm] = shift.time.split(':').map(Number);
  const [eh, em] = shift.timeEnd.split(':').map(Number);
  const diff = eh * 60 + em - (sh * 60 + sm);
  return diff > 0 ? diff : diff + 1440;
}
