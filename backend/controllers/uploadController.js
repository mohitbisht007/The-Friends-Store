const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const { saveImage } = require('../utils/storage');

const FOLDERS = ['products', 'categories', 'reviews', 'misc'];

// Admin only. Accepts up to 8 images (field name "images") and returns their URLs.
exports.uploadImages = asyncHandler(async (req, res) => {
  if (!req.files || req.files.length === 0) throw new ApiError(400, 'Please choose at least one image.');
  const folder = FOLDERS.includes(req.query.folder) ? req.query.folder : 'misc';
  const urls = await Promise.all(req.files.map((file) => saveImage(file, folder)));
  res.status(201).json({ urls });
});
