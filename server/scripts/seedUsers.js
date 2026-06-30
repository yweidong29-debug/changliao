const bcrypt = require('bcryptjs');
const User = require('../models/User');

async function seedUsers() {
  const adminPhone = '13800000000';
  let admin = await User.findOne({ phone: adminPhone });
  if (!admin) {
    const hashed = await bcrypt.hash('admin123', 10);
    admin = await User.create({
      phone: adminPhone,
      password: hashed,
      nickname: '管理员',
      role: 'admin',
      avatar: '',
    });
    console.log('测试账号 - 管理员:', adminPhone, '/ admin123');
  }

  const testPhone = '13900000001';
  let testUser = await User.findOne({ phone: testPhone });
  if (!testUser) {
    const hashed = await bcrypt.hash('123456', 10);
    testUser = await User.create({
      phone: testPhone,
      password: hashed,
      nickname: '测试用户',
      role: 'user',
    });
    console.log('测试账号 - 普通用户:', testPhone, '/ 123456');
  }
}

module.exports = { seedUsers };
