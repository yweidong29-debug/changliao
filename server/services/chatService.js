const Conversation = require('../models/Conversation');
const Message = require('../models/Message');
const Group = require('../models/Group');
const FriendRelation = require('../models/FriendRelation');
const { areFriends } = require('./friendService');

let ioInstance = null;

function setIO(io) {
  ioInstance = io;
}

function getIO() {
  return ioInstance;
}

async function getOrCreatePrivateConversation(userId1, userId2) {
  const friends = await areFriends(userId1, userId2);
  if (!friends) throw new Error('非好友无法聊天');

  let conv = await Conversation.findOne({
    type: 'private',
    members: { $all: [userId1, userId2], $size: 2 },
  });
  if (!conv) {
    conv = await Conversation.create({
      type: 'private',
      members: [userId1, userId2],
    });
  }
  return conv;
}

async function getConversations(userId) {
  const convs = await Conversation.find({ members: userId })
    .populate('members', 'nickname avatar phone role')
    .populate('lastMessage.from', 'nickname avatar')
    .populate('groupId')
    .sort({ updatedAt: -1 });

  return convs.map((c) => {
    let title = '';
    let avatar = '';
    if (c.type === 'private') {
      const other = c.members.find((m) => m._id.toString() !== userId.toString());
      title = other?.nickname || '未知';
      avatar = other?.avatar || '';
    } else {
      title = c.groupId?.name || '群聊';
      avatar = c.groupId?.avatar || '';
    }
    return {
      id: c._id,
      type: c.type,
      title,
      avatar,
      members: c.members,
      lastMessage: c.lastMessage,
      updatedAt: c.updatedAt,
      groupId: c.groupId?._id,
    };
  });
}

async function getMessages(convId, userId, page = 1, limit = 50) {
  const conv = await Conversation.findById(convId);
  if (!conv) throw new Error('会话不存在');
  if (!conv.members.some((m) => m.toString() === userId.toString())) {
    throw new Error('无权访问');
  }
  const skip = (page - 1) * limit;
  const messages = await Message.find({ convId })
    .populate('from', 'nickname avatar')
    .sort({ time: -1 })
    .skip(skip)
    .limit(limit);
  return messages.reverse();
}

async function sendMessage({ convId, from, content, type = 'text' }) {
  const conv = await Conversation.findById(convId);
  if (!conv) throw new Error('会话不存在');
  if (!conv.members.some((m) => m.toString() === from.toString())) {
    throw new Error('无权发送');
  }

  if (conv.type === 'private') {
    const otherId = conv.members.find((m) => m.toString() !== from.toString());
    const friends = await areFriends(from, otherId);
    if (!friends) throw new Error('非好友无法聊天');
  }

  if (conv.type === 'group' && conv.groupId) {
    const group = await Group.findById(conv.groupId);
    const member = group.members.find(
      (m) => m.user.toString() === from.toString() && m.status === 'active'
    );
    if (!member) throw new Error('非群成员');
    if (group.muteAll && !['owner', 'admin'].includes(member.role)) {
      throw new Error('全员禁言中，仅群主和管理员可发言');
    }
    if (group.mutedUsers.some((u) => u.toString() === from.toString())) {
      throw new Error('你已被禁言');
    }
  }

  const msg = await Message.create({ convId, from, content, type, time: new Date() });
  await Conversation.findByIdAndUpdate(convId, {
    lastMessage: { content, type, from, time: msg.time },
    updatedAt: new Date(),
  });

  const populated = await Message.findById(msg._id).populate('from', 'nickname avatar');

  if (ioInstance) {
    const room = `conv:${convId}`;
    ioInstance.to(room).emit('receiveMessage', {
      id: populated._id,
      convId,
      from: populated.from,
      content: populated.content,
      type: populated.type,
      time: populated.time,
    });
  }

  return populated;
}

async function getConversationByGroupId(groupId, userId) {
  const group = await Group.findById(groupId);
  if (!group) throw new Error('群不存在');
  const member = group.members.find(
    (m) => m.user.toString() === userId.toString() && m.status === 'active'
  );
  if (!member) throw new Error('非群成员');
  const conv = await Conversation.findOne({ groupId });
  if (!conv) throw new Error('会话不存在');
  return conv;
}

module.exports = {
  setIO,
  getIO,
  getOrCreatePrivateConversation,
  getConversations,
  getMessages,
  sendMessage,
  getConversationByGroupId,
};
