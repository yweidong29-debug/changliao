const jwt = require('jsonwebtoken');
const User = require('../models/User');

function initSocket(io) {
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth?.token;
      if (!token) return next(new Error('未认证'));
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const user = await User.findById(decoded.userId);
      if (!user) return next(new Error('用户不存在'));
      socket.userId = user._id.toString();
      socket.user = user;
      next();
    } catch {
      next(new Error('认证失败'));
    }
  });

  io.on('connection', (socket) => {
    socket.join(`user:${socket.userId}`);

    socket.on('joinRoom', ({ convId }) => {
      if (convId) socket.join(`conv:${convId}`);
    });

    socket.on('leaveRoom', ({ convId }) => {
      if (convId) socket.leave(`conv:${convId}`);
    });

    // Socket 仅转发，不写数据库
    socket.on('sendMessage', (payload) => {
      // 客户端应通过 HTTP API 发送消息，此事件仅作兼容提示
      socket.emit('error', { message: '请通过 HTTP API 发送消息' });
    });

    socket.on('groupMessage', (payload) => {
      socket.emit('error', { message: '请通过 HTTP API 发送群消息' });
    });

    socket.on('disconnect', () => {});
  });
}

module.exports = { initSocket };
