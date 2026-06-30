const bcrypt = require('bcryptjs');
const svgCaptcha = require('svg-captcha');
const { v4: uuidv4 } = require('uuid');
const User = require('../models/User');
const { setCaptcha, verifyCaptcha } = require('../utils/captchaStore');
const { signToken } = require('../middleware/auth');
const { validatePhone, validatePassword } = require('../utils/validate');

async function generateCaptcha() {
  const captcha = svgCaptcha.create({
    size: 4,
    ignoreChars: '0oO1ilI',
    noise: 2,
    color: true,
    background: '#f0f0f0',
  });
  const id = uuidv4();
  setCaptcha(id, captcha.text);
  return { id, svg: captcha.data };
}

async function register({ phone, password, nickname, captchaId, captchaText }) {
  validatePhone(phone);
  validatePassword(password);
  if (!verifyCaptcha(captchaId, captchaText)) {
    throw new Error('验证码错误');
  }
  const exists = await User.findOne({ phone });
  if (exists) throw new Error('手机号已注册');
  const hashed = await bcrypt.hash(password, 10);
  const user = await User.create({
    phone,
    password: hashed,
    nickname: nickname || `用户${phone.slice(-4)}`,
    role: 'user',
  });
  const token = signToken(user._id);
  return { user: user.toSafeJSON(), token };
}

async function login({ phone, password }) {
  validatePhone(phone);
  validatePassword(password);
  const user = await User.findOne({ phone });
  if (!user) throw new Error('用户不存在');
  const ok = await bcrypt.compare(password, user.password);
  if (!ok) throw new Error('密码错误');
  const token = signToken(user._id);
  return { user: user.toSafeJSON(), token };
}

async function updateProfile(userId, { nickname, avatar }) {
  const update = {};
  if (nickname) update.nickname = nickname;
  if (avatar !== undefined) update.avatar = avatar;
  const user = await User.findByIdAndUpdate(userId, update, { new: true });
  return user.toSafeJSON();
}

async function changePassword(userId, { oldPassword, newPassword }) {
  validatePassword(newPassword);
  const user = await User.findById(userId);
  if (!user) throw new Error('用户不存在');
  const ok = await bcrypt.compare(oldPassword, user.password);
  if (!ok) throw new Error('原密码错误');
  user.password = await bcrypt.hash(newPassword, 10);
  await user.save();
  return { success: true };
}

module.exports = { generateCaptcha, register, login, updateProfile, changePassword };
