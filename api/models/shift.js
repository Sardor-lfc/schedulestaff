const mongoose = require('mongoose');
const { Schema, model } = mongoose;

const shiftSchema = new Schema({
  title: { type: String, required: true }, // Employee name
  time: { type: String, required: true }, // Start time
  timeEnd: { type: String, required: true }, // End time
  date: { type: String, required: true }, // YYYY-MM-DD format
  day: { type: Number, required: true }, // Day value for calendar
  email: { type: String, required: true }, // Employee email
  company: { type: String, required: true }, // Company name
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
  }
}, {
  timestamps: true
});

// Indexes for better query performance
shiftSchema.index({ userId: 1, date: 1 });
shiftSchema.index({ userId: 1, title: 1 }); // For employee-based queries
shiftSchema.index({ userId: 1, company: 1 }); // For company-based queries

module.exports = model('Shift', shiftSchema);