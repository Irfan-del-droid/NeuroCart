const mongoose = require('mongoose');

const subscriptionPlanSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      unique: true,
      enum: ['free', 'pro', 'enterprise'],
    },
    displayName: {
      type: String,
      required: true,
    },
    price: {
      monthly: { type: Number, default: 0 },
      yearly: { type: Number, default: 0 },
      currency: { type: String, default: 'USD' },
    },
    limits: {
      maxStores: { type: Number, default: 1 },
      maxSessionsPerMonth: { type: Number, default: 500 },
      maxEventsPerMonth: { type: Number, default: 10000 },
      maxTeamMembers: { type: Number, default: 1 },
      maxApiKeys: { type: Number, default: 1 },
      maxWebhooks: { type: Number, default: 0 },
    },
    features: [
      {
        name: String,
        enabled: { type: Boolean, default: true },
        description: String,
      },
    ],
    isActive: { type: Boolean, default: true },
    sortOrder: { type: Number, default: 0 },
  },
  { timestamps: true }
);

module.exports = mongoose.model('SubscriptionPlan', subscriptionPlanSchema);
