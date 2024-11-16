const mongoose = require('mongoose')
const UserSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true },
  password: { type: String },
  fullName: { type: String, required: true },
  googleId: { type: String },
  appleId: { type: String },
  authProvider: { type: String, enum: ['local', 'google', 'apple', 'guest'] },
  isGuest: { type: Boolean, default: false },
  email: { type: String },
  profilePicture: { type: String },
  createdAt: { type: Date, default: Date.now }
})

UserSchema.methods.toJSON = function() {
  const obj = this.toObject();
  delete obj.password;
  return obj;
};

module.exports = mongoose.model('User', UserSchema)
