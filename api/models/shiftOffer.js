const mongoose = require('mongoose');
const { Schema, model } = mongoose;

const shiftOfferSchema = new Schema({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  swapRequestId: { type: Schema.Types.ObjectId, ref: 'SwapRequest', required: true },
  shiftId: { type: Schema.Types.ObjectId, ref: 'Shift', required: true },

  employeeId: { type: Schema.Types.ObjectId, ref: 'Employee', required: true },
  employeeName: { type: String, required: true },

  kind: { type: String, enum: ['swap', 'open'], default: 'open' },
  date: { type: String, required: true },
  time: { type: String, required: true },
  timeEnd: { type: String, required: true },
  company: { type: String, default: '' },
  position: { type: String, default: '' },
  notes: { type: String, default: '' },

  tier: { type: Number, required: true },
  score: { type: Number, default: 0 },
  reasons: { type: [String], default: [] },

  status: {
    type: String,
    enum: ['sent', 'accepted', 'declined', 'expired', 'withdrawn'],
    default: 'sent'
  },

  sentAt: { type: Date, default: Date.now },
  expiresAt: { type: Date, required: true },
  respondedAt: { type: Date, default: null }
}, {
  timestamps: true
});

shiftOfferSchema.index({ userId: 1, status: 1 });
shiftOfferSchema.index({ employeeId: 1, status: 1, expiresAt: -1 });
shiftOfferSchema.index({ swapRequestId: 1, tier: 1 });
shiftOfferSchema.index({ status: 1, expiresAt: 1 });

module.exports = model('ShiftOffer', shiftOfferSchema);
