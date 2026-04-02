/**
 * NeuroCart Fatigue Engine
 * Real-time decision fatigue detection using behavioral signals
 *
 * Model: Weighted Multi-Feature Scoring (mimics XGBoost feature importance)
 * Features: 8 behavioral signals → Fatigue Score (0-100)
 */

class FatigueEngine {
  constructor() {
    // Feature weights (derived from simulated training on e-commerce datasets)
    // These represent relative importance of each behavioral signal
    this.featureWeights = {
      sessionDuration: 0.20,       // Time spent ∝ fatigue
      scrollSpeedVariance: 0.18,   // Erratic scrolling = confusion
      filterChangeRate: 0.17,      // Frequent filter changes = indecision
      repeatViewRatio: 0.15,       // Re-viewing same products = can't decide
      cartVolatility: 0.12,        // Add/remove cycling = uncertainty
      pageJumps: 0.10,             // Rapid scroll reversals = searching
      searchFrequency: 0.05,       // Multiple searches = can't find fit
      hoverHesitation: 0.03,       // Long hover without click = hesitation
    };

    // Thresholds for normalization
    this.thresholds = {
      sessionDuration: { max: 20, unit: 'minutes' },    // 20+ mins = max
      scrollSpeedVariance: { max: 500 },                 // px²/s²
      filterChangeRate: { max: 5, unit: 'per_minute' }, // 5/min = max
      repeatViewRatio: { max: 3 },                       // 3x repeats = max
      cartVolatility: { max: 4 },                        // 4 add/removes = max
      pageJumps: { max: 10 },                            // 10 reversals = max
      searchFrequency: { max: 5, unit: 'per_session' }, // 5 searches = max
      hoverHesitation: { max: 5000, unit: 'ms' },       // 5s hover = max
    };

    // Fatigue level thresholds
    this.fatigueThresholds = {
      none: 20,
      low: 40,
      moderate: 60,
      high: 80,
      critical: 100,
    };
  }

  /**
   * Calculate variance of an array
   */
  _variance(arr) {
    if (arr.length < 2) return 0;
    const mean = arr.reduce((a, b) => a + b, 0) / arr.length;
    return arr.reduce((sum, x) => sum + Math.pow(x - mean, 2), 0) / arr.length;
  }

  /**
   * Normalize a value to [0, 1] range using sigmoid-like clamping
   */
  _normalize(value, max) {
    return Math.min(1, Math.max(0, value / max));
  }

  /**
   * Extract behavioral features from session events
   */
  extractFeatures(session) {
    const events = session.events || [];
    const startTime = new Date(session.startedAt);
    const now = new Date(session.lastActivity || Date.now());
    const sessionDurationMin = (now - startTime) / 1000 / 60;

    // === SCROLL FEATURES ===
    const scrollEvents = events.filter((e) => e.type === 'scroll');
    const scrollSpeeds = scrollEvents.map((e) => Math.abs(e.data?.speed || 0));
    const avgScrollSpeed = scrollSpeeds.length
      ? scrollSpeeds.reduce((a, b) => a + b, 0) / scrollSpeeds.length
      : 0;
    const scrollSpeedVariance = this._variance(scrollSpeeds);

    // Page jumps: rapid direction reversals
    let pageJumps = 0;
    for (let i = 1; i < scrollEvents.length; i++) {
      const prev = scrollEvents[i - 1].data?.direction;
      const curr = scrollEvents[i].data?.direction;
      if (prev && curr && prev !== curr) pageJumps++;
    }

    // === FILTER FEATURES ===
    const filterEvents = events.filter((e) => e.type === 'filter');
    const filterChangeRate = sessionDurationMin > 0
      ? filterEvents.length / sessionDurationMin
      : filterEvents.length;

    // === PRODUCT VIEW FEATURES ===
    const viewEvents = events.filter((e) => e.type === 'view');
    const viewedProductIds = viewEvents.map((e) => e.data?.productId).filter(Boolean);
    const uniqueViews = new Set(viewedProductIds).size;
    const totalViews = viewedProductIds.length;
    const repeatViewRatio = uniqueViews > 0
      ? (totalViews - uniqueViews) / uniqueViews
      : 0;

    // === CART FEATURES ===
    const cartEvents = events.filter((e) => e.type === 'cart');
    const cartAdds = cartEvents.filter((e) => e.data?.action === 'add').length;
    const cartRemoves = cartEvents.filter((e) => e.data?.action === 'remove').length;
    const cartVolatility = cartAdds > 0
      ? (cartAdds + cartRemoves) / cartAdds
      : cartRemoves > 0 ? cartRemoves : 0;

    // === SEARCH FEATURES ===
    const searchEvents = events.filter((e) => e.type === 'search');
    const searchFrequency = searchEvents.length;

    // === HOVER HESITATION ===
    const hoverEvents = events.filter((e) => e.type === 'hover');
    const avgHoverDuration = hoverEvents.length
      ? hoverEvents.reduce((sum, e) => sum + (e.data?.duration || 0), 0) / hoverEvents.length
      : 0;

    return {
      sessionDuration: sessionDurationMin,
      scrollSpeedVariance,
      filterChangeRate,
      repeatViewRatio,
      cartVolatility,
      pageJumps,
      searchFrequency,
      hoverHesitation: avgHoverDuration,
      // Extra context for recommendation engine
      _meta: {
        avgScrollSpeed,
        uniqueProductsViewed: uniqueViews,
        totalProductViews: totalViews,
        cartAddCount: cartAdds,
        cartRemoveCount: cartRemoves,
        sessionDurationMin,
        mostViewedProducts: this._getMostViewed(viewedProductIds),
      },
    };
  }

  /**
   * Get most viewed product IDs (for recommendation engine)
   */
  _getMostViewed(productIds) {
    const counts = {};
    productIds.forEach((id) => { counts[id] = (counts[id] || 0) + 1; });
    return Object.entries(counts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([id]) => id);
  }

  /**
   * Calculate the composite Fatigue Score (0-100)
   */
  calculateFatigueScore(features) {
    const t = this.thresholds;

    const normalizedFeatures = {
      sessionDuration: this._normalize(features.sessionDuration, t.sessionDuration.max),
      scrollSpeedVariance: this._normalize(features.scrollSpeedVariance, t.scrollSpeedVariance.max),
      filterChangeRate: this._normalize(features.filterChangeRate, t.filterChangeRate.max),
      repeatViewRatio: this._normalize(features.repeatViewRatio, t.repeatViewRatio.max),
      cartVolatility: this._normalize(features.cartVolatility, t.cartVolatility.max),
      pageJumps: this._normalize(features.pageJumps, t.pageJumps.max),
      searchFrequency: this._normalize(features.searchFrequency, t.searchFrequency.max),
      hoverHesitation: this._normalize(features.hoverHesitation, t.hoverHesitation.max),
    };

    // Weighted sum
    let rawScore = 0;
    for (const [feature, weight] of Object.entries(this.featureWeights)) {
      rawScore += (normalizedFeatures[feature] || 0) * weight;
    }

    // Scale to 0-100 and apply slight boost for high individual signals
    const boostFactor = normalizedFeatures.repeatViewRatio > 0.7 ||
      normalizedFeatures.cartVolatility > 0.8 ? 1.15 : 1.0;

    const score = Math.min(100, Math.round(rawScore * 100 * boostFactor));
    return score;
  }

  /**
   * Cognitive Load Score: measures information overload
   * Distinct from fatigue — measures how complex the decision environment is
   */
  calculateCognitiveLoadScore(features) {
    const loadFactors = {
      filterComplexity: this._normalize(features.filterChangeRate, 3) * 30,
      productOverload: this._normalize(features._meta?.uniqueProductsViewed || 0, 20) * 25,
      searchConfusion: this._normalize(features.searchFrequency, 5) * 20,
      decisionParalysis: this._normalize(features.repeatViewRatio, 2) * 25,
    };

    return Math.min(100, Math.round(
      Object.values(loadFactors).reduce((a, b) => a + b, 0)
    ));
  }

  /**
   * Decision Confidence Meter: inverse of fatigue + session context
   * Represents user's ability to make a confident purchase decision
   */
  calculateDecisionConfidence(fatigueScore, cognitiveLoadScore) {
    const baseConfidence = 100 - fatigueScore;
    const loadPenalty = cognitiveLoadScore * 0.3;
    return Math.max(0, Math.min(100, Math.round(baseConfidence - loadPenalty)));
  }

  /**
   * Get fatigue level label
   */
  getFatigueLevel(score) {
    if (score < 20) return 'none';
    if (score < 40) return 'low';
    if (score < 60) return 'moderate';
    if (score < 80) return 'high';
    return 'critical';
  }

  /**
   * Get UI adaptation recommendations based on fatigue state
   */
  getUIAdaptations(fatigueScore, fatigueLevel) {
    const adaptations = {
      showTopPicks: false,
      enableAutoComparison: false,
      reduceClutter: false,
      showRecommendationBanner: false,
      simplifyFilters: false,
      highlightBestValue: false,
      showDecisionHelper: false,
      urgencyMessage: null,
    };

    if (fatigueLevel === 'low') {
      adaptations.highlightBestValue = true;
    }

    if (fatigueLevel === 'moderate') {
      adaptations.showTopPicks = true;
      adaptations.reduceClutter = true;
      adaptations.highlightBestValue = true;
    }

    if (fatigueLevel === 'high') {
      adaptations.showTopPicks = true;
      adaptations.enableAutoComparison = true;
      adaptations.reduceClutter = true;
      adaptations.simplifyFilters = true;
      adaptations.showRecommendationBanner = true;
      adaptations.showDecisionHelper = true;
    }

    if (fatigueLevel === 'critical') {
      adaptations.showTopPicks = true;
      adaptations.enableAutoComparison = true;
      adaptations.reduceClutter = true;
      adaptations.simplifyFilters = true;
      adaptations.showRecommendationBanner = true;
      adaptations.showDecisionHelper = true;
      adaptations.urgencyMessage = 'You\'ve been browsing for a while. Here are our top picks just for you!';
    }

    return adaptations;
  }

  /**
   * Full analysis of a session
   */
  analyzeSession(session) {
    const features = this.extractFeatures(session);
    const fatigueScore = this.calculateFatigueScore(features);
    const fatigueLevel = this.getFatigueLevel(fatigueScore);
    const cognitiveLoadScore = this.calculateCognitiveLoadScore(features);
    const decisionConfidence = this.calculateDecisionConfidence(fatigueScore, cognitiveLoadScore);
    const uiAdaptations = this.getUIAdaptations(fatigueScore, fatigueLevel);

    return {
      fatigueScore,
      fatigueLevel,
      cognitiveLoadScore,
      decisionConfidence,
      uiAdaptations,
      features: features._meta,
      analysisTimestamp: new Date(),
    };
  }
}

module.exports = new FatigueEngine();
