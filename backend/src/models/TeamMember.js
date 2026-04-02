const mongoose = require('mongoose');

const teamMemberSchema = new mongoose.Schema(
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
      sparse: true,
    },
    role: {
      type: String,
      enum: ['owner', 'admin', 'member', 'viewer'],
      default: 'member',
    },
    inviteEmail: {
      type: String,
      lowercase: true,
      trim: true,
    },
    inviteStatus: {
      type: String,
      enum: ['pending', 'accepted', 'declined', 'expired'],
      default: 'pending',
    },
    invitedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    inviteToken: String,
    inviteExpiresAt: Date,
    acceptedAt: Date,
    permissions: {
      canManageStores: { type: Boolean, default: false },
      canManageTeam: { type: Boolean, default: false },
      canManageBilling: { type: Boolean, default: false },
      canViewAnalytics: { type: Boolean, default: true },
      canManageInterventions: { type: Boolean, default: false },
      canManageApiKeys: { type: Boolean, default: false },
      canManageWebhooks: { type: Boolean, default: false },
    },
    lastActiveAt: Date,
  },
  { timestamps: true }
);

// Set default permissions based on role
teamMemberSchema.pre('save', function (next) {
  if (this.isModified('role')) {
    const rolePerms = {
      owner: { canManageStores: true, canManageTeam: true, canManageBilling: true, canViewAnalytics: true, canManageInterventions: true, canManageApiKeys: true, canManageWebhooks: true },
      admin: { canManageStores: true, canManageTeam: true, canManageBilling: false, canViewAnalytics: true, canManageInterventions: true, canManageApiKeys: true, canManageWebhooks: true },
      member: { canManageStores: false, canManageTeam: false, canManageBilling: false, canViewAnalytics: true, canManageInterventions: true, canManageApiKeys: false, canManageWebhooks: false },
      viewer: { canManageStores: false, canManageTeam: false, canManageBilling: false, canViewAnalytics: true, canManageInterventions: false, canManageApiKeys: false, canManageWebhooks: false },
    };
    this.permissions = rolePerms[this.role] || rolePerms.viewer;
  }
  next();
});

teamMemberSchema.index({ workspaceId: 1, userId: 1 }, { unique: true, sparse: true });
teamMemberSchema.index({ inviteEmail: 1, inviteStatus: 1 });

module.exports = mongoose.model('TeamMember', teamMemberSchema);
