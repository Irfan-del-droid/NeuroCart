const express = require('express');
const router = express.Router();
const BehaviorSession = require('../models/BehaviorSession');
const Product = require('../models/Product');
const { protect } = require('../middleware/auth');

// @route   GET /api/dashboard/overview
// @desc    Get dashboard overview stats
router.get('/overview', protect, async (req, res, next) => {
  try {
    const tenantId = req.tenantId;
    const { days = 30 } = req.query;

    // Parse days parameter (e.g., '7d' -> 7)
    const daysNum = typeof days === 'string' && days.endsWith('d')
      ? parseInt(days.slice(0, -1))
      : Number(days);

    const since = new Date();
    since.setDate(since.getDate() - daysNum);

    const sessions = await BehaviorSession.find({
      tenantId,
      startedAt: { $gte: since },
    }).lean();

    const totalSessions = sessions.length;
    const conversions = sessions.filter((s) => s.converted).length;
    const avgFatigueScore = totalSessions
      ? sessions.reduce((sum, s) => sum + s.fatigueScore, 0) / totalSessions
      : 0;
    const avgDecisionConfidence = totalSessions
      ? sessions.reduce((sum, s) => sum + s.decisionConfidence, 0) / totalSessions
      : 0;
    const uiAdaptations = sessions.filter((s) => s.uiAdaptationTriggered).length;
    const adaptationConversions = sessions.filter(
      (s) => s.uiAdaptationTriggered && s.converted
    ).length;

    // Fatigue level distribution
    const distribution = { none: 0, low: 0, moderate: 0, high: 0, critical: 0 };
    sessions.forEach((s) => {
      distribution[s.fatigueLevel] = (distribution[s.fatigueLevel] || 0) + 1;
    });

    // Daily trend (last N days)
    const dailyTrend = [];
    for (let i = daysNum - 1; i >= 0; i--) {
      const day = new Date();
      day.setDate(day.getDate() - i);
      const dayStart = new Date(day.setHours(0, 0, 0, 0));
      const dayEnd = new Date(day.setHours(23, 59, 59, 999));

      const daySessions = sessions.filter((s) => {
        const d = new Date(s.startedAt);
        return d >= dayStart && d <= dayEnd;
      });

      dailyTrend.push({
        date: dayStart.toISOString().split('T')[0],
        sessions: daySessions.length,
        conversions: daySessions.filter((s) => s.converted).length,
        avgFatigue: daySessions.length
          ? Math.round(daySessions.reduce((sum, s) => sum + s.fatigueScore, 0) / daySessions.length)
          : 0,
      });
    }

    const productCount = await Product.countDocuments({ tenantId });

    res.json({
      success: true,
      data: {
        overview: {
          totalSessions,
          conversions,
          conversionRate: totalSessions ? +((conversions / totalSessions) * 100).toFixed(1) : 0,
          avgFatigueScore: Math.round(avgFatigueScore),
          avgDecisionConfidence: Math.round(avgDecisionConfidence),
          uiAdaptations,
          adaptationLift: uiAdaptations
            ? +(((adaptationConversions / uiAdaptations) - (conversions / totalSessions || 0)) * 100).toFixed(1)
            : 0,
          productCount,
        },
        fatigueDistribution: distribution,
        dailyTrend,
      },
    });
  } catch (error) {
    next(error);
  }
});

// @route   GET /api/dashboard/products
// @desc    Get product performance data
router.get('/products', protect, async (req, res, next) => {
  try {
    const tenantId = req.tenantId;
    const { limit = 10 } = req.query;

    const products = await Product.find({ tenantId })
      .sort({ viewCount: -1 })
      .limit(Number(limit))
      .select('name category price rating viewCount cartAddCount purchaseCount conversionRate')
      .lean();

    res.json({ success: true, data: products });
  } catch (error) {
    next(error);
  }
});

// @route   GET /api/dashboard/sessions
// @desc    Get recent sessions list
router.get('/sessions', protect, async (req, res, next) => {
  try {
    const tenantId = req.tenantId;
    const { limit = 20, page = 1 } = req.query;
    const skip = (Number(page) - 1) * Number(limit);

    const [sessions, total] = await Promise.all([
      BehaviorSession.find({ tenantId })
        .sort({ startedAt: -1 })
        .skip(skip)
        .limit(Number(limit))
        .select('sessionId fatigueScore fatigueLevel cognitiveLoadScore decisionConfidence converted startedAt metrics uiAdaptationTriggered')
        .lean(),
      BehaviorSession.countDocuments({ tenantId }),
    ]);

    res.json({
      success: true,
      data: sessions,
      pagination: { total, page: Number(page), limit: Number(limit) },
    });
  } catch (error) {
    next(error);
  }
});

// @route   GET /api/dashboard/heatmap
// @desc    Get scroll heatmap data
router.get('/heatmap', protect, async (req, res, next) => {
  try {
    const tenantId = req.tenantId;
    const { days = 7 } = req.query;

    const since = new Date();
    since.setDate(since.getDate() - Number(days));

    const sessions = await BehaviorSession.find({
      tenantId,
      startedAt: { $gte: since },
    }).select('events').lean();

    // Aggregate scroll positions
    const positionBuckets = Array(10).fill(0); // 10% buckets
    let totalScrollEvents = 0;

    sessions.forEach((session) => {
      session.events
        .filter((e) => e.type === 'scroll' && e.data?.position != null)
        .forEach((e) => {
          const bucket = Math.min(9, Math.floor(e.data.position / 10));
          positionBuckets[bucket]++;
          totalScrollEvents++;
        });
    });

    const heatmapData = positionBuckets.map((count, i) => ({
      depth: `${i * 10}-${(i + 1) * 10}%`,
      count,
      percentage: totalScrollEvents ? +((count / totalScrollEvents) * 100).toFixed(1) : 0,
    }));

    res.json({ success: true, data: heatmapData });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
