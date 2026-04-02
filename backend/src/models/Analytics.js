const mongoose = require('mongoose');

const analyticsSchema = new mongoose.Schema(
  {
    tenantId: { type: String, required: true, index: true },
    date: { type: Date, required: true },
    period: { type: String, enum: ['hourly', 'daily', 'weekly', 'monthly'], default: 'daily' },

    // Traffic
    totalSessions: { type: Number, default: 0 },
    uniqueUsers: { type: Number, default: 0 },
    newUsers: { type: Number, default: 0 },

    // Fatigue metrics
    avgFatigueScore: { type: Number, default: 0 },
    highFatigueSessions: { type: Number, default: 0 },
    fatigueDistribution: {
      none: { type: Number, default: 0 },
      low: { type: Number, default: 0 },
      moderate: { type: Number, default: 0 },
      high: { type: Number, default: 0 },
      critical: { type: Number, default: 0 },
    },

    // Conversions
    totalConversions: { type: Number, default: 0 },
    conversionRate: { type: Number, default: 0 },
    adaptationTriggered: { type: Number, default: 0 },
    adaptationConversions: { type: Number, default: 0 }, // conversions after adaptation
    adaptationLift: { type: Number, default: 0 }, // % improvement

    // Products
    topViewedProducts: [{ productId: String, views: Number }],
    topConvertedProducts: [{ productId: String, conversions: Number }],
    abandonedProducts: [{ productId: String, abandonments: Number }],

    // Heatmap data (page scroll depth distribution)
    scrollDepthDistribution: {
      d25: { type: Number, default: 0 },
      d50: { type: Number, default: 0 },
      d75: { type: Number, default: 0 },
      d100: { type: Number, default: 0 },
    },
  },
  { timestamps: true }
);

analyticsSchema.index({ tenantId: 1, date: -1 });

module.exports = mongoose.model('Analytics', analyticsSchema);
