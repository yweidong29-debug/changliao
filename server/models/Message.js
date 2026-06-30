const mongoose = require('mongoose');

const messageSchema = new mongoose.Schema(
  {
    convId: { type: mongoose.Schema.Types.ObjectId, ref: 'Conversation', required: true },
    from: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    content: { type: String, required: true },
    type: { type: String, enum: ['text', 'image'], default: 'text' },
    time: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Message', messageSchema);
