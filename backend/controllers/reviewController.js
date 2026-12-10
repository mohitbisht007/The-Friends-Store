const isObjectId = require('../utils/objectId');
const Review = require('../models/Review');
const Product = require('../models/Product');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');

const STATUSES = ['pending', 'approved', 'rejected'];

const populateReview = (query) =>
  query.populate('user', 'name profileImage').populate('product', 'name slug images');

// Public visitors only ever see approved reviews. Admins can filter by any status (or see all).
exports.list = asyncHandler(async (req, res) => {
  const isAdmin = req.user?.role === 'admin';
  const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
  const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 12, 1), 100);

  const filter = {};
  if (!isAdmin) filter.status = 'approved';
  else if (STATUSES.includes(req.query.status)) filter.status = req.query.status;

  if (req.query.product && isObjectId(req.query.product)) filter.product = req.query.product;
  if (req.query.general === 'true') filter.product = { $exists: false };
  if (req.query.minRating) filter.rating = { $gte: Number(req.query.minRating) || 1 };

  const [reviews, total] = await Promise.all([
    populateReview(Review.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit)),
    Review.countDocuments(filter),
  ]);

  res.json({ reviews, pagination: { page, limit, total, pages: Math.ceil(total / limit) } });
});

// Customers submit reviews (pending until approved). Admins can also add testimonials by hand.
exports.create = asyncHandler(async (req, res) => {
  const isAdmin = req.user.role === 'admin';
  const { product, rating, comment } = req.body;

  if (product && !(await Product.exists({ _id: product }))) throw new ApiError(404, 'Product not found');

  const data = { rating, comment };
  if (product) data.product = product;

  if (isAdmin && req.body.reviewerName) {
    // Hand-entered testimonial (no linked customer account)
    data.reviewerName = req.body.reviewerName;
    data.reviewerImage = req.body.reviewerImage || '';
    data.status = STATUSES.includes(req.body.status) ? req.body.status : 'approved';
  } else {
    if (!product) throw new ApiError(422, 'Please choose the product you are reviewing.');
    data.user = req.user._id;
    data.reviewerName = req.user.name;
    data.reviewerImage = req.user.profileImage || '';
    data.status = 'pending';
  }

  const review = await Review.create(data);
  await populateReview(Review.findById(review._id)).then((r) => res.status(201).json({ review: r }));
});

exports.update = asyncHandler(async (req, res) => {
  const review = await Review.findById(req.params.id);
  if (!review) throw new ApiError(404, 'Review not found');

  const { status, rating, comment, reviewerName } = req.body;
  if (status !== undefined) review.status = status;
  if (rating !== undefined) review.rating = rating;
  if (comment !== undefined) review.comment = comment;
  if (reviewerName !== undefined) review.reviewerName = reviewerName;

  await review.save();
  const populated = await populateReview(Review.findById(review._id));
  res.json({ review: populated });
});

exports.remove = asyncHandler(async (req, res) => {
  const review = await Review.findById(req.params.id);
  if (!review) throw new ApiError(404, 'Review not found');
  await review.deleteOne();
  res.json({ message: 'Review deleted' });
});
