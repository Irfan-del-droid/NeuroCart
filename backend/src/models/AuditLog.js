const mongoose = require('mongoose');

const auditLogSchema = new mongoose.Schema(
  {
    workspaceId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Workspace',
      required: true,
      index: true,
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    action: {
      type: String,
      required: true,
      enum: [
        'user.login',
        'user.register',
        'user.password_reset',
        'user.profile_update',
        'workspace.update',
        'store.create',
        'store.update',
        'store.delete',
        'store.verify',
        'store.connect',
        'store.disconnect',
        'intervention.create',
        'intervention.update',
        'intervention.delete',
        'team.invite',
        'team.remove',
        'team.role_change',
        'apikey.create',
        'apikey.rotate',
        'apikey.revoke',
        'webhook.create',
        'webhook.update',
        'webhook.delete',
        'billing.upgrade',
        'billing.downgrade',
        'settings.update',
        'data.export',
        'data.delete',
      ],
    },
    resource: {
      type: String, // e.g., 'Store', 'InterventionRule', 'TeamMember'
    },
    resourceId: {
      type: mongoose.Schema.Types.ObjectId,
    },
    details: {
      type: mongoose.Schema.Types.Mixed,
    },
    ipAddress: String,
    userAgent: String,
    status: {
      type: String,
      enum: ['success', 'failure', 'warning'],
      default: 'success',
    },
  },
  { timestamps: true }
);

auditLogSchema.index({ workspaceId: 1, createdAt: -1 });
auditLogSchema.index({ userId: 1, action: 1 });

module.exports = mongoose.model('AuditLog', auditLogSchema);
