const notificationService = require('../services/notificationService');

async function list(req, res) {
  try {
    const notifications = await notificationService.getNotifications(req.user._id);
    res.json(notifications);
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
}

async function markRead(req, res) {
  try {
    const n = await notificationService.markRead(req.user._id, req.params.id);
    res.json(n);
  } catch (e) {
    res.status(400).json({ message: e.message });
  }
}

async function markAllRead(req, res) {
  try {
    const result = await notificationService.markAllRead(req.user._id);
    res.json(result);
  } catch (e) {
    res.status(400).json({ message: e.message });
  }
}

module.exports = { list, markRead, markAllRead };
