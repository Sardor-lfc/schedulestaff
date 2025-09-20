const mongoose = require('mongoose');
const { Schema, model } = mongoose;

const shiftTemplateSchema = new Schema({
  name: { type: String, required: true },
  time: { type: String, required: true }, // Start time
  timeEnd: { type: String, required: true }, // End time
  defaultEmployee: { type: String, default: '' },
  defaultCompany: { type: String, default: '' },
  description: { type: String, default: '' },
  tags: [{ type: String }],
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true }, // User scoping

  // Template settings
  isActive: { type: Boolean, default: true },
  category: { type: String, default: 'general' }
}, {
  timestamps: true
});

// Indexes for better query performance
shiftTemplateSchema.index({ userId: 1, name: 1 });
shiftTemplateSchema.index({ userId: 1, isActive: 1 });

module.exports = model('ShiftTemplate', shiftTemplateSchema);