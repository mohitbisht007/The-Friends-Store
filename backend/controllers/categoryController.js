const Category = require('../models/Category');
const Product = require('../models/Product');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const { resolveSlug } = require('../utils/slug');
const { removeImage } = require('../utils/storage');

exports.list = asyncHandler(async (_req, res) => {
  const [categories, counts] = await Promise.all([
    Category.find().sort({ createdAt: 1 }),
    Product.aggregate([{ $group: { _id: '$category', count: { $sum: 1 } } }]),
  ]);
  const countMap = new Map(counts.map((c) => [String(c._id), c.count]));
  res.json({
    categories: categories.map((c) => ({ ...c.toJSON(), productCount: countMap.get(String(c._id)) || 0 })),
  });
});

exports.create = asyncHandler(async (req, res) => {
  const { name, description, image } = req.body;
  const slug = await resolveSlug(Category, { slug: req.body.slug, name });
  const category = await Category.create({ name, slug, description, image });
  res.status(201).json({ category });
});

exports.update = asyncHandler(async (req, res) => {
  const category = await Category.findById(req.params.id);
  if (!category) throw new ApiError(404, 'Category not found');

  const { name, description, image } = req.body;
  if (name !== undefined) category.name = name;
  if (description !== undefined) category.description = description;
  if (req.body.slug !== undefined || name !== undefined) {
    category.slug = await resolveSlug(Category, { slug: req.body.slug || category.slug, name: category.name }, category._id);
  }
  if (image !== undefined) {
    if (category.image && category.image !== image) await removeImage(category.image);
    category.image = image;
  }

  await category.save();
  res.json({ category });
});

exports.remove = asyncHandler(async (req, res) => {
  const category = await Category.findById(req.params.id);
  if (!category) throw new ApiError(404, 'Category not found');

  const inUse = await Product.countDocuments({ category: category._id });
  if (inUse > 0) {
    throw new ApiError(409, `This category still has ${inUse} product${inUse === 1 ? '' : 's'}. Move or delete them first.`);
  }
  await removeImage(category.image);
  await category.deleteOne();
  res.json({ message: 'Category deleted' });
});
