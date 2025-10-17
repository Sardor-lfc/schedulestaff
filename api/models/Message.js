const mongoose = require('mongoose');
const { Schema } = mongoose;

/**
 * Message Schema
 * MongoDB schema that defines how messages are stored in the database
 */
const messageSchema = new Schema({
  roomId: {
    type: String,
    required: true,
    index: true,        // Index for faster queries when fetching messages by room
  },
  senderId: {
    type: String,
    required: true,
  },
  text: {
    type: String,
    required: true,
    maxlength: 5000,    // Limit message size to prevent abuse
  },
  createdAt: {
    type: Date,
    default: Date.now,  // Auto-populate with current timestamp
    index: true,        // Index for sorting by time
  },
});

// Compound index to optimize queries that filter by room and sort by time
messageSchema.index({ roomId: 1, createdAt: -1 });

/**
 * Export the Message model
 * This model is used to perform CRUD operations on messages
 */
const Message = mongoose.model('Message', messageSchema);
module.exports = Message;
