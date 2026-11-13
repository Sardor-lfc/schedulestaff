const MINUTES_IN_DAY = 24 * 60;

function timeToMinutes(timeString) {
  const [hours, minutes] = timeString.split(':').map(Number);
  return hours * 60 + minutes;
}

function minutesOrNull(timeString) {
  if (!timeString || !timeString.includes(':')) return null;
  return timeToMinutes(timeString);
}

function minutesToTime(minutes) {
  const clamped = Math.max(0, Math.round(minutes));
  const h = Math.floor(clamped / 60) % 24;
  const m = clamped % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

function minutesBetween(from, to) {
  if (!from || !to) return 0;

  const start = timeToMinutes(from);
  const end = timeToMinutes(to);

  if (end === start) return 0;
  if (end > start) return end - start;

  return end + MINUTES_IN_DAY - start;
}

function spanHours(from, to) {
  return minutesBetween(from, to) / 60;
}

function dayNumber(dateString) {
  const [year, month, day] = dateString.split('-').map(Number);
  return Math.floor(Date.UTC(year, month - 1, day) / 86400000);
}

function shiftSpan(shift) {
  const start = dayNumber(shift.date) * MINUTES_IN_DAY + timeToMinutes(shift.time);
  return { start, end: start + minutesBetween(shift.time, shift.timeEnd) };
}

function shiftEndsAt(shift) {
  const start = new Date(`${shift.date}T${shift.time}`).getTime();
  return new Date(start + minutesBetween(shift.time, shift.timeEnd) * 60 * 1000);
}

function nowParts(timezone = '') {
  const now = new Date();

  if (timezone) {
    const parts = new Intl.DateTimeFormat('en-GB', {
      timeZone: timezone,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      hourCycle: 'h23'
    }).formatToParts(now);

    const get = (type) => parts.find((part) => part.type === type).value;
    return { date: `${get('year')}-${get('month')}-${get('day')}`, time: `${get('hour')}:${get('minute')}` };
  }

  const date = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
  const time = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
  return { date, time };
}

module.exports = {
  MINUTES_IN_DAY,
  timeToMinutes,
  minutesOrNull,
  nowParts,
  minutesToTime,
  minutesBetween,
  spanHours,
  shiftSpan,
  shiftEndsAt
};
