const mongoose = require('mongoose');

const memberRoleSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    role: { type: String, enum: ['owner', 'admin', 'member'], default: 'member' },
    status: { type: String, enum: ['pending', 'active'], default: 'pending' },
  },
  { _id: false }
);

const groupSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    avatar: { type: String, default: '' },
    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    members: [memberRoleSchema],
    mutedUsers: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    muteAll: { type: Boolean, default: false },
    announcement: { type: String, default: '' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Group', groupSchema);
