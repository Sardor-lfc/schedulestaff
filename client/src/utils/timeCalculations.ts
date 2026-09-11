const MINUTES_IN_DAY = 24 * 60;

const toMinutes = (time: string): number => {
  const [hour, minute] = time.split(':').map(Number);
  return hour * 60 + minute;
};


export const calculateHoursBetweenTimes = (startTime: string, endTime: string): number => {
  if (!startTime || !endTime) return 0;

  const start = toMinutes(startTime);
  const end = toMinutes(endTime);
  if (end === start) return 0;

  const minutes = end > start ? end - start : end + MINUTES_IN_DAY - start;
  return Math.round((minutes / 60) * 100) / 100; // Round to 2 decimal places
};
