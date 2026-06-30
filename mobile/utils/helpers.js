export function getMsgId(msg) {
  return String(msg._id || msg.id || '');
}

export function appendMessage(list, msg) {
  const id = getMsgId(msg);
  if (id && list.some((m) => getMsgId(m) === id)) return list;
  return [...list, msg];
}

export function formatLastMessage(lastMessage) {
  if (!lastMessage?.content) return '暂无消息';
  if (lastMessage.type === 'image') return '[图片]';
  return lastMessage.content;
}

export function resolveImageUrl(url) {
  if (!url) return '';
  if (url.startsWith('http') || url.startsWith('file://')) return url;
  const { SERVER_BASE } = require('../constants/theme');
  return `${SERVER_BASE}${url.startsWith('/') ? '' : '/'}${url}`;
}

export function sameUserId(a, b) {
  if (!a || !b) return false;
  return String(a) === String(b);
}
