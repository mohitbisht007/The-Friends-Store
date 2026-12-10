const express = require('express');
const { body, param } = require('express-validator');
const c = require('../controllers/reviewController');
const validate = require('../middleware/validate');
const { protect, optionalAuth, authorize } = require('../middleware/auth');

const router = express.Router();
const adminOnly = [protect, authorize('admin')];

// Public (approved only) – admins get every status
router.get('/', optionalAuth, c.list);

router.post(
  '/',
  protect,
  [
    body('product').optional({ values: 'falsy' }).isMongoId().withMessage('Invalid product'),
    body('rating').isInt({ min: 1, max: 5 }).withMessage('Please choose a rating from 1 to 5').toInt(),
    body('comment').trim().isLength({ min: 5, max: 1000 }).withMessage('Review must be 5–1000 characters'),
    body('reviewerName').optional({ values: 'falsy' }).trim().isLength({ max: 80 }).withMessage('Name is too long'),
    body('status').optional().isIn(['pending', 'approved', 'rejected']).withMessage('Invalid status'),
  ],
  validate,
  c.create
);

router.put(
  '/:id',
  ...adminOnly,
  [
    param('id').isMongoId().withMessage('Invalid review id'),
    body('status').optional().isIn(['pending', 'approved', 'rejected']).withMessage('Invalid status'),
    body('rating').optional().isInt({ min: 1, max: 5 }).withMessage('Rating must be 1–5').toInt(),
    body('comment').optional().trim().isLength({ min: 5, max: 1000 }).withMessage('Review must be 5–1000 characters'),
    body('reviewerName').optional().trim().isLength({ max: 80 }).withMessage('Name is too long'),
  ],
  validate,
  c.update
);

router.delete('/:id', ...adminOnly, [param('id').isMongoId().withMessage('Invalid review id')], validate, c.remove);

module.exports = router;
