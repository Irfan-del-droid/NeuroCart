const mongoose = require('mongoose');

const interventionEventSchema = new mongoose.Schema(
  {
    storeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Store',
      required: true,
      index: true,
    },
    workspaceId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Workspace',
      required: true,
    },
    sessionId: {
      type: String,
      required: true,
      index: true,
    },
    ruleId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'InterventionRule',
      required: true,
    },
    type: {
      type: String,
      enum: [
        'recommendation_popup',
        'comparison_panel',
        'smart_prompt',
        'shortlist_mode',
        'decision_drawer',
        'best_value_badge',
        'simplify_filters',
      ],
      required: true,
    },
    fatigueScoreAtTrigger: {
      type: Number,
      required: true,
    },
    fatigueLevelAtTrigger: {
      type: String,
      enum: ['none', 'low', 'moderate', 'high', 'critical'],
    },
    outcome: {
      type: String,
      enum: ['shown', 'dismissed', 'engaged', 'converted', 'expired'],
      default: 'shown',
    },
    engagementData: {
      clickedProducts: [String],
      timeSpentMs: Number,
      scrolledInIntervention: Boolean,
    },
    responseTimeMs: Number, // time from show to first interaction
    productsRecommended: [String],
    productSelected: String,
  },
  { timestamps: true }
);

interventionEventSchema.index({ storeId: 1, createdAt: -1 });
interventionEventSchema.index({ ruleId: 1, outcome: 1 });
interventionEventSchema.index({ sessionId: 1 });

module.exports = mongoose.model('InterventionEvent', interventionEventSchema);
