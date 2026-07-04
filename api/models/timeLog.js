const mongoose = require('mongoose');
const { Schema, model } = mongoose;

// an actual worked time entry, separate from the scheduled shift. clockOut is
// null while the person is still on the clock. we match employees by name to
// stay consistent with how shifts store them (shift.title).
const timeLogSchema = new Schema({
  employeeName: { type: String, required: true },
  employeeEmail: { type: String, default: '' },
  date: { type: String, required: true }, // YYYY-MM-DD
  clockIn: { type: String, required: true }, // HH:mm
  clockOut: { type: String, default: null }, // HH:mm, null while still clocked in
  notes: { type: String, default: '' },
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
}, {
  timestamps: true
});

timeLogSchema.index({ userId: 1, date: 1 });
timeLogSchema.index({ userId: 1, employeeName: 1 });

module.exports = model('TimeLog', timeLogSchema);
