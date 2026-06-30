const Notification = require('../models/Notification');

async function getNotifications(userId) {
  return Notification.find({ userId }).sort({ createdAt: -1 }).limit(50);
}

async function markRead(userId, notificationId) {
  return Notification.findOneAndUpdate(
    { _id: notificationId, userId },
    { read: true },
    { new: true }
  );
}

async function markAllRead(userId) {
  await Notification.updateMany({ userId, read: false }, { read: true });
  return { success: true };
}

module.exports = { getNotifications, markRead, markAllRead };
