const User = require('../models/User');
const Product = require('../models/Product');
const Category = require('../models/Category');
const Review = require('../models/Review');
const asyncHandler = require('../utils/asyncHandler');

const DAYS = 14;

exports.dashboard = asyncHandler(async (_req, res) => {
  const timezone = process.env.STATS_TIMEZONE || 'Asia/Kolkata';
  const since = new Date(Date.now() - (DAYS + 1) * 24 * 60 * 60 * 1000);

  const [products, categories, users, reviews, pendingReviews, recentProducts, recentUsers, perDay, perCategory] =
    await Promise.all([
      Product.countDocuments(),
      Category.countDocuments(),
      User.countDocuments(),
      Review.countDocuments(),
      Review.countDocuments({ status: 'pending' }),
      Product.find().populate('category', 'name slug').sort({ createdAt: -1 }).limit(5),
      User.find().select('+password').sort({ createdAt: -1 }).limit(5),
      User.aggregate([
        { $match: { createdAt: { $gte: since } } },
        { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt', timezone } }, count: { $sum: 1 } } },
      ]),
      Product.aggregate([
        { $group: { _id: '$category', count: { $sum: 1 } } },
        { $lookup: { from: 'categories', localField: '_id', foreignField: '_id', as: 'cat' } },
        { $unwind: '$cat' },
        { $project: { _id: 0, name: '$cat.name', count: 1 } },
        { $sort: { count: -1 } },
      ]),
    ]);

  // Fill in days with zero sign-ups so the chart has a continuous axis.
  const counts = new Map(perDay.map((d) => [d._id, d.count]));
  const usersByDay = [];
  for (let i = DAYS - 1; i >= 0; i -= 1) {
    const date = new Date(Date.now() - i * 24 * 60 * 60 * 1000).toLocaleDateString('en-CA', { timeZone: timezone });
    usersByDay.push({ date, count: counts.get(date) || 0 });
  }

  res.json({
    counts: { products, categories, users, reviews, pendingReviews },
    recentProducts,
    recentUsers,
    usersByDay,
    productsByCategory: perCategory,
  });
});
