const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
  {
    nickname: { type: String, required: true, default: '新用户' },
    avatar: { type: String, default: '' },
    phone: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    role: { type: String, enum: ['user', 'admin'], default: 'user' },
  },
  { timestamps: true }
);

userSchema.methods.toSafeJSON = function () {
  return {
    id: this._id,
    nickname: this.nickname,
    avatar: this.avatar,
    phone: this.phone,
    role: this.role,
    createdAt: this.createdAt,
  };
};

module.exports = mongoose.model('User', userSchema);
