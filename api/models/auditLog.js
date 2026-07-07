const mongoose = require('mongoose');
const { Schema, model } = mongoose;

// field-level before/after so the UI can show "salary 3000 -> 3500".
// Mixed because a value might be a number, string or date.
const changeSchema = new Schema({
  field: String,
  from: Schema.Types.Mixed,
  to: Schema.Types.Mixed
}, { _id: false });

const auditLogSchema = new Schema({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  actorId: { type: Schema.Types.ObjectId, ref: 'User' },
  actorName: { type: String, default: 'Unknown' },
  action: { type: String, required: true }, // e.g. 'salary.update'
  entityType: { type: String },
  entityId: { type: Schema.Types.ObjectId },
  entityName: { type: String },             // usually the employee name
  changes: [changeSchema],
  summary: { type: String },
  ipAddress: { type: String, default: 'unknown' }
}, {
  timestamps: true
});

auditLogSchema.index({ userId: 1, createdAt: -1 });
auditLogSchema.index({ userId: 1, entityType: 1, entityId: 1 });

module.exports = model('AuditLog', auditLogSchema);
