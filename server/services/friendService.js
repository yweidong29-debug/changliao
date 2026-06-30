const FriendRelation = require('../models/FriendRelation');
const User = require('../models/User');
const Notification = require('../models/Notification');

async function sendFriendRequest(fromId, toId, message = '') {
  const target = await User.findById(toId);
  if (!target) throw new Error('用户不存在');
  const sender = await User.findById(fromId);
  if (sender.role === 'user' && target.role !== 'admin') {
    throw new Error('普通用户只能添加管理员为好友');
  }
  if (sender.role === 'user' && target.role === 'user') {
    throw new Error('普通用户之间不能添加好友');
  }
  if (fromId.toString() === toId.toString()) throw new Error('不能添加自己');

  const existing = await FriendRelation.findOne({
    $or: [
      { from: fromId, to: toId },
      { from: toId, to: fromId },
    ],
  });
  if (existing) {
    if (existing.status === 'accepted') throw new Error('已是好友');
    if (existing.status === 'blocked') throw new Error('无法添加该用户');
    if (existing.status === 'pending') throw new Error('申请已发送');
    if (existing.status === 'rejected') {
      existing.status = 'pending';
      existing.from = fromId;
      existing.to = toId;
      existing.message = message;
      await existing.save();
    }
  } else {
    await FriendRelation.create({ from: fromId, to: toId, message, status: 'pending' });
  }

  await Notification.create({
    userId: toId,
    type: 'friend_request',
    title: '新的好友申请',
    content: `${sender.nickname} 请求添加你为好友`,
    meta: { fromId },
  });

  return { success: true };
}

async function handleFriendRequest(userId, relationId, action) {
  const relation = await FriendRelation.findById(relationId);
  if (!relation) throw new Error('申请不存在');
  if (relation.to.toString() !== userId.toString()) throw new Error('无权操作');

  if (action === 'accept') relation.status = 'accepted';
  else if (action === 'reject') relation.status = 'rejected';
  else if (action === 'block') relation.status = 'blocked';
  else throw new Error('无效操作');

  await relation.save();
  return relation;
}

async function getFriends(userId) {
  const relations = await FriendRelation.find({
    $or: [{ from: userId }, { to: userId }],
    status: 'accepted',
  }).populate('from to', 'nickname avatar phone role');

  return relations.map((r) => {
    const friend = r.from._id.toString() === userId.toString() ? r.to : r.from;
    return friend;
  });
}

async function getPendingRequests(userId) {
  return FriendRelation.find({ to: userId, status: 'pending' })
    .populate('from', 'nickname avatar phone')
    .sort({ createdAt: -1 });
}

async function searchUsers(keyword, currentUserId) {
  const sender = await User.findById(currentUserId);
  const regex = new RegExp(keyword, 'i');
  const query = {
    _id: { $ne: currentUserId },
    $or: [{ phone: regex }, { nickname: regex }],
  };
  // 普通用户只能搜索管理员
  if (sender.role === 'user') {
    query.role = 'admin';
  }
  return User.find(query).select('nickname avatar phone role').limit(20);
}

async function getAdmins() {
  return User.find({ role: 'admin' }).select('nickname avatar phone role');
}

function buildFriendQrPayload(userId) {
  return `changliao://friend/${userId}`;
}

function parseFriendQrPayload(raw) {
  if (!raw) return null;
  const trimmed = raw.trim();
  const match = trimmed.match(/^changliao:\/\/friend\/([a-fA-F0-9]{24})$/);
  if (match) return match[1];
  try {
    const obj = JSON.parse(trimmed);
    if (obj.type === 'changliao_friend' && obj.userId) return obj.userId;
  } catch {
    // ignore
  }
  return null;
}

async function lookupUserByQr(currentUserId, qrData) {
  const userId = parseFriendQrPayload(qrData);
  if (!userId) throw new Error('无效的二维码');
  if (userId.toString() === currentUserId.toString()) throw new Error('不能添加自己');

  const target = await User.findById(userId).select('nickname avatar phone role');
  if (!target) throw new Error('用户不存在');

  const sender = await User.findById(currentUserId);
  if (sender.role === 'user' && target.role !== 'admin') {
    throw new Error('普通用户只能添加管理员为好友');
  }

  const existing = await FriendRelation.findOne({
    $or: [
      { from: currentUserId, to: userId },
      { from: userId, to: currentUserId },
    ],
  });

  let relationStatus = 'none';
  if (existing) relationStatus = existing.status;

  return {
    user: target,
    relationStatus,
    qrPayload: buildFriendQrPayload(userId),
  };
}

async function areFriends(userId1, userId2) {
  const rel = await FriendRelation.findOne({
    $or: [
      { from: userId1, to: userId2 },
      { from: userId2, to: userId1 },
    ],
    status: 'accepted',
  });
  return !!rel;
}

module.exports = {
  sendFriendRequest,
  handleFriendRequest,
  getFriends,
  getPendingRequests,
  searchUsers,
  getAdmins,
  areFriends,
  buildFriendQrPayload,
  lookupUserByQr,
};
