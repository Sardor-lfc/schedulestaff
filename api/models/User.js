const mongoose = require('mongoose')
const UserSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true },
  password: {
    type: String,
    required: function() {
      return this.authProvider === 'local';
    }
  },
  firstName: { type: String, required: true },
  lastName: { type: String, required: true },
  fullName: { type: String, required: true },
  email: { type: String, required: false, unique: true, sparse: true },
  phone: { type: String, default: '' },
  bio: { type: String, default: '' },
  googleId: { type: String },
  githubId: { type: String },
  profilePicture: { type: String },
  authProvider: {
    type: String,
    enum: ['local', 'google', 'github', 'guest'],
    required: true
  },
  // controls what the user can do. old accounts default to manager.
  role: {
    type: String,
    enum: ['admin', 'manager', 'employee'],
    default: 'manager'
  },
  isGuest: {
    type: Boolean,
    default: false
  },
  guestExpiresAt: {
    type: Date,
    default: function() {
      if (this.authProvider === 'guest') {
        return new Date(Date.now() + 24 * 60 * 60 * 1000);
      }
      return null;
    }
  },
  resetPasswordToken: { type: String },
  resetPasswordExpires: { type: Date },
  theme: {
    type: String,
    enum: ['light', 'dark', 'auto'],
    default: 'light'
  },
  textColor: { type: String, default: '#1e293b' },
  bgColor: { type: String, default: '#ffffff' },
  borderColor: { type: String, default: '#e2e8f0' }
}, {
  timestamps: true
})

UserSchema.methods.toJSON = function() {
  const obj = this.toObject();
  delete obj.password;
  return obj;
};

UserSchema.index({ guestExpiresAt: 1 }, { expireAfterSeconds: 0 });

module.exports = mongoose.model('User', UserSchema)
