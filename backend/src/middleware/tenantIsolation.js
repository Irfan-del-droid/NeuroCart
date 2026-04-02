const Workspace = require('../models/Workspace');
const TeamMember = require('../models/TeamMember');

/**
 * Tenant Isolation Middleware
 * Extracts workspace context from authenticated user and attaches to request.
 * Ensures all subsequent queries are scoped to the user's workspace.
 */
const tenantIsolation = async (req, res, next) => {
  try {
    if (!req.user) {
      return res.status(401).json({ success: false, message: 'Authentication required' });
    }

    const workspaceId = req.user.workspaceId;

    if (!workspaceId) {
      return res.status(403).json({ success: false, message: 'No workspace associated with this account' });
    }

    const workspace = await Workspace.findById(workspaceId);
    if (!workspace || !workspace.isActive) {
      return res.status(403).json({ success: false, message: 'Workspace not found or inactive' });
    }

    // Attach workspace context
    req.workspace = workspace;
    req.workspaceId = workspace._id;
    req.tenantId = req.user.tenantId;

    next();
  } catch (error) {
    next(error);
  }
};

/**
 * Validate that a resource belongs to the user's workspace
 */
const validateOwnership = (model) => async (req, res, next) => {
  try {
    const resourceId = req.params.id || req.params.storeId;
    if (!resourceId) return next();

    const resource = await model.findById(resourceId);
    if (!resource) {
      return res.status(404).json({ success: false, message: 'Resource not found' });
    }

    if (resource.workspaceId && resource.workspaceId.toString() !== req.workspaceId.toString()) {
      return res.status(403).json({ success: false, message: 'Access denied: resource belongs to another workspace' });
    }

    req.resource = resource;
    next();
  } catch (error) {
    next(error);
  }
};

module.exports = { tenantIsolation, validateOwnership };
