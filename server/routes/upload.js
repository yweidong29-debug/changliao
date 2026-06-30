const express = require('express');
const { authMiddleware } = require('../middleware/auth');
const { upload, uploadImage } = require('../controllers/uploadController');

const router = express.Router();
router.post('/', authMiddleware, upload.single('file'), uploadImage);

module.exports = router;
