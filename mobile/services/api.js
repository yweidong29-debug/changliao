import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_BASE, SERVER_BASE } from '../constants/theme';
import {
  STORAGE_KEYS,
  getStoredAuth,
  persistAuth,
  clearStoredAuth,
} from './storage';

let token = null;

export async function loadToken() {
  token = await AsyncStorage.getItem(STORAGE_KEYS.TOKEN);
  return token;
}

export async function saveToken(t) {
  token = t;
  await AsyncStorage.setItem(STORAGE_KEYS.TOKEN, t);
}

export async function clearToken() {
  token = null;
  await clearStoredAuth();
}

export async function saveUser(user) {
  await AsyncStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(user));
}

export async function loadUser() {
  const raw = await AsyncStorage.getItem(STORAGE_KEYS.USER);
  return raw ? JSON.parse(raw) : null;
}

export { getStoredAuth, persistAuth, clearStoredAuth };

async function ensureToken() {
  if (!token) {
    token = await AsyncStorage.getItem(STORAGE_KEYS.TOKEN);
  }
  return token;
}

async function request(path, options = {}) {
  await ensureToken();
  const headers = { ...options.headers };
  if (!(options.body instanceof FormData)) {
    headers['Content-Type'] = 'application/json';
  }
  if (token) headers.Authorization = `Bearer ${token}`;

  let res;
  try {
    res = await fetch(`${API_BASE}${path}`, { ...options, headers });
  } catch {
    const err = new Error('网络连接失败，请检查网络');
    err.status = 0;
    throw err;
  }

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data.message || '请求失败');
    err.status = res.status;
    throw err;
  }
  return data;
}

export async function uploadImage(uri) {
  await ensureToken();
  const formData = new FormData();
  formData.append('file', {
    uri,
    type: 'image/jpeg',
    name: `photo_${Date.now()}.jpg`,
  });

  const res = await fetch(`${API_BASE}/upload`, {
    method: 'POST',
    headers: token ? { Authorization: `Bearer ${token}` } : {},
    body: formData,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || '上传失败');
  return data.url.startsWith('http') ? data.url : `${SERVER_BASE}${data.url}`;
}

export const api = {
  getCaptcha: () => request('/auth/captcha'),
  register: (body) => request('/auth/register', { method: 'POST', body: JSON.stringify(body) }),
  login: (body) => request('/auth/login', { method: 'POST', body: JSON.stringify(body) }),
  getMe: () => request('/auth/me'),
  updateProfile: (body) => request('/auth/profile', { method: 'PUT', body: JSON.stringify(body) }),
  changePassword: (body) =>
    request('/auth/password', { method: 'PUT', body: JSON.stringify(body) }),

  getFriends: () => request('/friends/list'),
  getPendingFriends: () => request('/friends/pending'),
  sendFriendRequest: (toId, message) =>
    request('/friends/request', { method: 'POST', body: JSON.stringify({ toId, message }) }),
  handleFriendRequest: (relationId, action) =>
    request('/friends/handle', { method: 'POST', body: JSON.stringify({ relationId, action }) }),
  searchUsers: (q) => request(`/friends/search?q=${encodeURIComponent(q)}`),
  getAdmins: () => request('/friends/admins'),
  getMyQrCode: () => request('/friends/qrcode'),
  scanFriendQr: (qrData) =>
    request('/friends/scan', { method: 'POST', body: JSON.stringify({ qrData }) }),

  getConversations: () => request('/chat/conversations'),
  getMessages: (convId, page = 1, limit = 30) =>
    request(`/chat/messages/${convId}?page=${page}&limit=${limit}`),
  sendMessage: (body) => request('/chat/messages', { method: 'POST', body: JSON.stringify(body) }),
  startPrivateChat: (userId) =>
    request('/chat/private', { method: 'POST', body: JSON.stringify({ userId }) }),
  getGroupConversation: (groupId) => request(`/chat/group/${groupId}`),

  createGroup: (body) => request('/groups', { method: 'POST', body: JSON.stringify(body) }),
  getMyGroups: () => request('/groups/mine'),
  getAllGroups: () => request('/groups/all/list'),
  getGroup: (groupId) => request(`/groups/${groupId}`),
  joinGroup: (groupId) => request(`/groups/${groupId}/join`, { method: 'POST' }),
  handleJoin: (groupId, applicantId, action) =>
    request(`/groups/${groupId}/handle-join`, {
      method: 'POST',
      body: JSON.stringify({ applicantId, action }),
    }),
  kickMember: (groupId, targetId) =>
    request(`/groups/${groupId}/kick`, { method: 'POST', body: JSON.stringify({ targetId }) }),
  muteMember: (groupId, targetId, mute) =>
    request(`/groups/${groupId}/mute`, { method: 'POST', body: JSON.stringify({ targetId, mute }) }),
  toggleMuteAll: (groupId, muteAll) =>
    request(`/groups/${groupId}/mute-all`, { method: 'PUT', body: JSON.stringify({ muteAll }) }),
  updateAnnouncement: (groupId, announcement) =>
    request(`/groups/${groupId}/announcement`, {
      method: 'PUT',
      body: JSON.stringify({ announcement }),
    }),
  getPendingMembers: (groupId) => request(`/groups/${groupId}/pending`),
  updateGroupName: (groupId, name) =>
    request(`/groups/${groupId}/name`, { method: 'PUT', body: JSON.stringify({ name }) }),
  inviteToGroup: (groupId, memberIds) =>
    request(`/groups/${groupId}/invite`, { method: 'POST', body: JSON.stringify({ memberIds }) }),
  setMemberRole: (groupId, targetId, role) =>
    request(`/groups/${groupId}/role`, { method: 'POST', body: JSON.stringify({ targetId, role }) }),
  leaveGroup: (groupId) => request(`/groups/${groupId}/leave`, { method: 'POST' }),
  dissolveGroup: (groupId) => request(`/groups/${groupId}`, { method: 'DELETE' }),

  getNotifications: () => request('/notifications'),
  markNotificationRead: (id) => request(`/notifications/${id}/read`, { method: 'PUT' }),
  markAllNotificationsRead: () => request('/notifications/read-all', { method: 'PUT' }),
};
