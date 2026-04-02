const mongoose = require('mongoose');

const recommendationSnapshotSchema = new mongoose.Schema(
  {
    storeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Store',
      required: true,
      index: true,
    },
    sessionId: {
      type: String,
      required: true,
      index: true,
    },
    fatigueScore: { type: Number, required: true },
    fatigueLevel: String,
    products: [
      {
        productId: String,
        name: String,
        price: Number,
        category: String,
        reason: String,
        confidenceScore: Number,
        position: Number,
      },
    ],
    strategy: {
      type: String,
      enum: ['fatigue_adjusted', 'content_based', 'popularity', 'value_based', 'hybrid'],
      default: 'fatigue_adjusted',
    },
    outcome: {
      type: String,
      enum: ['pending', 'viewed', 'clicked', 'converted', 'dismissed', 'expired'],
      default: 'pending',
    },
    selectedProductId: String,
    responseTimeMs: Number,
  },
  { timestamps: true }
);

recommendationSnapshotSchema.index({ storeId: 1, createdAt: -1 });

module.exports = mongoose.model('RecommendationSnapshot', recommendationSnapshotSchema);
