// convert "09:00" to total minutes (540) for overlap checks
function timeToMinutes(timeString) {
  const [hours, minutes] = timeString.split(':').map(Number);
  return hours * 60 + minutes;
}

module.exports = { timeToMinutes };
