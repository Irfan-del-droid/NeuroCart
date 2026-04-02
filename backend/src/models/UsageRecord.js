const mongoose = require('mongoose');

const usageRecordSchema = new mongoose.Schema(
  {
    workspaceId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Workspace',
      required: true,
      index: true,
    },
    period: {
      type: String, // Format: 'YYYY-MM'
      required: true,
    },
    eventsIngested: { type: Number, default: 0 },
    sessionsAnalyzed: { type: Number, default: 0 },
    interventionsFired: { type: Number, default: 0 },
    apiCalls: { type: Number, default: 0 },
    recommendationsServed: { type: Number, default: 0 },
    storesActive: { type: Number, default: 0 },
    peakConcurrentSessions: { type: Number, default: 0 },
    bandwidth: {
      sdkRequests: { type: Number, default: 0 },
      dataTransferMB: { type: Number, default: 0 },
    },
    dailyBreakdown: [
      {
        date: String,
        events: { type: Number, default: 0 },
        sessions: { type: Number, default: 0 },
        interventions: { type: Number, default: 0 },
      },
    ],
  },
  { timestamps: true }
);

usageRecordSchema.index({ workspaceId: 1, period: 1 }, { unique: true });

module.exports = mongoose.model('UsageRecord', usageRecordSchema);
