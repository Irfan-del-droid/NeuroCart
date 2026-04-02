const mongoose = require('mongoose');

const storeVerificationSchema = new mongoose.Schema(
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
    method: {
      type: String,
      enum: ['meta', 'script', 'html', 'dns', 'manual'],
      required: true,
    },
    token: {
      type: String,
      required: true,
    },
    status: {
      type: String,
      enum: ['pending', 'checking', 'verified', 'failed'],
      default: 'pending',
    },
    verifiedAt: Date,
    lastCheckedAt: Date,
    attempts: { type: Number, default: 0 },
    maxAttempts: { type: Number, default: 10 },
    errorMessage: String,
    diagnostics: {
      httpStatus: Number,
      responseBody: String,
      tokenFound: Boolean,
      domainMatch: Boolean,
    },
    expiresAt: {
      type: Date,
      default: () => new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days
    },
  },
  { timestamps: true }
);

storeVerificationSchema.index({ storeId: 1, method: 1 });
storeVerificationSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

module.exports = mongoose.model('StoreVerification', storeVerificationSchema);
