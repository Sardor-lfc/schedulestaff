const mongoose = require('mongoose');
const { Schema, model } = mongoose;

const leaveSchema = new Schema({
  employeeId: { type: Schema.Types.ObjectId, ref: 'Employee', required: true },
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  startDate: { type: Date },
  endDate: { type: Date },
  type: { type: String },
  description: String,
  annualAllowance: { type: Number, default: 0 },
  usedDays: { type: Number, default: 0 },
  status: {
    type: String,
    enum: ['pending', 'approved', 'rejected'],
    default: 'pending'
  },
  approvedBy: { type: Schema.Types.ObjectId, ref: 'Employee' },
  approvedAt: { type: Date },
  rejectionReason: { type: String }
}, {
  timestamps: true
});

leaveSchema.index({ userId: 1, status: 1 });
leaveSchema.index({ userId: 1, employeeId: 1 });

module.exports = model('Leave', leaveSchema);
