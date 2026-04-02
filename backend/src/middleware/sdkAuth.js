const Store = require('../models/Store');
const rateLimit = require('express-rate-limit');

/**
 * SDK Authentication Middleware
 * Validates SDK requests using site key from header or query.
 * Checks origin/domain allowlist.
 */
const sdkAuth = async (req, res, next) => {
  try {
    const siteKey = req.headers['x-site-key'] || req.query.siteKey || req.body?.siteKey;

    if (!siteKey) {
      return res.status(401).json({
        success: false,
        message: 'Site key is required. Include x-site-key header.',
      });
    }

    const store = await Store.findOne({ siteKey, isActive: true });
    if (!store) {
      return res.status(401).json({
        success: false,
        message: 'Invalid or inactive site key',
      });
    }

    // Validate origin if present
    const origin = req.headers.origin || req.headers.referer;
    if (origin && store.allowedOrigins.length > 0) {
      const originUrl = new URL(origin);
      const isAllowed = store.allowedOrigins.some((allowed) => {
        try {
          const allowedUrl = new URL(allowed);
          return originUrl.hostname === allowedUrl.hostname;
        } catch {
          return originUrl.hostname === allowed;
        }
      });

      if (!isAllowed) {
        return res.status(403).json({
          success: false,
          message: 'Origin not in allowed domains for this site key',
        });
      }
    }

    // Check if tracking is enabled
    if (!store.trackingEnabled) {
      return res.status(403).json({
        success: false,
        message: 'Tracking is disabled for this store',
      });
    }

    // Attach store context
    req.store = store;
    req.storeId = store._id;
    req.workspaceId = store.workspaceId;

    next();
  } catch (error) {
    next(error);
  }
};

/**
 * Rate limiter for SDK endpoints (per site key)
 */
const sdkRateLimit = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 300, // 300 requests per minute per site key
  keyGenerator: (req) => req.headers['x-site-key'] || req.ip,
  message: { success: false, message: 'SDK rate limit exceeded. Try again shortly.' },
  standardHeaders: true,
  legacyHeaders: false,
});

module.exports = { sdkAuth, sdkRateLimit };
