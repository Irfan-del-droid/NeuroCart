const mongoose = require('mongoose');
const crypto = require('crypto');

const webhookEndpointSchema = new mongoose.Schema(
  {
    workspaceId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Workspace',
      required: true,
      index: true,
    },
    url: {
      type: String,
      required: [true, 'Webhook URL is required'],
      trim: true,
    },
    description: {
      type: String,
      maxlength: 500,
    },
    events: [
      {
        type: String,
        enum: [
          'session.started',
          'session.ended',
          'fatigue.high',
          'fatigue.critical',
          'intervention.fired',
          'intervention.engaged',
          'intervention.converted',
          'store.connected',
          'store.disconnected',
          'usage.limit_approaching',
          'usage.limit_reached',
        ],
      },
    ],
    secret: {
      type: String,
      required: true,
    },
    isActive: { type: Boolean, default: true },
    lastTriggeredAt: Date,
    lastResponseStatus: Number,
    lastResponseBody: String,
    failureCount: { type: Number, default: 0 },
    maxFailures: { type: Number, default: 10 },
    disabledAt: Date,
    headers: {
      type: Map,
      of: String,
    },
  },
  { timestamps: true }
);

// Auto-generate secret on creation
webhookEndpointSchema.pre('save', function (next) {
  if (!this.secret) {
    this.secret = `whsec_${crypto.randomBytes(32).toString('hex')}`;
  }
  next();
});

// Generate HMAC signature for payload
webhookEndpointSchema.methods.signPayload = function (payload) {
  const timestamp = Math.floor(Date.now() / 1000);
  const signedPayload = `${timestamp}.${JSON.stringify(payload)}`;
  const signature = crypto
    .createHmac('sha256', this.secret)
    .update(signedPayload)
    .digest('hex');
  return { signature: `v1=${signature}`, timestamp };
};

webhookEndpointSchema.index({ workspaceId: 1, isActive: 1 });

module.exports = mongoose.model('WebhookEndpoint', webhookEndpointSchema);
