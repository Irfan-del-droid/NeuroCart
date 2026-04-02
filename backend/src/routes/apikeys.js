const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const { tenantIsolation } = require('../middleware/tenantIsolation');
const { auditLog } = require('../middleware/auditLogger');
const { v4: uuidv4 } = require('uuid');
const Store = require('../models/Store');

router.use(protect, tenantIsolation);

// @route   GET /api/keys
// @desc    List API keys for workspace stores
router.get('/', async (req, res, next) => {
  try {
    const stores = await Store.find({ workspaceId: req.workspaceId, isActive: true })
      .select('name siteKey apiKey domain createdAt sdkStatus connectionStatus')
      .lean();

    const keys = stores.map((s) => ({
      id: s._id,
      storeName: s.name,
      domain: s.domain,
      siteKey: s.siteKey,
      apiKey: s.apiKey ? `${s.apiKey.slice(0, 10)}...${s.apiKey.slice(-4)}` : null,
      apiKeyFull: s.apiKey,
      status: s.connectionStatus,
      sdkStatus: s.sdkStatus,
      createdAt: s.createdAt,
    }));

    res.json({ success: true, data: keys });
  } catch (error) {
    next(error);
  }
});

// @route   POST /api/keys/:id/rotate
// @desc    Rotate API key for a store
router.post(
  '/:id/rotate',
  auditLog('apikey.rotate'),
  async (req, res, next) => {
    try {
      const newApiKey = `nc_api_${uuidv4().replace(/-/g, '')}`;
      const store = await Store.findOneAndUpdate(
        { _id: req.params.id, workspaceId: req.workspaceId },
        { apiKey: newApiKey },
        { new: true }
      );

      if (!store) {
        return res.status(404).json({ success: false, message: 'Store not found' });
      }

      res.json({
        success: true,
        message: 'API key rotated successfully',
        data: { apiKey: newApiKey },
      });
    } catch (error) {
      next(error);
    }
  }
);

module.exports = router;
