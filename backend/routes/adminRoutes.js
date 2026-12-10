const express = require('express');
const stats = require('../controllers/statsController');
const upload = require('../controllers/uploadController');
const { uploadImages } = require('../middleware/upload');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.use(protect, authorize('admin'));

router.get('/stats', stats.dashboard);
router.post('/upload', uploadImages, upload.uploadImages);

module.exports = router;
