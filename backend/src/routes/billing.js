const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const { tenantIsolation } = require('../middleware/tenantIsolation');
const Workspace = require('../models/Workspace');
const UsageRecord = require('../models/UsageRecord');

router.use(protect, tenantIsolation);

// @route   GET /api/billing/plan
// @desc    Get current plan & limits
router.get('/plan', async (req, res, next) => {
  try {
    const workspace = await Workspace.findById(req.workspaceId).lean();

    const plans = {
      free: {
        name: 'Free', price: 0, period: 'month',
        features: ['1 store', '500 sessions/mo', '10,000 events/mo', 'Basic fatigue scoring', 'Community support'],
      },
      pro: {
        name: 'Pro', price: 49, period: 'month',
        features: ['10 stores', '25,000 sessions/mo', '500,000 events/mo', 'Full AI recommendations', 'Custom interventions', 'Priority support', 'Team members (5)'],
      },
      enterprise: {
        name: 'Enterprise', price: null, period: 'custom',
        features: ['Unlimited stores', 'Unlimited sessions', 'Custom AI model', 'SLA guarantee', 'Dedicated engineer', 'White-label option', 'Unlimited team'],
      },
    };

    res.json({
      success: true,
      data: {
        currentPlan: workspace.plan,
        planDetails: plans[workspace.plan],
        limits: workspace.limits,
        usage: workspace.usage,
        allPlans: plans,
      },
    });
  } catch (error) {
    next(error);
  }
});

// @route   GET /api/billing/usage
// @desc    Get usage for current period
router.get('/usage', async (req, res, next) => {
  try {
    const workspace = await Workspace.findById(req.workspaceId).lean();
    const currentPeriod = new Date().toISOString().slice(0, 7); // YYYY-MM

    let usage = await UsageRecord.findOne({
      workspaceId: req.workspaceId,
      period: currentPeriod,
    }).lean();

    if (!usage) {
      usage = {
        period: currentPeriod,
        eventsIngested: workspace.usage?.eventsThisMonth || 0,
        sessionsAnalyzed: workspace.usage?.sessionsThisMonth || 0,
        interventionsFired: 0,
        apiCalls: 0,
      };
    }

    const limits = workspace.limits;

    res.json({
      success: true,
      data: {
        period: currentPeriod,
        usage,
        limits,
        percentages: {
          events: limits.maxEventsPerMonth > 0 ? +((usage.eventsIngested / limits.maxEventsPerMonth) * 100).toFixed(1) : 0,
          sessions: limits.maxSessionsPerMonth > 0 ? +((usage.sessionsAnalyzed / limits.maxSessionsPerMonth) * 100).toFixed(1) : 0,
          stores: limits.maxStores > 0 ? +((workspace.usage.storesCount / limits.maxStores) * 100).toFixed(1) : 0,
        },
      },
    });
  } catch (error) {
    next(error);
  }
});

// @route   POST /api/billing/upgrade
// @desc    Upgrade plan (abstracted for Stripe integration later)
router.post('/upgrade', async (req, res, next) => {
  try {
    const { plan } = req.body;
    if (!['free', 'pro', 'enterprise'].includes(plan)) {
      return res.status(400).json({ success: false, message: 'Invalid plan' });
    }

    const workspace = await Workspace.findById(req.workspaceId);
    if (workspace.plan === plan) {
      return res.status(400).json({ success: false, message: 'Already on this plan' });
    }

    workspace.plan = plan;
    await workspace.save(); // triggers plan-based limits update

    res.json({
      success: true,
      message: `Successfully ${plan === 'free' ? 'downgraded' : 'upgraded'} to ${plan} plan`,
      data: {
        plan: workspace.plan,
        limits: workspace.limits,
      },
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
