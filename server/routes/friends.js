const express = require('express');
const friendController = require('../controllers/friendController');
const { authMiddleware } = require('../middleware/auth');

const router = express.Router();
router.use(authMiddleware);

router.post('/request', friendController.sendRequest);
router.post('/handle', friendController.handleRequest);
router.get('/list', friendController.getFriends);
router.get('/pending', friendController.getPending);
router.get('/search', friendController.search);
router.get('/admins', friendController.getAdmins);
router.get('/qrcode', friendController.myQr);
router.post('/scan', friendController.scanQr);

module.exports = router;
