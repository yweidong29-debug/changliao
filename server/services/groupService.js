const Group = require('../models/Group');
const Conversation = require('../models/Conversation');
const User = require('../models/User');
const Notification = require('../models/Notification');
const { getIO } = require('./chatService');

function emitGroupUpdate(groupId) {
  const io = getIO();
  if (io) io.emit('groupUpdated', { groupId: groupId.toString() });
}

async function createGroup(ownerId, { name, memberIds = [] }) {
  const owner = await User.findById(ownerId);
  if (owner.role !== 'admin') throw new Error('只有管理员可以创建群');

  const members = [
    { user: ownerId, role: 'owner', status: 'active' },
    ...memberIds
      .filter((id) => id.toString() !== ownerId.toString())
      .map((id) => ({ user: id, role: 'member', status: 'pending' })),
  ];

  const group = await Group.create({ name, owner: ownerId, members });
  const conv = await Conversation.create({
    type: 'group',
    members: [ownerId],
    groupId: group._id,
  });

  for (const mid of memberIds) {
    if (mid.toString() !== ownerId.toString()) {
      await Notification.create({
        userId: mid,
        type: 'group_invite',
        title: '群聊邀请',
        content: `你被邀请加入群「${name}」`,
        meta: { groupId: group._id },
      });
    }
  }

  return { group, conversation: conv };
}

async function getGroup(groupId, requestUserId) {
  const group = await Group.findById(groupId)
    .populate('owner', 'nickname avatar phone')
    .populate('members.user', 'nickname avatar phone');
  if (!group) return null;

  const requester = findActiveMember(group, requestUserId);
  const canViewDetail = isManagerMember(requester);
  if (!canViewDetail) {
    group.members.forEach((m) => {
      if (m.user && m.user._id.toString() !== requestUserId.toString()) {
        m.user.phone = undefined;
      }
    });
  }
  return group;
}

async function getMyGroups(userId) {
  return Group.find({
    members: { $elemMatch: { user: userId, status: 'active' } },
  }).populate('owner', 'nickname avatar');
}

async function getAllGroups(userId) {
  return Group.find()
    .select('name owner members createdAt')
    .populate('owner', 'nickname avatar')
    .sort({ createdAt: -1 })
    .limit(50)
    .then((groups) =>
      groups.map((g) => {
        const member = g.members.find((m) => m.user.toString() === userId.toString());
        return {
          id: g._id,
          name: g.name,
          owner: g.owner,
          memberCount: g.members.filter((m) => m.status === 'active').length,
          isMember: member?.status === 'active',
          isPending: member?.status === 'pending',
        };
      })
    );
}

async function requestJoinGroup(userId, groupId) {
  const group = await Group.findById(groupId);
  if (!group) throw new Error('群不存在');
  const existing = group.members.find((m) => m.user.toString() === userId.toString());
  if (existing) {
    if (existing.status === 'active') throw new Error('已是群成员');
    if (existing.status === 'pending') throw new Error('申请已提交，请等待审核');
    existing.status = 'pending';
    existing.role = 'member';
  } else {
    group.members.push({ user: userId, role: 'member', status: 'pending' });
  }
  await group.save();
  emitGroupUpdate(group._id);

  await Notification.create({
    userId: group.owner,
    type: 'group_invite',
    title: '入群申请',
    content: '有新成员申请加入群聊',
    meta: { groupId, applicantId: userId },
  });

  return group;
}

function findActiveMember(group, userId) {
  return group.members.find(
    (m) => m.user.toString() === userId.toString() && m.status === 'active'
  );
}

function isManagerMember(member) {
  return member && ['owner', 'admin'].includes(member.role);
}

async function handleJoinRequest(operatorId, groupId, applicantId, action) {
  const group = await Group.findById(groupId);
  if (!group) throw new Error('群不存在');

  const operator = findActiveMember(group, operatorId);
  if (!isManagerMember(operator)) {
    throw new Error('无权操作');
  }

  const memberIdx = group.members.findIndex((m) => m.user.toString() === applicantId.toString());
  if (memberIdx === -1) throw new Error('申请不存在');

  if (action === 'approve') {
    group.members[memberIdx].status = 'active';
    const conv = await Conversation.findOne({ groupId: group._id });
    if (conv && !conv.members.some((m) => m.toString() === applicantId.toString())) {
      conv.members.push(applicantId);
      await conv.save();
    }
  } else {
    group.members.splice(memberIdx, 1);
  }
  await group.save();
  emitGroupUpdate(group._id);
  return group;
}

async function toggleMuteAll(operatorId, groupId, muteAll) {
  const group = await Group.findById(groupId);
  if (!group) throw new Error('群不存在');
  const operator = findActiveMember(group, operatorId);
  if (!isManagerMember(operator)) throw new Error('无权操作');
  group.muteAll = !!muteAll;
  await group.save();
  emitGroupUpdate(group._id);
  return group;
}

async function kickMember(operatorId, groupId, targetId) {
  const group = await Group.findById(groupId);
  if (!group) throw new Error('群不存在');

  const operator = findActiveMember(group, operatorId);
  if (!isManagerMember(operator)) {
    throw new Error('无权操作');
  }

  const target = group.members.find(
    (m) => m.user.toString() === targetId.toString() && m.status === 'active'
  );
  if (!target) throw new Error('成员不存在');
  if (target.role === 'owner') throw new Error('不能踢出群主');
  if (target.role === 'admin' && operator.role !== 'owner') {
    throw new Error('只有群主可以踢出管理员');
  }

  group.members = group.members.filter((m) => m.user.toString() !== targetId.toString());
  group.mutedUsers = group.mutedUsers.filter((u) => u.toString() !== targetId.toString());
  await group.save();
  emitGroupUpdate(group._id);

  const conv = await Conversation.findOne({ groupId: group._id });
  if (conv) {
    conv.members = conv.members.filter((m) => m.toString() !== targetId.toString());
    await conv.save();
  }
  return group;
}

async function muteMember(operatorId, groupId, targetId, mute = true) {
  const group = await Group.findById(groupId);
  if (!group) throw new Error('群不存在');

  const operator = findActiveMember(group, operatorId);
  if (!isManagerMember(operator)) {
    throw new Error('无权操作');
  }

  const target = group.members.find(
    (m) => m.user.toString() === targetId.toString() && m.status === 'active'
  );
  if (!target) throw new Error('成员不存在');
  if (target.role === 'owner') throw new Error('不能禁言群主');

  if (mute) {
    if (!group.mutedUsers.some((u) => u.toString() === targetId.toString())) {
      group.mutedUsers.push(targetId);
    }
  } else {
    group.mutedUsers = group.mutedUsers.filter((u) => u.toString() !== targetId.toString());
  }
  await group.save();
  emitGroupUpdate(group._id);
  return group;
}

async function updateAnnouncement(operatorId, groupId, announcement) {
  const group = await Group.findById(groupId);
  if (!group) throw new Error('群不存在');

  const operator = findActiveMember(group, operatorId);
  if (!isManagerMember(operator)) {
    throw new Error('无权操作');
  }

  group.announcement = announcement;
  await group.save();
  emitGroupUpdate(group._id);
  return group;
}

async function getPendingMembers(groupId) {
  const group = await Group.findById(groupId).populate('members.user', 'nickname avatar phone');
  if (!group) throw new Error('群不存在');
  return group.members.filter((m) => m.status === 'pending');
}

async function updateGroupName(operatorId, groupId, name) {
  const group = await Group.findById(groupId);
  if (!group) throw new Error('群不存在');
  const operator = findActiveMember(group, operatorId);
  if (!isManagerMember(operator)) throw new Error('无权操作');
  if (!name?.trim()) throw new Error('群名称不能为空');
  group.name = name.trim();
  await group.save();
  emitGroupUpdate(group._id);
  return group;
}

async function inviteMembers(operatorId, groupId, memberIds = []) {
  const group = await Group.findById(groupId);
  if (!group) throw new Error('群不存在');
  const operator = findActiveMember(group, operatorId);
  if (!isManagerMember(operator)) throw new Error('无权操作');

  for (const mid of memberIds) {
    if (mid.toString() === operatorId.toString()) continue;
    const existing = group.members.find((m) => m.user.toString() === mid.toString());
    if (existing) {
      if (existing.status !== 'active') existing.status = 'pending';
    } else {
      group.members.push({ user: mid, role: 'member', status: 'pending' });
    }
    await Notification.create({
      userId: mid,
      type: 'group_invite',
      title: '群聊邀请',
      content: `你被邀请加入群「${group.name}」`,
      meta: { groupId: group._id },
    });
  }
  await group.save();
  emitGroupUpdate(group._id);
  return group;
}

async function setMemberRole(operatorId, groupId, targetId, role) {
  const group = await Group.findById(groupId);
  if (!group) throw new Error('群不存在');
  const operator = findActiveMember(group, operatorId);
  if (!operator || operator.role !== 'owner') throw new Error('只有群主可以设置管理员');
  if (!['admin', 'member'].includes(role)) throw new Error('无效角色');

  const target = group.members.find(
    (m) => m.user.toString() === targetId.toString() && m.status === 'active'
  );
  if (!target) throw new Error('成员不存在');
  if (target.role === 'owner') throw new Error('不能修改群主角色');

  target.role = role;
  await group.save();
  emitGroupUpdate(group._id);
  return group;
}

async function leaveGroup(userId, groupId) {
  const group = await Group.findById(groupId);
  if (!group) throw new Error('群不存在');
  const member = findActiveMember(group, userId);
  if (!member) throw new Error('非群成员');
  if (member.role === 'owner') throw new Error('群主不能退群，请先转让或解散群');

  group.members = group.members.filter((m) => m.user.toString() !== userId.toString());
  group.mutedUsers = group.mutedUsers.filter((u) => u.toString() !== userId.toString());
  await group.save();

  const conv = await Conversation.findOne({ groupId: group._id });
  if (conv) {
    conv.members = conv.members.filter((m) => m.toString() !== userId.toString());
    await conv.save();
  }
  return { success: true };
}

async function dissolveGroup(userId, groupId) {
  const group = await Group.findById(groupId);
  if (!group) throw new Error('群不存在');
  const member = findActiveMember(group, userId);
  if (!member || member.role !== 'owner') throw new Error('只有群主可以解散群');

  await Conversation.deleteOne({ groupId: group._id });
  await Group.deleteOne({ _id: group._id });
  return { success: true };
}

module.exports = {
  createGroup,
  getGroup,
  getMyGroups,
  requestJoinGroup,
  handleJoinRequest,
  kickMember,
  muteMember,
  toggleMuteAll,
  updateAnnouncement,
  getPendingMembers,
  getAllGroups,
  updateGroupName,
  inviteMembers,
  setMemberRole,
  leaveGroup,
  dissolveGroup,
};
