const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const { tenantIsolation } = require('../middleware/tenantIsolation');
const { auditLog } = require('../middleware/auditLogger');
const InterventionRule = require('../models/InterventionRule');
const InterventionEvent = require('../models/InterventionEvent');
const { body, validationResult } = require('express-validator');

router.use(protect, tenantIsolation);

// @route   GET /api/interventions
// @desc    List intervention rules for a store
router.get('/', async (req, res, next) => {
  try {
    const { storeId } = req.query;
    const query = { workspaceId: req.workspaceId };
    if (storeId) query.storeId = storeId;

    const rules = await InterventionRule.find(query)
      .sort({ priority: -1, createdAt: -1 })
      .lean();

    res.json({ success: true, data: rules });
  } catch (error) {
    next(error);
  }
});

// @route   POST /api/interventions
// @desc    Create intervention rule
router.post(
  '/',
  [
    body('storeId').notEmpty().withMessage('storeId is required'),
    body('name').trim().notEmpty().withMessage('Rule name is required'),
    body('type').isIn([
      'recommendation_popup', 'comparison_panel', 'smart_prompt',
      'shortlist_mode', 'decision_drawer', 'best_value_badge', 'simplify_filters',
    ]).withMessage('Invalid intervention type'),
  ],
  auditLog('intervention.create'),
  async (req, res, next) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ success: false, errors: errors.array() });
      }

      const rule = await InterventionRule.create({
        ...req.body,
        workspaceId: req.workspaceId,
      });

      res.status(201).json({ success: true, data: rule });
    } catch (error) {
      next(error);
    }
  }
);

// @route   PATCH /api/interventions/:id
// @desc    Update intervention rule
router.patch(
  '/:id',
  auditLog('intervention.update'),
  async (req, res, next) => {
    try {
      const allowedUpdates = [
        'name', 'description', 'type', 'triggerCondition', 'config', 'enabled', 'priority',
      ];
      const updates = {};
      Object.keys(req.body).forEach((key) => {
        if (allowedUpdates.includes(key)) updates[key] = req.body[key];
      });

      const rule = await InterventionRule.findOneAndUpdate(
        { _id: req.params.id, workspaceId: req.workspaceId },
        updates,
        { new: true, runValidators: true }
      );

      if (!rule) {
        return res.status(404).json({ success: false, message: 'Intervention rule not found' });
      }

      res.json({ success: true, data: rule });
    } catch (error) {
      next(error);
    }
  }
);

// @route   DELETE /api/interventions/:id
router.delete(
  '/:id',
  auditLog('intervention.delete'),
  async (req, res, next) => {
    try {
      const rule = await InterventionRule.findOneAndDelete({
        _id: req.params.id,
        workspaceId: req.workspaceId,
      });

      if (!rule) {
        return res.status(404).json({ success: false, message: 'Intervention rule not found' });
      }

      res.json({ success: true, message: 'Intervention rule deleted' });
    } catch (error) {
      next(error);
    }
  }
);

// @route   GET /api/interventions/stats
// @desc    Get intervention performance stats
router.get('/stats', async (req, res, next) => {
  try {
    const { storeId, days = 30 } = req.query;
    const since = new Date();
    since.setDate(since.getDate() - Number(days));

    const query = { workspaceId: req.workspaceId, createdAt: { $gte: since } };
    if (storeId) query.storeId = storeId;

    const events = await InterventionEvent.find(query).lean();

    const total = events.length;
    const engaged = events.filter((e) => e.outcome === 'engaged').length;
    const converted = events.filter((e) => e.outcome === 'converted').length;
    const dismissed = events.filter((e) => e.outcome === 'dismissed').length;

    // Per-type breakdown
    const byType = {};
    events.forEach((e) => {
      if (!byType[e.type]) byType[e.type] = { total: 0, engaged: 0, converted: 0, dismissed: 0 };
      byType[e.type].total++;
      if (e.outcome === 'engaged') byType[e.type].engaged++;
      if (e.outcome === 'converted') byType[e.type].converted++;
      if (e.outcome === 'dismissed') byType[e.type].dismissed++;
    });

    res.json({
      success: true,
      data: {
        total,
        engaged,
        converted,
        dismissed,
        engagementRate: total ? +(engaged / total * 100).toFixed(1) : 0,
        conversionRate: total ? +(converted / total * 100).toFixed(1) : 0,
        byType,
      },
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
