const express = require('express');
const chatController = require('../controllers/chatController');
const { authMiddleware } = require('../middleware/auth');

const router = express.Router();
router.use(authMiddleware);

router.get('/group/:groupId', chatController.getGroupConversation);
router.get('/conversations', chatController.getConversations);
router.get('/messages/:convId', chatController.getMessages);
router.post('/messages', chatController.sendMessage);
router.post('/private', chatController.startPrivateChat);

module.exports = router;
