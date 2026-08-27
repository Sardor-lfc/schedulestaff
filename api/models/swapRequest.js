const mongoose = require('mongoose');
const { Schema, model } = mongoose;

// snapshot of suggestions taken when the swap opens. /refresh re-runs it.
const candidateSchema = new Schema({
  employeeId: { type: Schema.Types.ObjectId, ref: 'Employee' },
  name: String,
  score: Number,
  reasons: [String]
}, { _id: false });

//   open - a manager posted a shift nobody is on, so requestedByName is empty
//          (services/openShifts.js).
const swapRequestSchema = new Schema({
  kind: { type: String, enum: ['swap', 'open'], default: 'swap' },

  shiftId: { type: Schema.Types.ObjectId, ref: 'Shift', required: true },

  requestedById: { type: Schema.Types.ObjectId, ref: 'Employee' },
  requestedByName: { type: String, default: '' },

  // shift snapshot, so it still reads right after the shift moves
  date: { type: String, required: true },
  time: { type: String, required: true },
  timeEnd: { type: String, required: true },
  position: { type: String },
  reason: { type: String, default: '' },

  candidates: [candidateSchema],

  status: {
    type: String,
    enum: ['open', 'claimed', 'filled', 'cancelled'],
    default: 'open'
  },

  // set when someone claims it over SMS (TAKE), before the manager confirms
  claimedById: { type: Schema.Types.ObjectId, ref: 'Employee' },
  claimedByName: { type: String },

  filledByName: { type: String },

  offersExhaustedAt: { type: Date, default: null },

  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true }
}, {
  timestamps: true
});

swapRequestSchema.index({ userId: 1, status: 1, date: 1 });

module.exports = model('SwapRequest', swapRequestSchema);
