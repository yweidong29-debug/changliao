const express = require('express');
const notificationController = require('../controllers/notificationController');
const { authMiddleware } = require('../middleware/auth');

const router = express.Router();
router.use(authMiddleware);

router.put('/read-all', notificationController.markAllRead);
router.get('/', notificationController.list);
router.put('/:id/read', notificationController.markRead);

module.exports = router;
