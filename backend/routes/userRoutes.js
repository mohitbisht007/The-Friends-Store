const express = require('express');
const { param } = require('express-validator');
const c = require('../controllers/userController');
const validate = require('../middleware/validate');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.use(protect, authorize('admin'));
router.get('/', c.list);
router.get('/:id', [param('id').isMongoId().withMessage('Invalid user id')], validate, c.getById);

module.exports = router;
