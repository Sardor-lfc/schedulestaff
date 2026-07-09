const mongoose = require('mongoose');
const { Schema } = mongoose;

const messageSchema = new Schema({
  roomId: {
    type: String,
    required: true,
    index: true,
  },
  senderId: {
    type: String,
    required: true,
  },
  // copied in when sending so the UI can show a name, not an id.
  // old messages may not have these.
  senderName: {
    type: String,
    default: '',
  },
  senderRole: {
    type: String,
    default: '',
  },
  text: {
    type: String,
    required: true,
    maxlength: 5000,
  },
  createdAt: {
    type: Date,
    default: Date.now,
    index: true,
  },
});

// Compound index to optimize queries that filter by room and sort by time
messageSchema.index({ roomId: 1, createdAt: -1 });

const Message = mongoose.model('Message', messageSchema);
module.exports = Message;
