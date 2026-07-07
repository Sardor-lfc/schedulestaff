const mongoose = require('mongoose');
const { Schema, model } = mongoose;

// one row per pay change: what it was, what it became, and why.
const salaryChangeSchema = new Schema({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  employeeId: { type: Schema.Types.ObjectId, ref: 'Employee', required: true },
  employeeName: { type: String },
  field: { type: String, enum: ['salary', 'hourlyRate'], required: true },
  oldValue: { type: Number, default: 0 },
  newValue: { type: Number, default: 0 },
  reason: { type: String, default: '' },
  source: { type: String, enum: ['manual', 'promotion'], default: 'manual' },
  effectiveDate: { type: Date, default: Date.now },
  changedByName: { type: String, default: 'Unknown' }
}, {
  timestamps: true
});

salaryChangeSchema.index({ userId: 1, employeeId: 1, createdAt: -1 });

module.exports = model('SalaryChange', salaryChangeSchema);
