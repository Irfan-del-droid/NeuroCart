const mongoose = require('mongoose');

const productSchema = new mongoose.Schema(
  {
    tenantId: {
      type: String,
      required: true,
      index: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      trim: true,
    },
    price: {
      type: Number,
      required: true,
      min: 0,
    },
    originalPrice: {
      type: Number,
      min: 0,
    },
    category: {
      type: String,
      required: true,
      index: true,
    },
    tags: [String],
    images: [String],
    rating: {
      average: { type: Number, default: 0, min: 0, max: 5 },
      count: { type: Number, default: 0 },
    },
    stock: { type: Number, default: 100 },
    isFeatured: { type: Boolean, default: false },
    attributes: {
      type: Map,
      of: mongoose.Schema.Types.Mixed,
    },
    // AI-computed fields
    popularityScore: { type: Number, default: 0 },
    conversionRate: { type: Number, default: 0 },
    avgTimeSpent: { type: Number, default: 0 }, // seconds
    viewCount: { type: Number, default: 0 },
    cartAddCount: { type: Number, default: 0 },
    purchaseCount: { type: Number, default: 0 },
    // Content-based features for recommendation engine
    features: {
      priceRange: String, // budget, mid, premium, luxury
      targetAudience: [String],
      useCases: [String],
    },
  },
  { timestamps: true }
);

productSchema.index({ tenantId: 1, category: 1 });
productSchema.index({ tenantId: 1, popularityScore: -1 });

module.exports = mongoose.model('Product', productSchema);
