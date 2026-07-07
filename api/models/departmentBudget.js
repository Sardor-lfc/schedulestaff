const mongoose = require('mongoose');
const { Schema, model } = mongoose;

// a monthly budget per department. actual spend is computed on the fly from
// salaries + logged hours, not stored here, so it stays current.
const departmentBudgetSchema = new Schema({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  department: { type: String, required: true },
  period: { type: String, required: true }, // 'YYYY-MM'
  budgetAmount: { type: Number, default: 0 },
  notes: { type: String, default: '' }
}, {
  timestamps: true
});

// one budget row per department per month per account
departmentBudgetSchema.index({ userId: 1, department: 1, period: 1 }, { unique: true });

module.exports = model('DepartmentBudget', departmentBudgetSchema);
