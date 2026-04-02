const express = require('express');
const router = express.Router();
const BehaviorSession = require('../models/BehaviorSession');
const fatigueEngine = require('../services/fatigueEngine');
const recommendationEngine = require('../services/recommendationEngine');

// @route   GET /api/recommendations/:sessionId
// @desc    Get AI recommendations for a session
router.get('/:sessionId', async (req, res, next) => {
  try {
    const { sessionId } = req.params;
    const { tenantId, limit = 3, category } = req.query;

    if (!tenantId) {
      return res.status(400).json({ success: false, message: 'tenantId query param required' });
    }

    const session = await BehaviorSession.findOne({ sessionId, tenantId });

    if (!session) {
      return res.status(404).json({ success: false, message: 'Session not found' });
    }

    // Analyze current fatigue state
    const analysis = fatigueEngine.analyzeSession(session);

    // Get recommendations
    const recommendations = await recommendationEngine.getRecommendations(
      analysis,
      tenantId,
      {
        limit: Number(limit),
        category,
      }
    );

    // Mark recommendations as shown in session
    if (recommendations.length) {
      await BehaviorSession.findOneAndUpdate(
        { sessionId },
        {
          $set: {
            recommendationsShown: recommendations.map((r) => r._id.toString()),
            uiAdaptationTriggered: analysis.fatigueScore >= 40,
          },
        }
      );
    }

    res.json({
      success: true,
      data: {
        recommendations,
        fatigueContext: {
          fatigueScore: analysis.fatigueScore,
          fatigueLevel: analysis.fatigueLevel,
          decisionConfidence: analysis.decisionConfidence,
          uiAdaptations: analysis.uiAdaptations,
        },
      },
    });
  } catch (error) {
    next(error);
  }
});

// @route   GET /api/recommendations/compare
// @desc    Get comparison data for multiple products
router.get('/compare/products', async (req, res, next) => {
  try {
    const { productIds, tenantId } = req.query;

    if (!productIds || !tenantId) {
      return res.status(400).json({ success: false, message: 'productIds and tenantId required' });
    }

    const ids = productIds.split(',').slice(0, 4); // max 4 for comparison
    const comparisonData = await recommendationEngine.getComparisonData(ids, tenantId);

    res.json({ success: true, data: comparisonData });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
