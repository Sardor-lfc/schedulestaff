const mongoose = require('mongoose');
const { Schema, model } = mongoose;

// comments on one shift. isIssue flags a problem for the manager to resolve.
const shiftCommentSchema = new Schema({
  shiftId: { type: Schema.Types.ObjectId, ref: 'Shift', required: true, index: true },

  // the account that owns the shift. we scope everything to it.
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },

  // who wrote it. name and role are copied in so the UI doesn't look them up.
  authorId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  authorName: { type: String, default: '' },
  authorRole: { type: String, default: '' },

  text: { type: String, required: true, maxlength: 2000 },

  // people @mentioned here
  mentions: [{ type: Schema.Types.ObjectId, ref: 'User' }],

  isIssue: { type: Boolean, default: false },
  resolved: { type: Boolean, default: false },
  resolvedAt: { type: Date },
  resolvedBy: { type: Schema.Types.ObjectId, ref: 'User' },
}, {
  timestamps: true
});

shiftCommentSchema.index({ shiftId: 1, createdAt: 1 });

module.exports = model('ShiftComment', shiftCommentSchema);
