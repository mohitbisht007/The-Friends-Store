const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      minlength: [2, 'Name must be at least 2 characters'],
      maxlength: [80, 'Name cannot exceed 80 characters'],
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email address'],
    },
    // Hashed with bcrypt. Not present for accounts that only use Google sign-in.
    password: { type: String, minlength: [8, 'Password must be at least 8 characters'], select: false },
    googleId: { type: String, unique: true, sparse: true },
    profileImage: { type: String, default: '' },
    role: { type: String, enum: ['user', 'admin'], default: 'user' },
  },
  { timestamps: true }
);

userSchema.index({ createdAt: -1 });

userSchema.pre('save', async function hashPassword() {
  if (!this.isModified('password') || !this.password) return;
  this.password = await bcrypt.hash(this.password, 12);
});

userSchema.methods.comparePassword = function comparePassword(candidate) {
  if (!this.password) return Promise.resolve(false);
  return bcrypt.compare(candidate, this.password);
};

// Never leak the hash or Google id; expose simple booleans instead.
const publicTransform = (_doc, ret) => {
  ret.hasPassword = Boolean(ret.password);
  ret.hasGoogle = Boolean(ret.googleId);
  delete ret.password;
  delete ret.googleId;
  delete ret.__v;
  return ret;
};
userSchema.set('toJSON', { transform: publicTransform });
userSchema.set('toObject', { transform: publicTransform });

module.exports = mongoose.models.User || mongoose.model('User', userSchema);
