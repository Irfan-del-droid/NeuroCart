const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const { tenantIsolation } = require('../middleware/tenantIsolation');
const { auditLog } = require('../middleware/auditLogger');
const Store = require('../models/Store');
const storeService = require('../services/storeService');
const { body, validationResult } = require('express-validator');

// All routes require auth + workspace context
router.use(protect, tenantIsolation);

// @route   POST /api/stores
// @desc    Create a new store (Add Ecommerce Website)
router.post(
  '/',
  [
    body('name').trim().notEmpty().withMessage('Store name is required'),
    body('url').trim().notEmpty().withMessage('Website URL is required'),
    body('platformType').optional().isIn(['custom', 'shopify', 'woocommerce', 'headless', 'react', 'nextjs', 'other']),
    body('businessCategory').optional().isIn([
      'fashion', 'electronics', 'home_garden', 'beauty', 'sports',
      'food_beverage', 'health', 'toys', 'automotive', 'books',
      'jewelry', 'pet_supplies', 'office', 'other',
    ]),
    body('monthlyTraffic').optional().isIn(['under_1k', '1k_10k', '10k_50k', '50k_100k', '100k_500k', '500k_plus']),
  ],
  auditLog('store.create'),
  async (req, res, next) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ success: false, errors: errors.array() });
      }

      const store = await storeService.createStore(req.workspaceId, req.body);

      // Get installation & verification info
      const installSnippet = storeService.getInstallSnippet(store);
      const verificationInstructions = storeService.getVerificationInstructions(store);

      res.status(201).json({
        success: true,
        data: store,
        installSnippet,
        verificationInstructions,
      });
    } catch (error) {
      if (error.statusCode === 403) {
        return res.status(403).json({ success: false, message: error.message });
      }
      next(error);
    }
  }
);

// @route   GET /api/stores
// @desc    List all stores for workspace
router.get('/', async (req, res, next) => {
  try {
    const stores = await Store.find({ workspaceId: req.workspaceId, isActive: true })
      .select('-apiKey -verificationToken')
      .sort({ createdAt: -1 })
      .lean();

    res.json({ success: true, data: stores, count: stores.length });
  } catch (error) {
    next(error);
  }
});

// @route   GET /api/stores/:id
// @desc    Get store details
router.get('/:id', async (req, res, next) => {
  try {
    const store = await Store.findOne({
      _id: req.params.id,
      workspaceId: req.workspaceId,
    }).lean();

    if (!store) {
      return res.status(404).json({ success: false, message: 'Store not found' });
    }

    const health = await storeService.checkStoreHealth(store._id);
    const installSnippet = storeService.getInstallSnippet(store);
    const verificationInstructions = storeService.getVerificationInstructions(store);

    res.json({
      success: true,
      data: {
        ...store,
        health,
        installSnippet,
        verificationInstructions,
      },
    });
  } catch (error) {
    next(error);
  }
});

// @route   PATCH /api/stores/:id
// @desc    Update store settings
router.patch(
  '/:id',
  auditLog('store.update'),
  async (req, res, next) => {
    try {
      const allowedUpdates = [
        'name', 'platformType', 'businessCategory', 'monthlyTraffic',
        'trackingEnabled', 'interventionsEnabled', 'settings', 'allowedOrigins',
      ];
      const updates = {};
      Object.keys(req.body).forEach((key) => {
        if (allowedUpdates.includes(key)) updates[key] = req.body[key];
      });

      const store = await Store.findOneAndUpdate(
        { _id: req.params.id, workspaceId: req.workspaceId },
        updates,
        { new: true, runValidators: true }
      );

      if (!store) {
        return res.status(404).json({ success: false, message: 'Store not found' });
      }

      res.json({ success: true, data: store });
    } catch (error) {
      next(error);
    }
  }
);

// @route   DELETE /api/stores/:id
// @desc    Soft delete store
router.delete(
  '/:id',
  auditLog('store.delete'),
  async (req, res, next) => {
    try {
      const store = await Store.findOneAndUpdate(
        { _id: req.params.id, workspaceId: req.workspaceId },
        { isActive: false, connectionStatus: 'disconnected', sdkStatus: 'inactive' },
        { new: true }
      );

      if (!store) {
        return res.status(404).json({ success: false, message: 'Store not found' });
      }

      res.json({ success: true, message: 'Store removed successfully' });
    } catch (error) {
      next(error);
    }
  }
);

// @route   GET /api/stores/:id/snippet
// @desc    Get SDK installation snippet
router.get('/:id/snippet', async (req, res, next) => {
  try {
    const store = await Store.findOne({ _id: req.params.id, workspaceId: req.workspaceId });
    if (!store) {
      return res.status(404).json({ success: false, message: 'Store not found' });
    }

    const snippet = storeService.getInstallSnippet(store);
    res.json({ success: true, data: snippet });
  } catch (error) {
    next(error);
  }
});

// @route   GET /api/stores/:id/health
// @desc    Check store health
router.get('/:id/health', async (req, res, next) => {
  try {
    const health = await storeService.checkStoreHealth(req.params.id);
    if (!health) {
      return res.status(404).json({ success: false, message: 'Store not found' });
    }
    res.json({ success: true, data: health });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
