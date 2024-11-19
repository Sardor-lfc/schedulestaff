const mongoose = require('mongoose')
const UserSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true },
  password: { type: String },
  fullName: { type: String },
  email: { type: String },
  googleId: { type: String },
  githubId: { type: String },
  profilePicture: { type: String },
  authProvider: { type: String, enum: ['local', 'google', 'github'] },
  githubUsername: String,
  githubProfile: String,
  githubAccessToken: String
}, {
  timestamps: true
})

UserSchema.methods.toJSON = function() {
  const obj = this.toObject();
  delete obj.password;
  return obj;
};

module.exports = mongoose.model('User', UserSchema)
