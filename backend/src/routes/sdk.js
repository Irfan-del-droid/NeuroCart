const express = require('express');
const router = express.Router();
const { sdkAuth, sdkRateLimit } = require('../middleware/sdkAuth');
const BehaviorSession = require('../models/BehaviorSession');
const Store = require('../models/Store');
const InterventionRule = require('../models/InterventionRule');
const fatigueEngine = require('../services/fatigueEngine');
const storeService = require('../services/storeService');
const { v4: uuidv4 } = require('uuid');
const crypto = require('crypto');

const hashIp = (ip) => crypto.createHash('sha256').update(ip + 'nc_sdk_salt').digest('hex').slice(0, 16);

// @route   GET /api/sdk/config/:siteKey
// @desc    Get SDK configuration (public, no auth needed — just site key validation)
router.get('/config/:siteKey', async (req, res, next) => {
  try {
    const store = await Store.findOne({ siteKey: req.params.siteKey, isActive: true })
      .select('settings trackingEnabled interventionsEnabled domain')
      .lean();

    if (!store) {
      return res.status(404).json({ success: false, message: 'Invalid site key' });
    }

    // Get active intervention rules
    const interventions = await InterventionRule.find({
      storeId: store._id,
      enabled: true,
    }).select('type triggerCondition config priority').sort({ priority: -1 }).lean();

    res.json({
      success: true,
      data: {
        trackingEnabled: store.trackingEnabled,
        interventionsEnabled: store.interventionsEnabled,
        settings: {
          batchInterval: store.settings?.batchInterval || 3000,
          maxBatchSize: store.settings?.maxBatchSize || 10,
          sessionTimeout: store.settings?.sessionTimeout || 30,
          enableScrollTracking: store.settings?.enableScrollTracking ?? true,
          enableHoverTracking: store.settings?.enableHoverTracking ?? true,
          enableCartTracking: store.settings?.enableCartTracking ?? true,
          enableFilterTracking: store.settings?.enableFilterTracking ?? true,
        },
        interventions: interventions.map((i) => ({
          type: i.type,
          trigger: i.triggerCondition,
          config: i.config,
          priority: i.priority,
        })),
      },
    });
  } catch (error) {
    next(error);
  }
});

// Apply SDK auth and rate limiting
router.use(sdkAuth, sdkRateLimit);

// @route   POST /api/sdk/session/start
// @desc    Start a tracking session from SDK
router.post('/session/start', async (req, res, next) => {
  try {
    const { userId, pageUrl, metadata } = req.body;
    const sessionId = `sess_${uuidv4().replace(/-/g, '').slice(0, 24)}`;
    const ip = req.headers['x-forwarded-for']?.split(',')[0] || req.ip;

    const session = await BehaviorSession.create({
      sessionId,
      tenantId: req.store.workspaceId.toString(),
      storeId: req.storeId,
      userId: userId || `anon_${sessionId.slice(5, 13)}`,
      userAgent: req.headers['user-agent'],
      ipHash: hashIp(ip),
      startedAt: new Date(),
      lastActivity: new Date(),
    });

    // Record session on store
    await storeService.recordSessionStart(req.storeId);

    // Broadcast to dashboard
    if (req.app.locals.broadcastToStore) {
      req.app.locals.broadcastToStore(req.storeId.toString(), {
        type: 'session:start',
        sessionId,
        timestamp: new Date(),
      });
    }

    res.status(201).json({
      success: true,
      sessionId: session.sessionId,
      config: {
        batchInterval: req.store.settings?.batchInterval || 3000,
        maxBatchSize: req.store.settings?.maxBatchSize || 10,
      },
    });
  } catch (error) {
    next(error);
  }
});

// @route   POST /api/sdk/events
// @desc    Receive batched events from SDK
router.post('/events', async (req, res, next) => {
  try {
    const { sessionId, events } = req.body;

    if (!sessionId || !Array.isArray(events) || events.length === 0) {
      return res.status(400).json({ success: false, message: 'sessionId and events array required' });
    }

    const validTypes = ['page_view', 'product_view', 'scroll', 'hover', 'click', 'filter', 'cart', 'view', 'search', 'compare', 'checkout_start', 'checkout_exit', 'dwell', 'revisit', 'custom'];

    const timestampedEvents = events
      .filter((e) => validTypes.includes(e.type))
      .map((e) => ({
        type: e.type === 'product_view' ? 'view' : (e.type === 'page_view' ? 'click' : (['checkout_start', 'checkout_exit', 'dwell', 'revisit', 'custom'].includes(e.type) ? 'click' : e.type)),
        timestamp: e.timestamp ? new Date(e.timestamp) : new Date(),
        data: e.data || {},
      }));

    const session = await BehaviorSession.findOneAndUpdate(
      { sessionId, storeId: req.storeId },
      {
        $push: { events: { $each: timestampedEvents } },
        $set: { lastActivity: new Date() },
      },
      { new: true }
    );

    if (!session) {
      return res.status(404).json({ success: false, message: 'Session not found' });
    }

    // Run fatigue analysis
    const analysis = fatigueEngine.analyzeSession(session);

    await BehaviorSession.findOneAndUpdate(
      { sessionId },
      {
        $set: {
          fatigueScore: analysis.fatigueScore,
          fatigueLevel: analysis.fatigueLevel,
          cognitiveLoadScore: analysis.cognitiveLoadScore,
          decisionConfidence: analysis.decisionConfidence,
          'metrics.filterChanges': session.events.filter((e) => e.type === 'filter').length,
          'metrics.totalProductViews': session.events.filter((e) => e.type === 'view').length,
          'metrics.cartAddCount': session.events.filter((e) => e.type === 'cart' && e.data?.action === 'add').length,
          'metrics.cartRemoveCount': session.events.filter((e) => e.type === 'cart' && e.data?.action === 'remove').length,
        },
      }
    );

    // Record event on store
    await storeService.recordEventReceived(req.storeId);

    // Broadcast fatigue update to dashboard
    if (req.app.locals.broadcastToStore) {
      req.app.locals.broadcastToStore(req.storeId.toString(), {
        type: 'session:fatigue_update',
        sessionId,
        fatigueScore: analysis.fatigueScore,
        fatigueLevel: analysis.fatigueLevel,
        timestamp: new Date(),
      });
    }

    res.json({
      success: true,
      eventsProcessed: timestampedEvents.length,
      analysis: {
        fatigueScore: analysis.fatigueScore,
        fatigueLevel: analysis.fatigueLevel,
        cognitiveLoadScore: analysis.cognitiveLoadScore,
        decisionConfidence: analysis.decisionConfidence,
        uiAdaptations: analysis.uiAdaptations,
      },
    });
  } catch (error) {
    next(error);
  }
});

// @route   POST /api/sdk/session/end
// @desc    End a tracking session
router.post('/session/end', async (req, res, next) => {
  try {
    const { sessionId, converted, conversionProductId } = req.body;

    const update = {
      endedAt: new Date(),
      ...(converted !== undefined && { converted }),
      ...(conversionProductId && { conversionProductId }),
    };

    await BehaviorSession.findOneAndUpdate({ sessionId, storeId: req.storeId }, update);

    res.json({ success: true, message: 'Session ended' });
  } catch (error) {
    next(error);
  }
});

// @route   GET /api/sdk/fatigue/:sessionId
// @desc    Get current fatigue state for a session (used by SDK for intervention decisions)
router.get('/fatigue/:sessionId', async (req, res, next) => {
  try {
    const session = await BehaviorSession.findOne({
      sessionId: req.params.sessionId,
      storeId: req.storeId,
    }).select('fatigueScore fatigueLevel cognitiveLoadScore decisionConfidence').lean();

    if (!session) {
      return res.status(404).json({ success: false, message: 'Session not found' });
    }

    res.json({
      success: true,
      data: {
        fatigueScore: session.fatigueScore,
        fatigueLevel: session.fatigueLevel,
        cognitiveLoadScore: session.cognitiveLoadScore,
        decisionConfidence: session.decisionConfidence,
      },
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
