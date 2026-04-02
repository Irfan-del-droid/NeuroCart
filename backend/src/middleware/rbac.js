const TeamMember = require('../models/TeamMember');

/**
 * Role-Based Access Control Middleware
 * Checks if the user has the required role within their workspace.
 * 
 * Usage: requireRole('owner', 'admin')
 */
const requireRole = (...allowedRoles) => async (req, res, next) => {
  try {
    if (!req.user || !req.workspaceId) {
      return res.status(401).json({ success: false, message: 'Authentication required' });
    }

    // Workspace owner always has access
    if (req.workspace && req.workspace.ownerId.toString() === req.user._id.toString()) {
      req.userRole = 'owner';
      return next();
    }

    // Check team membership
    const membership = await TeamMember.findOne({
      workspaceId: req.workspaceId,
      userId: req.user._id,
      inviteStatus: 'accepted',
    });

    if (!membership) {
      return res.status(403).json({ success: false, message: 'Not a member of this workspace' });
    }

    if (!allowedRoles.includes(membership.role)) {
      return res.status(403).json({
        success: false,
        message: `Requires one of: ${allowedRoles.join(', ')} role`,
      });
    }

    req.userRole = membership.role;
    req.permissions = membership.permissions;
    next();
  } catch (error) {
    next(error);
  }
};

/**
 * Permission-based access check
 * Usage: requirePermission('canManageStores')
 */
const requirePermission = (permission) => async (req, res, next) => {
  try {
    if (!req.user || !req.workspaceId) {
      return res.status(401).json({ success: false, message: 'Authentication required' });
    }

    // Owner has all permissions
    if (req.workspace && req.workspace.ownerId.toString() === req.user._id.toString()) {
      return next();
    }

    const membership = await TeamMember.findOne({
      workspaceId: req.workspaceId,
      userId: req.user._id,
      inviteStatus: 'accepted',
    });

    if (!membership || !membership.permissions[permission]) {
      return res.status(403).json({
        success: false,
        message: `Missing permission: ${permission}`,
      });
    }

    next();
  } catch (error) {
    next(error);
  }
};

module.exports = { requireRole, requirePermission };
