const AuditLog = require('../models/AuditLog');

/**
 * Audit Logger Middleware Factory
 * Creates middleware that logs specific actions to AuditLog.
 *
 * Usage: auditLog('store.create')
 */
const auditLog = (action, getDetails) => async (req, res, next) => {
  // Store original json method to intercept response
  const originalJson = res.json.bind(res);

  res.json = function (body) {
    // Only log successful actions
    if (res.statusCode >= 200 && res.statusCode < 300 && body?.success !== false) {
      const logEntry = {
        workspaceId: req.workspaceId,
        userId: req.user?._id,
        action,
        resource: req.baseUrl?.split('/').pop(),
        resourceId: req.params?.id || body?.data?._id,
        details: getDetails ? getDetails(req, body) : {
          method: req.method,
          path: req.originalUrl,
          params: req.params,
        },
        ipAddress: req.headers['x-forwarded-for']?.split(',')[0] || req.ip,
        userAgent: req.headers['user-agent'],
        status: 'success',
      };

      // Non-blocking log write
      AuditLog.create(logEntry).catch((err) =>
        console.error('Audit log write failed:', err.message)
      );
    }

    return originalJson(body);
  };

  next();
};

/**
 * Log failed actions (attach to error handler)
 */
const logFailedAction = async (action, req, error) => {
  try {
    await AuditLog.create({
      workspaceId: req.workspaceId,
      userId: req.user?._id,
      action,
      details: { error: error.message, path: req.originalUrl },
      ipAddress: req.headers['x-forwarded-for']?.split(',')[0] || req.ip,
      userAgent: req.headers['user-agent'],
      status: 'failure',
    });
  } catch (err) {
    console.error('Failed action audit log error:', err.message);
  }
};

module.exports = { auditLog, logFailedAction };
