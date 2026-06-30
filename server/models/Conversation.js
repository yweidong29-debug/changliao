const mongoose = require('mongoose');

const conversationSchema = new mongoose.Schema(
  {
    type: { type: String, enum: ['private', 'group'], required: true },
    members: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    groupId: { type: mongoose.Schema.Types.ObjectId, ref: 'Group' },
    lastMessage: {
      content: String,
      type: { type: String, default: 'text' },
      from: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
      time: Date,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Conversation', conversationSchema);
