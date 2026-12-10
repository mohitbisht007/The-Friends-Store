
const express = require('express');
const controller = require('../controllers/settingsController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

// Public: homepage can read its settings
router.get('/homepage', controller.getHomepageSettings);

// Admin only: update homepage settings
router.put('/homepage', protect, authorize('admin'), controller.updateHomepageSettings);

module.exports = router;
