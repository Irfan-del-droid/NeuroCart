const express = require('express');
const router = express.Router();
const BehaviorSession = require('../models/BehaviorSession');
const fatigueEngine = require('../services/fatigueEngine');
const { v4: uuidv4 } = require('uuid');
const crypto = require('crypto');

// Hash IP for privacy
const hashIp = (ip) => crypto.createHash('sha256').update(ip + 'neurocart_salt').digest('hex').slice(0, 16);

// @route   POST /api/tracking/session/start
// @desc    Start a new tracking session
router.post('/session/start', async (req, res, next) => {
  try {
    const { tenantId, userId } = req.body;

    if (!tenantId) {
      return res.status(400).json({ success: false, message: 'tenantId is required' });
    }

    const sessionId = uuidv4();
    const ip = req.headers['x-forwarded-for']?.split(',')[0] || req.ip;

    const session = await BehaviorSession.create({
      sessionId,
      tenantId,
      userId: userId || `anon_${sessionId.slice(0, 8)}`,
      userAgent: req.headers['user-agent'],
      ipHash: hashIp(ip),
      startedAt: new Date(),
      lastActivity: new Date(),
    });

    res.status(201).json({
      success: true,
      sessionId: session.sessionId,
      message: 'Session started',
    });
  } catch (error) {
    next(error);
  }
});

// @route   POST /api/tracking/event
// @desc    Track a single behavioral event
router.post('/event', async (req, res, next) => {
  try {
    const { sessionId, tenantId, type, data } = req.body;

    if (!sessionId || !tenantId || !type) {
      return res.status(400).json({ success: false, message: 'sessionId, tenantId, and type are required' });
    }

    const validTypes = ['scroll', 'hover', 'click', 'filter', 'cart', 'view', 'search', 'compare', 'purchase'];
    if (!validTypes.includes(type)) {
      return res.status(400).json({ success: false, message: `Invalid event type. Must be: ${validTypes.join(', ')}` });
    }

    const event = {
      type,
      timestamp: new Date(),
      data: data || {},
    };

    // Update session with new event and recalculate metrics
    const session = await BehaviorSession.findOneAndUpdate(
      { sessionId, tenantId },
      {
        $push: { events: event },
        $set: { lastActivity: new Date() },
      },
      { new: true }
    );

    if (!session) {
      return res.status(404).json({ success: false, message: 'Session not found' });
    }

    // Real-time fatigue analysis on significant events
    const significantEvents = ['filter', 'cart', 'view', 'search'];
    if (significantEvents.includes(type) || session.events.length % 10 === 0) {
      const analysis = fatigueEngine.analyzeSession(session);

      await BehaviorSession.findOneAndUpdate(
        { sessionId },
        {
          $set: {
            fatigueScore: analysis.fatigueScore,
            fatigueLevel: analysis.fatigueLevel,
            cognitiveLoadScore: analysis.cognitiveLoadScore,
            decisionConfidence: analysis.decisionConfidence,
            'metrics.filterChanges': session.events.filter(e => e.type === 'filter').length,
            'metrics.totalProductViews': session.events.filter(e => e.type === 'view').length,
            'metrics.cartAddCount': session.events.filter(e => e.type === 'cart' && e.data?.action === 'add').length,
            'metrics.cartRemoveCount': session.events.filter(e => e.type === 'cart' && e.data?.action === 'remove').length,
          },
        }
      );

      return res.status(200).json({
        success: true,
        message: 'Event tracked',
        analysis: {
          fatigueScore: analysis.fatigueScore,
          fatigueLevel: analysis.fatigueLevel,
          cognitiveLoadScore: analysis.cognitiveLoadScore,
          decisionConfidence: analysis.decisionConfidence,
          uiAdaptations: analysis.uiAdaptations,
        },
      });
    }

    res.status(200).json({ success: true, message: 'Event tracked' });
  } catch (error) {
    next(error);
  }
});

// @route   POST /api/tracking/events/batch
// @desc    Track multiple events at once (used by SDK for bulk sending)
router.post('/events/batch', async (req, res, next) => {
  try {
    const { sessionId, tenantId, events } = req.body;

    if (!sessionId || !tenantId || !Array.isArray(events)) {
      return res.status(400).json({ success: false, message: 'sessionId, tenantId, and events array required' });
    }

    const timestampedEvents = events.map((e) => ({
      ...e,
      timestamp: e.timestamp ? new Date(e.timestamp) : new Date(),
    }));

    const session = await BehaviorSession.findOneAndUpdate(
      { sessionId, tenantId },
      {
        $push: { events: { $each: timestampedEvents } },
        $set: { lastActivity: new Date() },
      },
      { new: true }
    );

    if (!session) {
      return res.status(404).json({ success: false, message: 'Session not found' });
    }

    const analysis = fatigueEngine.analyzeSession(session);

    await BehaviorSession.findOneAndUpdate(
      { sessionId },
      {
        $set: {
          fatigueScore: analysis.fatigueScore,
          fatigueLevel: analysis.fatigueLevel,
          cognitiveLoadScore: analysis.cognitiveLoadScore,
          decisionConfidence: analysis.decisionConfidence,
        },
      }
    );

    res.json({
      success: true,
      eventsProcessed: events.length,
      analysis: {
        fatigueScore: analysis.fatigueScore,
        fatigueLevel: analysis.fatigueLevel,
        uiAdaptations: analysis.uiAdaptations,
      },
    });
  } catch (error) {
    next(error);
  }
});

// @route   POST /api/tracking/session/end
// @desc    End a session
router.post('/session/end', async (req, res, next) => {
  try {
    const { sessionId, tenantId, converted, conversionProductId } = req.body;

    const update = {
      endedAt: new Date(),
      ...(converted !== undefined && { converted }),
      ...(conversionProductId && { conversionProductId }),
    };

    await BehaviorSession.findOneAndUpdate({ sessionId, tenantId }, update);

    res.json({ success: true, message: 'Session ended' });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
