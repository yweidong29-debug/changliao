function validatePhone(phone) {
  if (!phone || !/^1\d{10}$/.test(phone)) {
    throw new Error('请输入正确的11位手机号');
  }
}

function validatePassword(password) {
  if (!password || password.length < 6) {
    throw new Error('密码至少6位');
  }
  if (password.length > 32) {
    throw new Error('密码不超过32位');
  }
}

module.exports = { validatePhone, validatePassword };
