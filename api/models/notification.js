const mongoose = require('mongoose');
const { Schema, model } = mongoose;

// in-app feed items. relatedId points back at whatever triggered it (an
// employee, a leave request) so the UI can link through.
const notificationSchema = new Schema({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  type: {
    type: String,
    enum: ['birthday', 'contract_expiry', 'credential_expiry', 'leave_request', 'shift_comment', 'shift_approval', 'availability_request', 'shift_offer', 'schedule_published', 'shift_confirmation', 'coverage_alert', 'system'],
    default: 'system'
  },
  title: { type: String, required: true },
  message: { type: String, default: '' },
  relatedType: { type: String },
  relatedId: { type: Schema.Types.ObjectId },
  read: { type: Boolean, default: false }
}, {
  timestamps: true
});

notificationSchema.index({ userId: 1, read: 1, createdAt: -1 });

module.exports = model('Notification', notificationSchema);
