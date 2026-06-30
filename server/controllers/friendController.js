const friendService = require('../services/friendService');

async function sendRequest(req, res) {
  try {
    const { toId, message } = req.body;
    const result = await friendService.sendFriendRequest(req.user._id, toId, message);
    res.json(result);
  } catch (e) {
    res.status(400).json({ message: e.message });
  }
}

async function handleRequest(req, res) {
  try {
    const { relationId, action } = req.body;
    const result = await friendService.handleFriendRequest(req.user._id, relationId, action);
    res.json(result);
  } catch (e) {
    res.status(400).json({ message: e.message });
  }
}

async function getFriends(req, res) {
  try {
    const friends = await friendService.getFriends(req.user._id);
    res.json(friends);
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
}

async function getPending(req, res) {
  try {
    const list = await friendService.getPendingRequests(req.user._id);
    res.json(list);
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
}

async function search(req, res) {
  try {
    const { q } = req.query;
    const users = await friendService.searchUsers(q || '', req.user._id);
    res.json(users);
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
}

async function getAdmins(req, res) {
  try {
    const admins = await friendService.getAdmins();
    res.json(admins);
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
}

async function myQr(req, res) {
  try {
    const qrPayload = friendService.buildFriendQrPayload(req.user._id);
    res.json({ qrPayload, user: req.user.toSafeJSON() });
  } catch (e) {
    res.status(400).json({ message: e.message });
  }
}

async function scanQr(req, res) {
  try {
    const { qrData } = req.body;
    const result = await friendService.lookupUserByQr(req.user._id, qrData);
    res.json(result);
  } catch (e) {
    res.status(400).json({ message: e.message });
  }
}

module.exports = { sendRequest, handleRequest, getFriends, getPending, search, getAdmins, myQr, scanQr };
