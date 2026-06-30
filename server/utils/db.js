const mongoose = require('mongoose');

let memoryServer = null;

async function connectDB() {
  const useMemory =
    process.env.USE_MEMORY_DB === 'true' ||
    process.env.MONGODB_URI === 'memory';

  if (useMemory) {
    const { MongoMemoryServer } = require('mongodb-memory-server');
    memoryServer = await MongoMemoryServer.create();
    const uri = memoryServer.getUri('im_app');
    await mongoose.connect(uri);
    console.log('MongoDB connected (内存模式，无需安装 MongoDB)');
    console.log('提示：重启服务后数据会清空，会自动重新创建测试账号');
    return { mode: 'memory' };
  }

  const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/im_app';
  try {
    await mongoose.connect(uri);
    console.log('MongoDB connected (持久化):', uri.replace(/\/\/.*@/, '//***@'));
    return { mode: 'remote' };
  } catch (err) {
    console.error('MongoDB 连接失败:', err.message);
    console.error('请确认 MongoDB 已启动。可使用 docker compose up -d 启动本地 MongoDB');
    throw err;
  }
}

async function disconnectDB() {
  await mongoose.disconnect();
  if (memoryServer) {
    await memoryServer.stop();
    memoryServer = null;
  }
}

module.exports = { connectDB, disconnectDB };
