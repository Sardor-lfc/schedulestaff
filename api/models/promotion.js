const mongoose = require('mongoose');
const { Schema, model } = mongoose;

// two approvals before it applies: pending -> manager_approved -> approved.
// can be rejected any time before that.
const promotionSchema = new Schema({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  employeeId: { type: Schema.Types.ObjectId, ref: 'Employee', required: true },
  employeeName: { type: String },

  fromPosition: { type: String, default: '' },
  toPosition: { type: String, required: true },
  fromSalary: { type: Number, default: 0 },
  newSalary: { type: Number, default: 0 },
  reason: { type: String, default: '' },

  status: {
    type: String,
    enum: ['pending', 'manager_approved', 'approved', 'rejected'],
    default: 'pending'
  },

  requestedByName: { type: String, default: '' },
  managerApprovedByName: { type: String },
  managerApprovedAt: { type: Date },
  hrApprovedByName: { type: String },
  hrApprovedAt: { type: Date },
  rejectionReason: { type: String },
  rejectedByName: { type: String },
  appliedAt: { type: Date }
}, {
  timestamps: true
});

promotionSchema.index({ userId: 1, createdAt: -1 });

module.exports = model('Promotion', promotionSchema);
