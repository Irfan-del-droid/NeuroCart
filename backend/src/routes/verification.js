const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const { tenantIsolation } = require('../middleware/tenantIsolation');
const { auditLog } = require('../middleware/auditLogger');
const verificationService = require('../services/verificationService');
const Store = require('../models/Store');

router.use(protect, tenantIsolation);

// Helper: validate store ownership
const findStore = async (req, res) => {
  const store = await Store.findOne({ _id: req.params.id, workspaceId: req.workspaceId });
  if (!store) {
    res.status(404).json({ success: false, message: 'Store not found' });
    return null;
  }
  return store;
};

// @route   POST /api/stores/:id/verify/meta
router.post('/:id/verify/meta', auditLog('store.verify'), async (req, res, next) => {
  try {
    const store = await findStore(req, res);
    if (!store) return;

    const result = await verificationService.verifyMetaTag(store);
    res.json({
      success: true,
      verified: result.status === 'verified',
      data: {
        status: result.status,
        method: 'meta',
        attempts: result.attempts,
        errorMessage: result.errorMessage,
        diagnostics: result.diagnostics,
        verifiedAt: result.verifiedAt,
      },
    });
  } catch (error) {
    next(error);
  }
});

// @route   POST /api/stores/:id/verify/script
router.post('/:id/verify/script', auditLog('store.verify'), async (req, res, next) => {
  try {
    const store = await findStore(req, res);
    if (!store) return;

    const result = await verificationService.verifyScript(store);
    res.json({
      success: true,
      verified: result.status === 'verified',
      data: {
        status: result.status,
        method: 'script',
        attempts: result.attempts,
        errorMessage: result.errorMessage,
        diagnostics: result.diagnostics,
        verifiedAt: result.verifiedAt,
      },
    });
  } catch (error) {
    next(error);
  }
});

// @route   POST /api/stores/:id/verify/html
router.post('/:id/verify/html', auditLog('store.verify'), async (req, res, next) => {
  try {
    const store = await findStore(req, res);
    if (!store) return;

    const result = await verificationService.verifyHtmlFile(store);
    res.json({
      success: true,
      verified: result.status === 'verified',
      data: {
        status: result.status,
        method: 'html',
        attempts: result.attempts,
        errorMessage: result.errorMessage,
        diagnostics: result.diagnostics,
        verifiedAt: result.verifiedAt,
      },
    });
  } catch (error) {
    next(error);
  }
});

// @route   POST /api/stores/:id/verify/dns
router.post('/:id/verify/dns', auditLog('store.verify'), async (req, res, next) => {
  try {
    const store = await findStore(req, res);
    if (!store) return;

    const result = await verificationService.verifyDns(store);
    res.json({
      success: true,
      verified: result.status === 'verified',
      data: {
        status: result.status,
        method: 'dns',
        attempts: result.attempts,
        errorMessage: result.errorMessage,
        diagnostics: result.diagnostics,
        verifiedAt: result.verifiedAt,
      },
    });
  } catch (error) {
    next(error);
  }
});

// @route   GET /api/stores/:id/verification-status
router.get('/:id/verification-status', async (req, res, next) => {
  try {
    const store = await findStore(req, res);
    if (!store) return;

    const status = await verificationService.getVerificationStatus(store._id);
    res.json({ success: true, data: status });
  } catch (error) {
    next(error);
  }
});

// @route   POST /api/stores/:id/verify/manual
// @desc    Request manual verification (admin review)
router.post('/:id/verify/manual', auditLog('store.verify'), async (req, res, next) => {
  try {
    const store = await findStore(req, res);
    if (!store) return;

    await Store.findByIdAndUpdate(store._id, {
      verificationStatus: 'pending',
      verificationMethod: 'manual',
    });

    res.json({
      success: true,
      message: 'Manual verification requested. Our team will review your site within 24-48 hours.',
      data: { status: 'pending', method: 'manual' },
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
