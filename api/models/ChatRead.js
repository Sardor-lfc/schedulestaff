const mongoose = require('mongoose');
const { Schema, model } = mongoose;

// last time a user opened a room. anything newer counts as unread.
const chatReadSchema = new Schema({
  userId: { type: String, required: true },
  roomId: { type: String, required: true },
  lastReadAt: { type: Date, default: Date.now },
});

chatReadSchema.index({ userId: 1, roomId: 1 }, { unique: true });

module.exports = model('ChatRead', chatReadSchema);
