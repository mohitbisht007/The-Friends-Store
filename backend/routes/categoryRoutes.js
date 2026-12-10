const express = require('express');
const { body, param } = require('express-validator');
const c = require('../controllers/categoryController');
const validate = require('../middleware/validate');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();
const adminOnly = [protect, authorize('admin')];

const rules = (isCreate) => [
  (isCreate ? body('name') : body('name').optional()).trim().isLength({ min: 2, max: 60 }).withMessage('Name must be 2–60 characters'),
  body('slug').optional({ values: 'falsy' }).isString().isLength({ max: 80 }).withMessage('Slug is too long'),
  body('description').optional().isString().isLength({ max: 300 }).withMessage('Description cannot exceed 300 characters'),
  body('image').optional().isString().isLength({ max: 600 }).withMessage('Invalid image'),
];

router.get('/', c.list);
router.post('/', ...adminOnly, rules(true), validate, c.create);
router.put('/:id', ...adminOnly, [param('id').isMongoId().withMessage('Invalid category id'), ...rules(false)], validate, c.update);
router.delete('/:id', ...adminOnly, [param('id').isMongoId().withMessage('Invalid category id')], validate, c.remove);

module.exports = router;
