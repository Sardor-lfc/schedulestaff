const mongoose = require('mongoose');
const { Schema, model } = mongoose;

const publishedVersionSchema = new Schema({
  date: { type: String, default: '' },
  time: { type: String, default: '' },
  timeEnd: { type: String, default: '' },
  title: { type: String, default: '' },
  company: { type: String, default: '' },
  position: { type: String, default: '' },
  locationName: { type: String, default: '' }
}, { _id: false });

const shiftSchema = new Schema({
  // nobody is on an open shift yet, so it has no employee to name until someone
  // takes it. see services/openShifts.js.
  isOpen: { type: Boolean, default: false },

  title: { type: String, required: function() { return !this.isOpen; }, default: '' }, // Employee name

  employeeId: { type: Schema.Types.ObjectId, ref: 'Employee', default: null },
  time: { type: String, required: true }, // Start time
  timeEnd: { type: String, required: true }, // End time
  date: { type: String, required: true }, // YYYY-MM-DD format
  day: { type: Number, required: true }, // Day value for calendar
  email: { type: String, required: function() { return !this.isOpen; }, default: '' }, // Employee email
  company: { type: String, required: true }, // Company name

  // what the shift needs, e.g. "Barista". used to rank who could take an open one.
  position: { type: String, default: '' },

  locationId: { type: Schema.Types.ObjectId, default: null },
  locationName: { type: String, default: '' },
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true }, // User scoping

  // Additional fields from the frontend interface
  isRecurring: { type: Boolean, default: false },
  recurringPattern: {
    type: String,
    enum: ['daily', 'weekly', 'monthly'],
    required: function() { return this.isRecurring; }
  },
  recurringEndDate: {
    type: String,
    required: function() { return this.isRecurring; }
  },
  parentRecurringId: { type: String },
  templateId: { type: String },
  priority: {
    type: String,
    enum: ['low', 'medium', 'high'],
    default: 'medium'
  },
  notes: { type: String, default: '' },

  // Status tracking
  status: {
    type: String,
    enum: ['scheduled', 'in_progress', 'completed', 'cancelled'],
    default: 'scheduled'
  },

  // set once we've texted/emailed the employee a reminder for this shift,
  // so the reminder job doesn't pester them again
  reminderSentAt: { type: Date },

  // employee's reply to the reminder (YES/NO over SMS)
  confirmation: {
    type: String,
    enum: ['pending', 'confirmed', 'declined'],
    default: 'pending'
  },

  // flags an open swap on this shift. set/cleared in services/swaps.js
  swapRequested: { type: Boolean, default: false },

  // sign-off on a worked shift. stays 'pending' until a manager decides.
  approvalStatus: {
    type: String,
    enum: ['pending', 'approved', 'rejected'],
    default: 'pending'
  },
  reviewedBy: { type: String },   // name of the manager/admin who decided
  reviewedAt: { type: Date },
  reviewNote: { type: String },   // optional reason, mainly used when rejecting

  publishedAt: { type: Date, default: null },
  publishedVersion: { type: publishedVersionSchema, default: null }
}, {
  timestamps: true
});

// Indexes for better query performance
shiftSchema.index({ userId: 1, date: 1 });
shiftSchema.index({ userId: 1, title: 1 }); // For employee-based queries
shiftSchema.index({ userId: 1, employeeId: 1, date: 1 });
shiftSchema.index({ userId: 1, company: 1 }); // For company-based queries
shiftSchema.index({ userId: 1, date: 1, status: 1 });
shiftSchema.index({ userId: 1, publishedAt: 1, date: 1 });
shiftSchema.index({ userId: 1, title: 1, publishedAt: 1, date: 1 });

module.exports = model('Shift', shiftSchema);