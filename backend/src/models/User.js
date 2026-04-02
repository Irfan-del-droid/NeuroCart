const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      maxlength: [100, 'Name cannot exceed 100 characters'],
    },
    workspaceId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Workspace',
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Please enter a valid email'],
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: [6, 'Password must be at least 6 characters'],
      select: false,
    },
    role: {
      type: String,
      enum: ['admin', 'merchant', 'user'],
      default: 'merchant',
    },
    plan: {
      type: String,
      enum: ['free', 'pro', 'enterprise'],
      default: 'free',
    },
    apiKey: {
      type: String,
      unique: true,
      sparse: true,
    },
    tenantId: {
      type: String,
      unique: true,
      sparse: true,
    },
    refreshToken: {
      type: String,
      select: false,
    },
    resetPasswordToken: String,
    resetPasswordExpires: Date,
    usage: {
      eventsTracked: { type: Number, default: 0 },
      sessionsAnalyzed: { type: Number, default: 0 },
      apiCalls: { type: Number, default: 0 },
      resetDate: { type: Date, default: Date.now },
    },
    isActive: { type: Boolean, default: true },
    lastLogin: { type: Date },
    avatarUrl: String,
    company: String,
    phone: String,
  },
  { timestamps: true }
);

// Hash password before save
userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

// Generate API key on creation
userSchema.pre('save', function (next) {
  if (!this.apiKey) {
    const { v4: uuidv4 } = require('uuid');
    this.apiKey = `nc_${uuidv4().replace(/-/g, '')}`;
    this.tenantId = `tenant_${uuidv4().replace(/-/g, '').slice(0, 16)}`;
  }
  next();
});

userSchema.methods.comparePassword = async function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

userSchema.methods.toSafeObject = function () {
  const obj = this.toObject();
  delete obj.password;
  return obj;
};

module.exports = mongoose.model('User', userSchema);
