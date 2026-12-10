const express = require('express');
const { body } = require('express-validator');
const c = require('../controllers/authController');
const validate = require('../middleware/validate');
const { protect } = require('../middleware/auth');
const { authLimiter } = require('../middleware/rateLimit');
const { uploadAvatar } = require('../middleware/upload');

const router = express.Router();

// Keep emails exactly as typed (just lower-cased) so they match the address Google returns.
const EMAIL_OPTS = {
  all_lowercase: true,
  gmail_remove_dots: false,
  gmail_remove_subaddress: false,
  gmail_convert_googlemaildotcom: false,
  outlookdotcom_remove_subaddress: false,
  yahoo_remove_subaddress: false,
  icloud_remove_subaddress: false,
};

const passwordRule = (field = 'password') =>
  body(field)
    .isString()
    .withMessage('Password is required')
    .isLength({ min: 8, max: 72 })
    .withMessage('Password must be 8–72 characters')
    .matches(/[A-Za-z]/)
    .withMessage('Password must contain at least one letter')
    .matches(/\d/)
    .withMessage('Password must contain at least one number');

router.post(
  '/register',
  authLimiter,
  [
    body('name').trim().isLength({ min: 2, max: 80 }).withMessage('Please enter your full name'),
    body('email').trim().isEmail().withMessage('Please enter a valid email address').normalizeEmail(EMAIL_OPTS),
    passwordRule(),
    body('confirmPassword')
      .custom((value, { req }) => value === req.body.password)
      .withMessage('Passwords do not match'),
  ],
  validate,
  c.register
);

router.post(
  '/login',
  authLimiter,
  [
    body('email').trim().isEmail().withMessage('Please enter a valid email address').normalizeEmail(EMAIL_OPTS),
    body('password').isString().notEmpty().withMessage('Password is required'),
  ],
  validate,
  c.login
);

router.get('/google', c.googleStart);
router.get('/google/callback', c.googleCallback);

router.post('/logout', c.logout);
router.get('/me', protect, c.me);

// multipart (optional avatar file) – multer must run before validation
router.put(
  '/me',
  protect,
  uploadAvatar,
  [body('name').optional().trim().isLength({ min: 2, max: 80 }).withMessage('Name must be 2–80 characters')],
  validate,
  c.updateProfile
);

router.put(
  '/password',
  protect,
  authLimiter,
  [passwordRule('newPassword'), body('currentPassword').optional().isString()],
  validate,
  c.changePassword
);

module.exports = router;
