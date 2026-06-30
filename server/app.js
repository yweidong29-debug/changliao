require('dotenv').config();
const express = require('express');
const http = require('http');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
const { Server } = require('socket.io');
const { connectDB } = require('./utils/db');
const { seedUsers } = require('./scripts/seedUsers');
const { initSocket } = require('./socket');
const chatService = require('./services/chatService');

const authRoutes = require('./routes/auth');
const friendRoutes = require('./routes/friends');
const chatRoutes = require('./routes/chat');
const groupRoutes = require('./routes/groups');
const notificationRoutes = require('./routes/notifications');
const uploadRoutes = require('./routes/upload');

const app = express();
const server = http.createServer(app);

const uploadDir = path.join(__dirname, process.env.UPLOAD_DIR || 'uploads');
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });

const io = new Server(server, {
  cors: { origin: '*', methods: ['GET', 'POST', 'PUT', 'DELETE'] },
});

chatService.setIO(io);
initSocket(io);

app.use(cors());
app.use(express.json());
app.use('/uploads', express.static(uploadDir));

app.get('/api/health', (_, res) => res.json({ status: 'ok' }));

app.use('/api/auth', authRoutes);
app.use('/api/friends', friendRoutes);
app.use('/api/chat', chatRoutes);
app.use('/api/groups', groupRoutes);
app.use('/api/upload', uploadRoutes);
app.use('/api/notifications', notificationRoutes);

const PORT = process.env.PORT || 3000;

async function start() {
  try {
    const { mode } = await connectDB();
    await seedUsers();
    if (mode === 'remote') {
      console.log('真实 MongoDB 模式：数据持久保存');
    }
    server.listen(PORT, '0.0.0.0', () => {
      console.log(`Server running on http://0.0.0.0:${PORT}`);
    });
  } catch (err) {
    console.error('启动失败:', err.message);
    process.exit(1);
  }
}

start();
