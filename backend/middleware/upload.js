const multer = require('multer');

const ALLOWED = ['image/jpeg', 'image/png', 'image/webp'];

const uploader = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024, files: 8 },
  fileFilter: (_req, file, cb) => {
    if (ALLOWED.includes(file.mimetype)) return cb(null, true);
    const err = new Error('Only JPG, PNG or WebP images are allowed.');
    err.statusCode = 400;
    return cb(err);
  },
});

module.exports = {
  uploadImages: uploader.array('images', 8),
  uploadAvatar: uploader.single('avatar'),
};
