const mongoose = require('mongoose');
const { v4: uuidv4 } = require('uuid');

const storeSchema = new mongoose.Schema(
  {
    workspaceId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Workspace',
      required: true,
      index: true,
    },
    name: {
      type: String,
      required: [true, 'Store name is required'],
      trim: true,
      maxlength: [200, 'Store name cannot exceed 200 characters'],
    },
    url: {
      type: String,
      required: [true, 'Website URL is required'],
      trim: true,
    },
    domain: {
      type: String,
      trim: true,
      index: true,
    },
    platformType: {
      type: String,
      enum: ['custom', 'shopify', 'woocommerce', 'headless', 'react', 'nextjs', 'other'],
      default: 'custom',
    },
    businessCategory: {
      type: String,
      enum: [
        'fashion', 'electronics', 'home_garden', 'beauty', 'sports',
        'food_beverage', 'health', 'toys', 'automotive', 'books',
        'jewelry', 'pet_supplies', 'office', 'other',
      ],
      default: 'other',
    },
    monthlyTraffic: {
      type: String,
      enum: ['under_1k', '1k_10k', '10k_50k', '50k_100k', '100k_500k', '500k_plus'],
      default: 'under_1k',
    },

    // Keys & Tokens
    siteKey: {
      type: String,
      unique: true,
      required: true,
    },
    apiKey: {
      type: String,
      unique: true,
      required: true,
    },
    verificationToken: {
      type: String,
      required: true,
    },

    // Status
    verificationStatus: {
      type: String,
      enum: ['pending', 'verified', 'failed', 'expired'],
      default: 'pending',
    },
    verificationMethod: {
      type: String,
      enum: ['meta', 'script', 'html', 'dns', 'manual', 'none'],
      default: 'none',
    },
    verifiedAt: Date,
    sdkStatus: {
      type: String,
      enum: ['inactive', 'active', 'error'],
      default: 'inactive',
    },
    connectionStatus: {
      type: String,
      enum: ['disconnected', 'connecting', 'connected'],
      default: 'disconnected',
    },

    // Tracking
    lastEventAt: Date,
    firstEventAt: Date,
    trackingEnabled: { type: Boolean, default: true },
    interventionsEnabled: { type: Boolean, default: false },
    sessionCount: { type: Number, default: 0 },
    totalEvents: { type: Number, default: 0 },

    // Domain allowlist for SDK origin validation
    allowedOrigins: [{ type: String }],

    // Store-level settings
    settings: {
      fatigueThreshold: { type: Number, default: 70 },
      sessionTimeout: { type: Number, default: 30 }, // minutes
      batchInterval: { type: Number, default: 3000 }, // ms
      maxBatchSize: { type: Number, default: 10 },
      enableScrollTracking: { type: Boolean, default: true },
      enableHoverTracking: { type: Boolean, default: true },
      enableCartTracking: { type: Boolean, default: true },
      enableFilterTracking: { type: Boolean, default: true },
    },

    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

// Auto-extract domain from URL
storeSchema.pre('save', function (next) {
  if (this.isModified('url')) {
    try {
      const urlObj = new URL(this.url.startsWith('http') ? this.url : `https://${this.url}`);
      this.domain = urlObj.hostname;
      if (!this.allowedOrigins || this.allowedOrigins.length === 0) {
        this.allowedOrigins = [urlObj.origin];
      }
    } catch (e) {
      // Keep raw URL as domain fallback
      this.domain = this.url.replace(/https?:\/\//, '').split('/')[0];
    }
  }
  next();
});

// Generate keys on creation
storeSchema.statics.generateKeys = function () {
  return {
    siteKey: `nc_site_${uuidv4().replace(/-/g, '').slice(0, 24)}`,
    apiKey: `nc_api_${uuidv4().replace(/-/g, '')}`,
    verificationToken: `nc_verify_${uuidv4().replace(/-/g, '')}`,
  };
};

storeSchema.index({ workspaceId: 1, isActive: 1 });
storeSchema.index({ siteKey: 1 });
storeSchema.index({ apiKey: 1 });
storeSchema.index({ domain: 1 });

module.exports = mongoose.model('Store', storeSchema);
