// convert "09:00" to total minutes (540) for overlap checks
function timeToMinutes(timeString) {
  const [hours, minutes] = timeString.split(':').map(Number);
  return hours * 60 + minutes;
}

// the other way round: 540 back to "09:00"
function minutesToTime(minutes) {
  const clamped = Math.max(0, Math.round(minutes));
  const h = Math.floor(clamped / 60) % 24;
  const m = clamped % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

// minutes between two HH:mm times. never negative, so a clock out that landed
// before the clock in (crossed midnight, bad manual entry) reads as 0.
function minutesBetween(from, to) {
  if (!from || !to) return 0;
  const diff = timeToMinutes(to) - timeToMinutes(from);
  return diff > 0 ? diff : 0;
}

module.exports = { timeToMinutes, minutesToTime, minutesBetween };
