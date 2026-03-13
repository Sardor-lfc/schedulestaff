const mongoose = require('mongoose');
const { Schema, model } = mongoose;

// keeps a log of every SMS that comes in and what we did with it
// useful for debugging and for the admin to see whats happening
const smsBookingSchema = new Schema({
  phoneNumber: { type: String, required: true },
  messageBody: { type: String, required: true },
  direction: {
    type: String,
    enum: ['inbound', 'outbound'],
    default: 'inbound'
  },

  // what we figured out from the message
  parsedCommand: { type: String }, // SHIFT, STATUS, CANCEL, HELP, or UNKNOWN
  parsedDate: { type: String },
  parsedTimeStart: { type: String },
  parsedTimeEnd: { type: String },

  // did we find the employee?
  employeeId: { type: Schema.Types.ObjectId, ref: 'Employee' },
  employeeName: { type: String },

  // the shift we created (if we created one)
  shiftId: { type: Schema.Types.ObjectId, ref: 'Shift' },

  // what happened
  status: {
    type: String,
    enum: ['success', 'failed', 'unknown_number', 'parse_error', 'conflict', 'info'],
    default: 'success'
  },
  responseMessage: { type: String }, // what we texted back
  errorDetails: { type: String },

  // which user/account this belongs to (same scoping as everything else)
  userId: { type: Schema.Types.ObjectId, ref: 'User' }
}, {
  timestamps: true
});

smsBookingSchema.index({ phoneNumber: 1 });
smsBookingSchema.index({ userId: 1, createdAt: -1 });

module.exports = model('SmsBooking', smsBookingSchema);
