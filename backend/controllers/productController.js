const isObjectId = require('../utils/objectId');
const Product = require('../models/Product');
const Category = require('../models/Category');
const Review = require('../models/Review');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const { resolveSlug, escapeRegex } = require('../utils/slug');
const { removeImage } = require('../utils/storage');

const SORTS = {
  newest: { createdAt: -1, _id: -1 },
  'price-asc': { price: 1, _id: 1 },
  'price-desc': { price: -1, _id: 1 },
  'name-asc': { name: 1, _id: 1 },
};

const cleanList = (value) =>
  (Array.isArray(value) ? value : [])
    .map((v) => String(v).trim())
    .filter(Boolean);

const toNumberOrNull = (v) => (v === '' || v === null || v === undefined ? null : Number(v));

async function ensureCategory(id) {
  if (!(await Category.exists({ _id: id }))) throw new ApiError(422, 'The selected category does not exist.');
}

/* ───────────── Public ───────────── */

exports.list = asyncHandler(async (req, res) => {
  const { search, category, minPrice, maxPrice, featured, available, exclude } = req.query;
  const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
  const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 12, 1), 50);

  const filter = {};
  if (search && String(search).trim()) filter.name = { $regex: escapeRegex(String(search).trim()), $options: 'i' };

  if (category) {
    if (isObjectId(category)) {
      filter.category = category;
    } else {
      const cat = await Category.findOne({ slug: String(category).toLowerCase() }).select('_id');
      if (!cat) return res.json({ products: [], pagination: { page, limit, total: 0, pages: 0 } });
      filter.category = cat._id;
    }
  }

  const min = Number(minPrice);
  const max = Number(maxPrice);
  if (minPrice !== undefined && minPrice !== '' && !Number.isNaN(min)) filter.price = { ...filter.price, $gte: min };
  if (maxPrice !== undefined && maxPrice !== '' && !Number.isNaN(max)) filter.price = { ...filter.price, $lte: max };

  if (featured === 'true') filter.isFeatured = true;
  if (available === 'true') filter.isAvailable = true;
  if (exclude && isObjectId(exclude)) filter._id = { $ne: exclude };

  const sort = SORTS[req.query.sort] || SORTS.newest;

  const [products, total] = await Promise.all([
    Product.find(filter)
      .populate('category', 'name slug')
      .sort(sort)
      .skip((page - 1) * limit)
      .limit(limit),
    Product.countDocuments(filter),
  ]);

  res.json({ products, pagination: { page, limit, total, pages: Math.ceil(total / limit) } });
});

exports.getBySlug = asyncHandler(async (req, res) => {
  const product = await Product.findOne({ slug: req.params.slug.toLowerCase() }).populate('category', 'name slug');
  if (!product) throw new ApiError(404, 'Product not found');

  const [related, ratingAgg] = await Promise.all([
    Product.find({ category: product.category?._id, _id: { $ne: product._id } })
      .populate('category', 'name slug')
      .sort({ isFeatured: -1, createdAt: -1 })
      .limit(4),
    Review.aggregate([
      { $match: { product: product._id, status: 'approved' } },
      { $group: { _id: null, average: { $avg: '$rating' }, count: { $sum: 1 } } },
    ]),
  ]);

  const rating = ratingAgg[0]
    ? { average: Math.round(ratingAgg[0].average * 10) / 10, count: ratingAgg[0].count }
    : { average: 0, count: 0 };

  res.json({ product, related, rating });
});

/* ───────────── Admin ───────────── */

exports.getById = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id).populate('category', 'name slug');
  if (!product) throw new ApiError(404, 'Product not found');
  res.json({ product });
});

exports.create = asyncHandler(async (req, res) => {
  const b = req.body;
  await ensureCategory(b.category);
  const slug = await resolveSlug(Product, { slug: b.slug, name: b.name });

  const product = await Product.create({
    name: b.name,
    slug,
    shortDescription: b.shortDescription || '',
    description: b.description || '',
    price: b.price,
    originalPrice: toNumberOrNull(b.originalPrice),
    images: cleanList(b.images),
    category: b.category,
    hamperContents: cleanList(b.hamperContents),
    customizationInfo: b.customizationInfo || '',
    isFeatured: Boolean(b.isFeatured),
    isAvailable: b.isAvailable === undefined ? true : Boolean(b.isAvailable),
  });
  await product.populate('category', 'name slug');
  res.status(201).json({ product });
});

exports.update = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) throw new ApiError(404, 'Product not found');
  const b = req.body;

  if (b.category !== undefined) {
    await ensureCategory(b.category);
    product.category = b.category;
  }
  if (b.name !== undefined) product.name = b.name;
  if (b.slug !== undefined && b.slug !== '') {
    product.slug = await resolveSlug(Product, { slug: b.slug, name: product.name }, product._id);
  }
  if (b.shortDescription !== undefined) product.shortDescription = b.shortDescription;
  if (b.description !== undefined) product.description = b.description;
  if (b.price !== undefined) product.price = b.price;
  if (b.originalPrice !== undefined) product.originalPrice = toNumberOrNull(b.originalPrice);
  if (b.hamperContents !== undefined) product.hamperContents = cleanList(b.hamperContents);
  if (b.customizationInfo !== undefined) product.customizationInfo = b.customizationInfo;
  if (b.isFeatured !== undefined) product.isFeatured = Boolean(b.isFeatured);
  if (b.isAvailable !== undefined) product.isAvailable = Boolean(b.isAvailable);

  if (b.images !== undefined) {
    const next = cleanList(b.images);
    const removed = product.images.filter((img) => !next.includes(img));
    product.images = next;
    await Promise.all(removed.map(removeImage));
  }

  await product.save();
  await product.populate('category', 'name slug');
  res.json({ product });
});

exports.remove = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) throw new ApiError(404, 'Product not found');

  await Promise.all(product.images.map(removeImage));
  await Review.deleteMany({ product: product._id });
  await product.deleteOne();
  res.json({ message: 'Product deleted' });
});
