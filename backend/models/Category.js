const mongoose = require('mongoose');
const { toSlug } = require('../utils/slug');

const categorySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Category name is required'],
      unique: true,
      trim: true,
      maxlength: [60, 'Name cannot exceed 60 characters'],
    },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    description: { type: String, trim: true, maxlength: [300, 'Description cannot exceed 300 characters'], default: '' },
    image: { type: String, default: '' },
  },
  { timestamps: true }
);

categorySchema.pre('validate', function makeSlug() {
  if (!this.slug && this.name) this.slug = toSlug(this.name);
});

categorySchema.set('toJSON', {
  transform: (_doc, ret) => {
    delete ret.__v;
    return ret;
  },
});

module.exports = mongoose.models.Category || mongoose.model('Category', categorySchema);
