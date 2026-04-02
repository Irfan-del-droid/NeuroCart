const mongoose = require('mongoose');

const behaviorEventSchema = new mongoose.Schema({
  type: {
    type: String,
    enum: ['scroll', 'hover', 'click', 'filter', 'cart', 'view', 'search', 'compare', 'purchase'],
    required: true,
  },
  timestamp: { type: Date, default: Date.now },
  data: {
    productId: String,
    action: String,       // 'add' | 'remove' for cart; 'apply' | 'clear' for filter
    speed: Number,        // scroll speed px/s
    direction: String,    // 'up' | 'down'
    position: Number,     // scroll position %
    duration: Number,     // hover duration ms
    filterName: String,
    filterValue: mongoose.Schema.Types.Mixed,
    searchQuery: String,
    x: Number,
    y: Number,
  },
}, { _id: false });

const sessionSchema = new mongoose.Schema(
  {
    sessionId: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    tenantId: {
      type: String,
      required: true,
      index: true,
    },
    storeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Store',
      index: true,
    },
    userId: String, // anonymous or authenticated user
    userAgent: String,
    ipHash: String, // hashed for privacy
    startedAt: { type: Date, default: Date.now },
    lastActivity: { type: Date, default: Date.now },
    endedAt: Date,

    // Behavioral events
    events: [behaviorEventSchema],

    // Computed fatigue metrics (updated in real-time)
    fatigueScore: { type: Number, default: 0, min: 0, max: 100 },
    fatigueLevel: {
      type: String,
      enum: ['none', 'low', 'moderate', 'high', 'critical'],
      default: 'none',
    },
    cognitiveLoadScore: { type: Number, default: 0 },
    decisionConfidence: { type: Number, default: 100 }, // 0-100

    // Session-level aggregates (fast lookup)
    metrics: {
      totalScrollDistance: { type: Number, default: 0 },
      avgScrollSpeed: { type: Number, default: 0 },
      scrollSpeedVariance: { type: Number, default: 0 },
      filterChanges: { type: Number, default: 0 },
      uniqueProductsViewed: { type: Number, default: 0 },
      totalProductViews: { type: Number, default: 0 },
      repeatViewCount: { type: Number, default: 0 },
      cartAddCount: { type: Number, default: 0 },
      cartRemoveCount: { type: Number, default: 0 },
      sessionDurationMinutes: { type: Number, default: 0 },
      pageJumps: { type: Number, default: 0 }, // rapid scroll reversals
    },

    // Recommendations shown
    recommendationsShown: [String], // product IDs
    uiAdaptationTriggered: { type: Boolean, default: false },
    converted: { type: Boolean, default: false },
    conversionProductId: String,
  },
  { timestamps: true }
);

sessionSchema.index({ tenantId: 1, startedAt: -1 });
sessionSchema.index({ sessionId: 1, tenantId: 1 });

module.exports = mongoose.model('BehaviorSession', sessionSchema);
