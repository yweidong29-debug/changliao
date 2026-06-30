import { io } from 'socket.io-client';
import { SOCKET_URL } from '../constants/theme';

let socket = null;
let currentToken = null;

export function connectSocket(token) {
  currentToken = token;
  if (socket?.connected) {
    if (socket.auth?.token !== token) {
      socket.disconnect();
      socket = null;
    } else {
      return socket;
    }
  }

  socket = io(SOCKET_URL, {
    auth: { token },
    transports: ['websocket'],
    reconnection: true,
    reconnectionAttempts: 10,
    reconnectionDelay: 2000,
  });

  socket.on('connect', () => console.log('Socket connected'));
  socket.on('disconnect', () => console.log('Socket disconnected'));
  socket.on('connect_error', (err) => console.warn('Socket error:', err.message));

  return socket;
}

export function getSocket() {
  return socket;
}

export function disconnectSocket() {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
  currentToken = null;
}

export function joinRoom(convId) {
  if (!socket?.connected && currentToken) connectSocket(currentToken);
  socket?.emit('joinRoom', { convId });
}

export function leaveRoom(convId) {
  socket?.emit('leaveRoom', { convId });
}

export function onReceiveMessage(callback) {
  if (!socket?.connected && currentToken) connectSocket(currentToken);
  socket?.on('receiveMessage', callback);
  return () => socket?.off('receiveMessage', callback);
}

export function onGroupUpdated(callback) {
  if (!socket?.connected && currentToken) connectSocket(currentToken);
  socket?.on('groupUpdated', callback);
  return () => socket?.off('groupUpdated', callback);
}
