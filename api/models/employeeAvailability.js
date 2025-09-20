const mongoose = require('mongoose');
const { Schema, model } = mongoose;

const employeeAvailabilitySchema = new Schema({
  employeeId: { type: String, required: true }, // Employee identifier
  employeeName: { type: String, required: true }, // Employee name for easy reference
  dayOfWeek: { type: Number, required: true, min: 0, max: 6 }, // 0-6 (Sunday-Saturday)
  startTime: { type: String, required: true },
  endTime: { type: String, required: true },
  isAvailable: { type: Boolean, default: true },
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true }, // User scoping

  // Additional settings
  notes: { type: String, default: '' },
  isRecurring: { type: Boolean, default: true }
}, {
  timestamps: true
});

// Compound index to ensure unique availability per employee per day per user
employeeAvailabilitySchema.index({ userId: 1, employeeId: 1, dayOfWeek: 1 }, { unique: true });
employeeAvailabilitySchema.index({ userId: 1, isAvailable: 1 });

module.exports = model('EmployeeAvailability', employeeAvailabilitySchema);