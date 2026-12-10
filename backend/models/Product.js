const mongoose = require('mongoose');
const { toSlug } = require('../utils/slug');

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Product name is required'],
      trim: true,
      maxlength: [120, 'Name cannot exceed 120 characters'],
    },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    shortDescription: { type: String, trim: true, maxlength: [200, 'Short description cannot exceed 200 characters'], default: '' },
    description: { type: String, trim: true, maxlength: [4000, 'Description is too long'], default: '' },
    price: { type: Number, required: [true, 'Price is required'], min: [0, 'Price cannot be negative'] },
    originalPrice: {
      type: Number,
      min: [0, 'Original price cannot be negative'],
      default: null,
      validate: {
        validator(value) {
          return value == null || value >= this.price;
        },
        message: 'Original price must be greater than or equal to the selling price',
      },
    },
    images: { type: [String], default: [] },
    category: { type: mongoose.Schema.Types.ObjectId, ref: 'Category', required: [true, 'Category is required'], index: true },
    hamperContents: { type: [String], default: [] },
    customizationInfo: { type: String, trim: true, maxlength: [1000, 'Customization info is too long'], default: '' },
    isFeatured: { type: Boolean, default: false, index: true },
    isAvailable: { type: Boolean, default: true },
  },
  { timestamps: true, toJSON: { virtuals: true }, toObject: { virtuals: true } }
);

productSchema.index({ createdAt: -1 });
productSchema.index({ price: 1 });
productSchema.index({ name: 1 });

productSchema.virtual('discountPercent').get(function discountPercent() {
  if (this.originalPrice && this.originalPrice > this.price) {
    return Math.round(((this.originalPrice - this.price) / this.originalPrice) * 100);
  }
  return 0;
});

productSchema.pre('validate', function makeSlug() {
  if (!this.slug && this.name) this.slug = toSlug(this.name);
});

productSchema.set('toJSON', {
  virtuals: true,
  transform: (_doc, ret) => {
    delete ret.__v;
    delete ret.id;
    return ret;
  },
});

module.exports = mongoose.models.Product || mongoose.model('Product', productSchema);
