const chatService = require('../services/chatService');

async function getConversations(req, res) {
  try {
    const list = await chatService.getConversations(req.user._id);
    res.json(list);
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
}

async function getMessages(req, res) {
  try {
    const { convId } = req.params;
    const { page, limit } = req.query;
    const messages = await chatService.getMessages(
      convId,
      req.user._id,
      parseInt(page) || 1,
      parseInt(limit) || 50
    );
    res.json(messages);
  } catch (e) {
    res.status(400).json({ message: e.message });
  }
}

async function sendMessage(req, res) {
  try {
    const { convId, content, type } = req.body;
    const msg = await chatService.sendMessage({
      convId,
      from: req.user._id,
      content,
      type: type || 'text',
    });
    res.json(msg);
  } catch (e) {
    res.status(400).json({ message: e.message });
  }
}

async function startPrivateChat(req, res) {
  try {
    const { userId } = req.body;
    const conv = await chatService.getOrCreatePrivateConversation(req.user._id, userId);
    res.json(conv);
  } catch (e) {
    res.status(400).json({ message: e.message });
  }
}

async function getGroupConversation(req, res) {
  try {
    const conv = await chatService.getConversationByGroupId(req.params.groupId, req.user._id);
    res.json(conv);
  } catch (e) {
    res.status(400).json({ message: e.message });
  }
}

module.exports = { getConversations, getMessages, sendMessage, startPrivateChat, getGroupConversation };
