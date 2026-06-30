const groupService = require('../services/groupService');

async function create(req, res) {
  try {
    const result = await groupService.createGroup(req.user._id, req.body);
    res.json(result);
  } catch (e) {
    res.status(400).json({ message: e.message });
  }
}

async function getOne(req, res) {
  try {
    const group = await groupService.getGroup(req.params.groupId, req.user._id);
    if (!group) return res.status(404).json({ message: '群不存在' });
    res.json(group);
  } catch (e) {
    res.status(400).json({ message: e.message });
  }
}

async function getMine(req, res) {
  try {
    const groups = await groupService.getMyGroups(req.user._id);
    res.json(groups);
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
}

async function join(req, res) {
  try {
    const group = await groupService.requestJoinGroup(req.user._id, req.params.groupId);
    res.json(group);
  } catch (e) {
    res.status(400).json({ message: e.message });
  }
}

async function handleJoin(req, res) {
  try {
    const { applicantId, action } = req.body;
    const group = await groupService.handleJoinRequest(
      req.user._id,
      req.params.groupId,
      applicantId,
      action
    );
    res.json(group);
  } catch (e) {
    res.status(400).json({ message: e.message });
  }
}

async function kick(req, res) {
  try {
    const { targetId } = req.body;
    const group = await groupService.kickMember(req.user._id, req.params.groupId, targetId);
    res.json(group);
  } catch (e) {
    res.status(400).json({ message: e.message });
  }
}

async function mute(req, res) {
  try {
    const { targetId, mute } = req.body;
    const group = await groupService.muteMember(req.user._id, req.params.groupId, targetId, mute);
    res.json(group);
  } catch (e) {
    res.status(400).json({ message: e.message });
  }
}

async function muteAll(req, res) {
  try {
    const { muteAll: mute } = req.body;
    const group = await groupService.toggleMuteAll(req.user._id, req.params.groupId, mute);
    res.json(group);
  } catch (e) {
    res.status(400).json({ message: e.message });
  }
}

async function announcement(req, res) {
  try {
    const { announcement } = req.body;
    const group = await groupService.updateAnnouncement(
      req.user._id,
      req.params.groupId,
      announcement
    );
    res.json(group);
  } catch (e) {
    res.status(400).json({ message: e.message });
  }
}

async function pending(req, res) {
  try {
    const list = await groupService.getPendingMembers(req.params.groupId);
    res.json(list);
  } catch (e) {
    res.status(400).json({ message: e.message });
  }
}

async function getAll(req, res) {
  try {
    const groups = await groupService.getAllGroups(req.user._id);
    res.json(groups);
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
}

async function updateName(req, res) {
  try {
    const group = await groupService.updateGroupName(req.user._id, req.params.groupId, req.body.name);
    res.json(group);
  } catch (e) {
    res.status(400).json({ message: e.message });
  }
}

async function invite(req, res) {
  try {
    const group = await groupService.inviteMembers(req.user._id, req.params.groupId, req.body.memberIds);
    res.json(group);
  } catch (e) {
    res.status(400).json({ message: e.message });
  }
}

async function setRole(req, res) {
  try {
    const { targetId, role } = req.body;
    const group = await groupService.setMemberRole(req.user._id, req.params.groupId, targetId, role);
    res.json(group);
  } catch (e) {
    res.status(400).json({ message: e.message });
  }
}

async function leave(req, res) {
  try {
    const result = await groupService.leaveGroup(req.user._id, req.params.groupId);
    res.json(result);
  } catch (e) {
    res.status(400).json({ message: e.message });
  }
}

async function dissolve(req, res) {
  try {
    const result = await groupService.dissolveGroup(req.user._id, req.params.groupId);
    res.json(result);
  } catch (e) {
    res.status(400).json({ message: e.message });
  }
}

module.exports = {
  create, getOne, getMine, getAll, join, handleJoin, kick, mute, muteAll, announcement, pending,
  updateName, invite, setRole, leave, dissolve,
};
