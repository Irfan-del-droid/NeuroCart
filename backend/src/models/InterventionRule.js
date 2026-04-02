const mongoose = require('mongoose');

const interventionRuleSchema = new mongoose.Schema(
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
    name: {
      type: String,
      required: [true, 'Rule name is required'],
      trim: true,
      maxlength: 100,
    },
    description: {
      type: String,
      maxlength: 500,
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
    triggerCondition: {
      fatigueLevel: {
        type: String,
        enum: ['low', 'moderate', 'high', 'critical'],
        default: 'high',
      },
      minFatigueScore: { type: Number, default: 70, min: 0, max: 100 },
      minSessionDuration: { type: Number, default: 0 }, // seconds
      minProductViews: { type: Number, default: 0 },
      requireCartActivity: { type: Boolean, default: false },
    },
    config: {
      title: { type: String, default: 'Need help choosing?' },
      message: { type: String },
      maxProducts: { type: Number, default: 3 },
      position: {
        type: String,
        enum: ['bottom-right', 'bottom-left', 'center', 'top-right', 'slide-in'],
        default: 'bottom-right',
      },
      theme: {
        type: String,
        enum: ['light', 'dark', 'auto', 'brand'],
        default: 'auto',
      },
      delay: { type: Number, default: 0 }, // ms delay before showing
      dismissable: { type: Boolean, default: true },
      showOnce: { type: Boolean, default: false },
      cooldownMinutes: { type: Number, default: 5 },
    },
    enabled: { type: Boolean, default: true },
    priority: { type: Number, default: 0 }, // higher = fires first
    stats: {
      timesTriggered: { type: Number, default: 0 },
      timesEngaged: { type: Number, default: 0 },
      timesDismissed: { type: Number, default: 0 },
      conversions: { type: Number, default: 0 },
    },
  },
  { timestamps: true }
);

interventionRuleSchema.index({ storeId: 1, enabled: 1, priority: -1 });

module.exports = mongoose.model('InterventionRule', interventionRuleSchema);
