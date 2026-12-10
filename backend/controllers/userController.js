const User = require('../models/User');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const { escapeRegex } = require('../utils/slug');

exports.list = asyncHandler(async (req, res) => {
  const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
  const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 20, 1), 100);

  const filter = {};
  if (req.query.search && String(req.query.search).trim()) {
    const rx = { $regex: escapeRegex(String(req.query.search).trim()), $options: 'i' };
    filter.$or = [{ name: rx }, { email: rx }];
  }
  if (['user', 'admin'].includes(req.query.role)) filter.role = req.query.role;

  const [users, total] = await Promise.all([
    // +password / googleId are only used to compute the hasPassword / hasGoogle flags; they are stripped in toJSON.
    User.find(filter).select('+password').sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit),
    User.countDocuments(filter),
  ]);

  res.json({ users, pagination: { page, limit, total, pages: Math.ceil(total / limit) } });
});

exports.getById = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id).select('+password');
  if (!user) throw new ApiError(404, 'User not found');
  res.json({ user });
});
