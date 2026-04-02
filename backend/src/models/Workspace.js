const mongoose = require('mongoose');

const workspaceSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Workspace name is required'],
      trim: true,
      maxlength: [100, 'Workspace name cannot exceed 100 characters'],
    },
    slug: {
      type: String,
      unique: true,
      lowercase: true,
      trim: true,
    },
    ownerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    plan: {
      type: String,
      enum: ['free', 'pro', 'enterprise'],
      default: 'free',
    },
    settings: {
      timezone: { type: String, default: 'UTC' },
      dataRetentionDays: { type: Number, default: 90 },
      gdprEnabled: { type: Boolean, default: false },
      anonymizeIp: { type: Boolean, default: true },
      cookieConsent: { type: Boolean, default: false },
      weeklyReport: { type: Boolean, default: true },
      notificationEmail: { type: String },
    },
    limits: {
      maxStores: { type: Number, default: 1 },
      maxSessionsPerMonth: { type: Number, default: 500 },
      maxEventsPerMonth: { type: Number, default: 10000 },
      maxTeamMembers: { type: Number, default: 1 },
    },
    usage: {
      currentPeriodStart: { type: Date, default: Date.now },
      storesCount: { type: Number, default: 0 },
      sessionsThisMonth: { type: Number, default: 0 },
      eventsThisMonth: { type: Number, default: 0 },
    },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

// Auto-generate slug from name
workspaceSchema.pre('save', function (next) {
  if (this.isModified('name') && !this.slug) {
    this.slug = this.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '')
      + '-' + Date.now().toString(36);
  }
  next();
});

// Set plan-based limits
workspaceSchema.pre('save', function (next) {
  if (this.isModified('plan')) {
    const planLimits = {
      free: { maxStores: 1, maxSessionsPerMonth: 500, maxEventsPerMonth: 10000, maxTeamMembers: 1 },
      pro: { maxStores: 10, maxSessionsPerMonth: 25000, maxEventsPerMonth: 500000, maxTeamMembers: 5 },
      enterprise: { maxStores: -1, maxSessionsPerMonth: -1, maxEventsPerMonth: -1, maxTeamMembers: -1 },
    };
    this.limits = planLimits[this.plan] || planLimits.free;
  }
  next();
});

workspaceSchema.index({ ownerId: 1 });
workspaceSchema.index({ slug: 1 });

module.exports = mongoose.model('Workspace', workspaceSchema);
