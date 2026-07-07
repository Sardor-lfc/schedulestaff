const mongoose = require('mongoose');
const { Schema, model } = mongoose;

// one checklist task. completedAt records when it was ticked off.
const itemSchema = new Schema({
  title: { type: String, required: true },
  category: { type: String, default: 'General' },
  done: { type: Boolean, default: false },
  completedAt: { type: Date, default: null }
}, { _id: false });

const onboardingSchema = new Schema({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  employeeId: { type: Schema.Types.ObjectId, ref: 'Employee', required: true },
  employeeName: { type: String },
  items: [itemSchema]
}, {
  timestamps: true
});

// one checklist per employee per account
onboardingSchema.index({ userId: 1, employeeId: 1 }, { unique: true });

module.exports = model('Onboarding', onboardingSchema);
