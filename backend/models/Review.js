const mongoose = require('mongoose');

const reviewSchema = new mongoose.Schema(
  {
    // A review written by a signed-in customer. Omitted for testimonials the admin adds by hand.
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    // Omitted for general store testimonials that are not about one product.
    product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product' },
    reviewerName: { type: String, trim: true, maxlength: 80, default: '' },
    reviewerImage: { type: String, default: '' },
    rating: {
      type: Number,
      required: [true, 'Rating is required'],
      min: [1, 'Rating must be between 1 and 5'],
      max: [5, 'Rating must be between 1 and 5'],
    },
    comment: {
      type: String,
      required: [true, 'Please write a few words about your experience'],
      trim: true,
      minlength: [5, 'Review is too short'],
      maxlength: [1000, 'Review cannot exceed 1000 characters'],
    },
    status: { type: String, enum: ['pending', 'approved', 'rejected'], default: 'pending', index: true },
  },
  { timestamps: true }
);

reviewSchema.index({ product: 1, status: 1, createdAt: -1 });
// One review per customer per product
reviewSchema.index(
  { user: 1, product: 1 },
  { unique: true, partialFilterExpression: { user: { $type: 'objectId' }, product: { $type: 'objectId' } } }
);

reviewSchema.set('toJSON', {
  transform: (_doc, ret) => {
    delete ret.__v;
    return ret;
  },
});

module.exports = mongoose.models.Review || mongoose.model('Review', reviewSchema);
