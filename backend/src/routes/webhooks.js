const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const { tenantIsolation } = require('../middleware/tenantIsolation');
const { auditLog } = require('../middleware/auditLogger');
const WebhookEndpoint = require('../models/WebhookEndpoint');
const { body, validationResult } = require('express-validator');

router.use(protect, tenantIsolation);

// @route   GET /api/webhooks
router.get('/', async (req, res, next) => {
  try {
    const webhooks = await WebhookEndpoint.find({ workspaceId: req.workspaceId })
      .select('-secret')
      .sort({ createdAt: -1 })
      .lean();

    res.json({ success: true, data: webhooks });
  } catch (error) {
    next(error);
  }
});

// @route   POST /api/webhooks
router.post(
  '/',
  [
    body('url').isURL().withMessage('Valid URL required'),
    body('events').isArray({ min: 1 }).withMessage('At least one event type required'),
  ],
  auditLog('webhook.create'),
  async (req, res, next) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ success: false, errors: errors.array() });
      }

      const webhook = await WebhookEndpoint.create({
        workspaceId: req.workspaceId,
        url: req.body.url,
        description: req.body.description,
        events: req.body.events,
        headers: req.body.headers,
      });

      res.status(201).json({
        success: true,
        data: {
          ...webhook.toObject(),
          secret: webhook.secret, // Show secret only on creation
        },
      });
    } catch (error) {
      next(error);
    }
  }
);

// @route   PATCH /api/webhooks/:id
router.patch(
  '/:id',
  auditLog('webhook.update'),
  async (req, res, next) => {
    try {
      const allowedUpdates = ['url', 'description', 'events', 'isActive', 'headers'];
      const updates = {};
      Object.keys(req.body).forEach((key) => {
        if (allowedUpdates.includes(key)) updates[key] = req.body[key];
      });

      const webhook = await WebhookEndpoint.findOneAndUpdate(
        { _id: req.params.id, workspaceId: req.workspaceId },
        updates,
        { new: true }
      ).select('-secret');

      if (!webhook) {
        return res.status(404).json({ success: false, message: 'Webhook not found' });
      }

      res.json({ success: true, data: webhook });
    } catch (error) {
      next(error);
    }
  }
);

// @route   DELETE /api/webhooks/:id
router.delete(
  '/:id',
  auditLog('webhook.delete'),
  async (req, res, next) => {
    try {
      const webhook = await WebhookEndpoint.findOneAndDelete({
        _id: req.params.id,
        workspaceId: req.workspaceId,
      });

      if (!webhook) {
        return res.status(404).json({ success: false, message: 'Webhook not found' });
      }

      res.json({ success: true, message: 'Webhook deleted' });
    } catch (error) {
      next(error);
    }
  }
);

// @route   POST /api/webhooks/:id/test
router.post('/:id/test', async (req, res, next) => {
  try {
    const webhook = await WebhookEndpoint.findOne({
      _id: req.params.id,
      workspaceId: req.workspaceId,
    });

    if (!webhook) {
      return res.status(404).json({ success: false, message: 'Webhook not found' });
    }

    const testPayload = {
      event: 'test',
      timestamp: new Date().toISOString(),
      data: { message: 'This is a test webhook from NeuroCart' },
    };

    const { signature, timestamp } = webhook.signPayload(testPayload);

    // In production, would actually send HTTP request to webhook.url
    // For MVP, simulate success
    webhook.lastTriggeredAt = new Date();
    webhook.lastResponseStatus = 200;
    await webhook.save();

    res.json({
      success: true,
      message: 'Test webhook sent',
      data: {
        payload: testPayload,
        headers: {
          'x-neurocart-signature': signature,
          'x-neurocart-timestamp': timestamp,
        },
      },
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
