import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true,
    index: true,
  },
  password: {
    type: String,
    required: true,
  },
  name: {
    type: String,
    required: true,
    trim: true,
  },
  twoFactorEnabled: {
    type: Boolean,
    default: true,
  },
  twoFactorCode: {
    type: String,
    default: null,
  },
  twoFactorCodeExpires: {
    type: Date,
    default: null,
  },
  otpCode: {
    type: String,
    default: null,
  },
  otpCodeExpires: {
    type: Date,
    default: null,
  },
  isEmailVerified: {
    type: Boolean,
    default: false,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
  updatedAt: {
    type: Date,
    default: Date.now,
  },
});

// Индексы для производительности
userSchema.index({ twoFactorCode: 1 }, { sparse: true });
userSchema.index({ otpCode: 1 }, { sparse: true });

// Middleware для обновления updatedAt
userSchema.pre('save', function(next) {
  this.updatedAt = new Date();
  next();
});

const User = mongoose.model('User', userSchema);

export default User;
