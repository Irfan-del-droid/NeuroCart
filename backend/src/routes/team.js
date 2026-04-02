const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const { tenantIsolation } = require('../middleware/tenantIsolation');
const { requireRole } = require('../middleware/rbac');
const { auditLog } = require('../middleware/auditLogger');
const TeamMember = require('../models/TeamMember');
const User = require('../models/User');
const Workspace = require('../models/Workspace');
const { v4: uuidv4 } = require('uuid');

router.use(protect, tenantIsolation);

// @route   GET /api/team
router.get('/', async (req, res, next) => {
  try {
    const members = await TeamMember.find({ workspaceId: req.workspaceId })
      .populate('userId', 'name email avatarUrl lastLogin')
      .populate('invitedBy', 'name email')
      .sort({ role: 1, createdAt: 1 })
      .lean();

    res.json({ success: true, data: members });
  } catch (error) {
    next(error);
  }
});

// @route   POST /api/team/invite
router.post(
  '/invite',
  requireRole('owner', 'admin'),
  auditLog('team.invite'),
  async (req, res, next) => {
    try {
      const { email, role = 'member' } = req.body;
      if (!email) return res.status(400).json({ success: false, message: 'Email is required' });

      // Check workspace team limit
      const workspace = await Workspace.findById(req.workspaceId);
      const currentCount = await TeamMember.countDocuments({ workspaceId: req.workspaceId });
      if (workspace.limits.maxTeamMembers !== -1 && currentCount >= workspace.limits.maxTeamMembers) {
        return res.status(403).json({ success: false, message: `Team member limit reached for ${workspace.plan} plan` });
      }

      // Check if already invited
      const existing = await TeamMember.findOne({ workspaceId: req.workspaceId, inviteEmail: email });
      if (existing) {
        return res.status(409).json({ success: false, message: 'This email has already been invited' });
      }

      // Check if user exists
      const existingUser = await User.findOne({ email });

      const member = await TeamMember.create({
        workspaceId: req.workspaceId,
        userId: existingUser?._id,
        role,
        inviteEmail: email,
        inviteStatus: existingUser ? 'accepted' : 'pending',
        invitedBy: req.user._id,
        inviteToken: uuidv4(),
        inviteExpiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        acceptedAt: existingUser ? new Date() : undefined,
      });

      // If user exists, update their workspace
      if (existingUser && !existingUser.workspaceId) {
        existingUser.workspaceId = req.workspaceId;
        await existingUser.save();
      }

      // TODO: Send invite email in production
      console.log(`[Team Invite] ${email} invited to workspace ${req.workspaceId} with role ${role}`);

      res.status(201).json({ success: true, data: member });
    } catch (error) {
      next(error);
    }
  }
);

// @route   PATCH /api/team/:id/role
router.patch(
  '/:id/role',
  requireRole('owner', 'admin'),
  auditLog('team.role_change'),
  async (req, res, next) => {
    try {
      const { role } = req.body;
      if (!['admin', 'member', 'viewer'].includes(role)) {
        return res.status(400).json({ success: false, message: 'Invalid role' });
      }

      const member = await TeamMember.findOneAndUpdate(
        { _id: req.params.id, workspaceId: req.workspaceId },
        { role },
        { new: true }
      );

      if (!member) {
        return res.status(404).json({ success: false, message: 'Team member not found' });
      }

      res.json({ success: true, data: member });
    } catch (error) {
      next(error);
    }
  }
);

// @route   DELETE /api/team/:id
router.delete(
  '/:id',
  requireRole('owner', 'admin'),
  auditLog('team.remove'),
  async (req, res, next) => {
    try {
      const member = await TeamMember.findOne({ _id: req.params.id, workspaceId: req.workspaceId });
      if (!member) {
        return res.status(404).json({ success: false, message: 'Team member not found' });
      }

      if (member.role === 'owner') {
        return res.status(403).json({ success: false, message: 'Cannot remove workspace owner' });
      }

      await member.deleteOne();
      res.json({ success: true, message: 'Team member removed' });
    } catch (error) {
      next(error);
    }
  }
);

module.exports = router;
