const mongoose = require('mongoose');
const { Schema, model } = mongoose;

const credentialSchema = new Schema({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  employeeId: { type: Schema.Types.ObjectId, ref: 'Employee', required: true },
  employeeName: { type: String, default: '' },

  type: { type: String, required: true },
  number: { type: String, default: '' },
  issuer: { type: String, default: '' },
  issuedOn: { type: Date, default: null },
  expiresOn: { type: Date, default: null },

  status: {
    type: String,
    enum: ['active', 'expiring', 'expired'],
    default: 'active'
  },
  source: {
    type: String,
    enum: ['manual', 'ocr'],
    default: 'manual'
  }
}, {
  timestamps: true
});

credentialSchema.index({ userId: 1, expiresOn: 1 });
credentialSchema.index({ userId: 1, employeeId: 1, type: 1 });

module.exports = model('Credential', credentialSchema);
