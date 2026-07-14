const mongoose = require('mongoose');
const { Schema, model } = mongoose;

// an employee saying "i can work this day". not a shift yet - a manager approves
// it first, and only then do we create the Shift.
//
// one doc per date, so "im free mon, tue, wed" is three docs sharing a batchId.
const availabilityRequestSchema = new Schema({
  // copied off the Employee we matched by phone, never parsed from the message
  employeeId: { type: Schema.Types.ObjectId, ref: 'Employee', required: true },
  employeeName: { type: String, required: true },
  employeeEmail: { type: String, default: '' },
  company: { type: String, default: '' },

  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true }, // User scoping

  date: { type: String, required: true },      // YYYY-MM-DD
  startTime: { type: String, required: true }, // HH:mm
  endTime: { type: String, required: true },   // HH:mm

  batchId: { type: String, required: true, index: true },

  status: {
    type: String,
    enum: ['pending', 'approved', 'rejected'],
    default: 'pending'
  },

  // not the same thing as Shift.approvalStatus. that one signs off a shift after
  // it's worked. this one is permission to work it at all.
  reviewedBy: { type: String },
  reviewedAt: { type: Date },
  reviewNote: { type: String, default: '' },

  shiftId: { type: Schema.Types.ObjectId, ref: 'Shift' }, // set once approved

  source: { type: String, enum: ['sms', 'web'], default: 'sms' },
  sourcePhone: { type: String, default: '' },
  rawMessage: { type: String, default: '' }
}, {
  timestamps: true
});

availabilityRequestSchema.index({ userId: 1, status: 1, date: 1 }); // manager queue

// not unique: a rejected request shouldnt stop them asking again, so the
// duplicate check looks for a pending one in code instead
availabilityRequestSchema.index({ userId: 1, employeeId: 1, date: 1 });

module.exports = model('AvailabilityRequest', availabilityRequestSchema);
