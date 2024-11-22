export const calculateHoursBetweenTimes = (startTime: string, endTime: string): number => {
  const [startHour, startMinute] = startTime.split(':').map(Number);
  const [endHour, endMinute] = endTime.split(':').map(Number);
  
  const totalMinutes = (endHour * 60 + endMinute) - (startHour * 60 + startMinute);
  return Math.round((totalMinutes / 60) * 100) / 100; // Round to 2 decimal places
}; 