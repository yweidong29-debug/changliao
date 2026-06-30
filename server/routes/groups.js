const express = require('express');
const groupController = require('../controllers/groupController');
const { authMiddleware } = require('../middleware/auth');

const router = express.Router();
router.use(authMiddleware);

router.post('/', groupController.create);
router.get('/all/list', groupController.getAll);
router.get('/mine', groupController.getMine);
router.get('/:groupId', groupController.getOne);
router.post('/:groupId/join', groupController.join);
router.post('/:groupId/handle-join', groupController.handleJoin);
router.post('/:groupId/kick', groupController.kick);
router.post('/:groupId/mute', groupController.mute);
router.put('/:groupId/mute-all', groupController.muteAll);
router.put('/:groupId/announcement', groupController.announcement);
router.put('/:groupId/name', groupController.updateName);
router.post('/:groupId/invite', groupController.invite);
router.post('/:groupId/role', groupController.setRole);
router.post('/:groupId/leave', groupController.leave);
router.delete('/:groupId', groupController.dissolve);
router.get('/:groupId/pending', groupController.pending);

module.exports = router;
