const express = require('express');
const { body, param } = require('express-validator');
const c = require('../controllers/productController');
const validate = require('../middleware/validate');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();
const adminOnly = [protect, authorize('admin')];

const productRules = (isCreate) => {
  const required = (chain) => (isCreate ? chain : chain.optional());
  return [
    required(body('name').trim().isLength({ min: 2, max: 120 })).withMessage('Name must be 2–120 characters'),
    body('slug').optional({ values: 'falsy' }).isString().isLength({ max: 140 }).withMessage('Slug is too long'),
    body('shortDescription').optional().isString().isLength({ max: 200 }).withMessage('Short description cannot exceed 200 characters'),
    body('description').optional().isString().isLength({ max: 4000 }).withMessage('Description is too long'),
    required(body('price').isFloat({ min: 0 })).withMessage('Price must be a number, 0 or more').bail().toFloat(),
    body('originalPrice')
      .optional({ values: 'falsy' })
      .isFloat({ min: 0 })
      .withMessage('Original price must be a number, 0 or more')
      .bail()
      .toFloat(),
    required(body('category').isMongoId()).withMessage('Please choose a category'),
    body('images').optional().isArray({ max: 12 }).withMessage('You can add up to 12 images'),
    body('images.*').optional().isString().isLength({ max: 600 }).withMessage('Invalid image'),
    body('hamperContents').optional().isArray({ max: 60 }).withMessage('Too many items listed'),
    body('hamperContents.*').optional().isString().isLength({ max: 160 }).withMessage('An item name is too long'),
    body('customizationInfo').optional().isString().isLength({ max: 1000 }).withMessage('Customization info is too long'),
    body('isFeatured').optional().isBoolean().withMessage('isFeatured must be true or false'),
    body('isAvailable').optional().isBoolean().withMessage('isAvailable must be true or false'),
  ];
};

// Public
router.get('/', c.list);

// Admin (declared before "/:slug" so the paths never collide)
router.get('/admin/:id', ...adminOnly, [param('id').isMongoId().withMessage('Invalid product id')], validate, c.getById);
router.post('/', ...adminOnly, productRules(true), validate, c.create);
router.put('/:id', ...adminOnly, [param('id').isMongoId().withMessage('Invalid product id'), ...productRules(false)], validate, c.update);
router.delete('/:id', ...adminOnly, [param('id').isMongoId().withMessage('Invalid product id')], validate, c.remove);

// Public
router.get('/:slug', c.getBySlug);

module.exports = router;
