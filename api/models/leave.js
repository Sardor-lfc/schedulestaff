const mongoose = require('mongoose');
const { Schema, model } = mongoose;

const leaveSchema = new Schema({
  employeeId: { type: Schema.Types.ObjectId, ref: 'Employee', required: true },
  startDate: { type: Date },
  endDate: { type: Date },
  type: { type: String },
  description: String,
  annualAllowance: { type: Number, default: 0 },
  usedDays: { type: Number, default: 0 }
}, {
  timestamps: true
});

module.exports = model('Leave', leaveSchema); 