const express = require('express');
const router = express.Router();
const BehaviorSession = require('../models/BehaviorSession');
const fatigueEngine = require('../services/fatigueEngine');

// @route   GET /api/fatigue/:sessionId
// @desc    Get current fatigue analysis for a session
router.get('/:sessionId', async (req, res, next) => {
  try {
    const { sessionId } = req.params;
    const { tenantId } = req.query;

    const query = { sessionId };
    if (tenantId) query.tenantId = tenantId;

    const session = await BehaviorSession.findOne(query);

    if (!session) {
      return res.status(404).json({ success: false, message: 'Session not found' });
    }

    const analysis = fatigueEngine.analyzeSession(session);

    res.json({
      success: true,
      data: {
        sessionId,
        fatigueScore: analysis.fatigueScore,
        fatigueLevel: analysis.fatigueLevel,
        cognitiveLoadScore: analysis.cognitiveLoadScore,
        decisionConfidence: analysis.decisionConfidence,
        uiAdaptations: analysis.uiAdaptations,
        sessionMetrics: {
          durationMinutes: analysis.features.sessionDurationMin,
          totalEvents: session.events.length,
          uniqueProductsViewed: analysis.features.uniqueProductsViewed,
          filterChanges: session.metrics.filterChanges,
          cartActions: session.metrics.cartAddCount + session.metrics.cartRemoveCount,
        },
        analysisTimestamp: analysis.analysisTimestamp,
      },
    });
  } catch (error) {
    next(error);
  }
});

// @route   GET /api/fatigue/history/:tenantId
// @desc    Get fatigue history for tenant (for admin dashboard)
router.get('/history/:tenantId', async (req, res, next) => {
  try {
    const { tenantId } = req.params;
    const { days = 7, limit = 100 } = req.query;

    const since = new Date();
    since.setDate(since.getDate() - Number(days));

    const sessions = await BehaviorSession.find({
      tenantId,
      startedAt: { $gte: since },
    })
      .select('sessionId fatigueScore fatigueLevel cognitiveLoadScore decisionConfidence converted startedAt metrics')
      .sort({ startedAt: -1 })
      .limit(Number(limit))
      .lean();

    // Aggregate stats
    const totalSessions = sessions.length;
    const avgFatigue = totalSessions
      ? sessions.reduce((sum, s) => sum + s.fatigueScore, 0) / totalSessions
      : 0;
    const conversions = sessions.filter((s) => s.converted).length;
    const highFatigueSessions = sessions.filter((s) => s.fatigueScore >= 60).length;
    const highFatigueConversions = sessions.filter(
      (s) => s.fatigueScore >= 60 && s.converted
    ).length;

    res.json({
      success: true,
      data: {
        summary: {
          totalSessions,
          avgFatigueScore: Math.round(avgFatigue),
          conversionRate: totalSessions ? ((conversions / totalSessions) * 100).toFixed(1) : 0,
          highFatigueSessions,
          highFatigueConversionRate: highFatigueSessions
            ? ((highFatigueConversions / highFatigueSessions) * 100).toFixed(1)
            : 0,
        },
        sessions,
      },
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
