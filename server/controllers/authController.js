const authService = require('../services/authService');

async function getCaptcha(req, res) {
  try {
    const data = await authService.generateCaptcha();
    res.json(data);
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
}

async function register(req, res) {
  try {
    const data = await authService.register(req.body);
    res.json(data);
  } catch (e) {
    res.status(400).json({ message: e.message });
  }
}

async function login(req, res) {
  try {
    const data = await authService.login(req.body);
    res.json(data);
  } catch (e) {
    res.status(400).json({ message: e.message });
  }
}

async function updateProfile(req, res) {
  try {
    const user = await authService.updateProfile(req.user._id, req.body);
    res.json(user);
  } catch (e) {
    res.status(400).json({ message: e.message });
  }
}

async function getMe(req, res) {
  res.json(req.user.toSafeJSON());
}

async function changePassword(req, res) {
  try {
    await authService.changePassword(req.user._id, req.body);
    res.json({ success: true, message: '密码修改成功' });
  } catch (e) {
    res.status(400).json({ message: e.message });
  }
}

module.exports = { getCaptcha, register, login, updateProfile, getMe, changePassword };
