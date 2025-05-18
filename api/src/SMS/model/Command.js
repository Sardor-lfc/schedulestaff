const mongoose = require('mongoose');

const commandSchema = new mongoose.Schema({
  from: {
    type: String,
    required: true
  },
  message: {
    type: String,
    required: true
  },
  action: {
    type: mongoose.Schema.Types.Mixed,
    required: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

const Command = mongoose.model('Command', commandSchema);

module.exports = Command; 