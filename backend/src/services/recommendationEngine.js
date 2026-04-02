/**
 * NeuroCart Recommendation Engine
 * Hybrid: Content-Based Filtering + Collaborative Filtering (simplified)
 *
 * For fatigue-state users, prioritizes:
 * 1. High conversion rate products
 * 2. Best value (price/rating ratio)
 * 3. Previously viewed but not purchased
 */

const Product = require('../models/Product');

class RecommendationEngine {
  /**
   * Content-Based Score: how similar is a product to user's viewed products
   */
  _contentScore(product, viewedCategories, viewedTags) {
    let score = 0;
    if (viewedCategories.has(product.category)) score += 30;
    const tagOverlap = (product.tags || []).filter((t) => viewedTags.has(t)).length;
    score += tagOverlap * 10;
    return Math.min(100, score);
  }

  /**
   * Popularity/Conversion Score
   */
  _popularityScore(product) {
    const ratingScore = (product.rating?.average || 0) * 10; // 0-50
    const conversionScore = (product.conversionRate || 0) * 30; // 0-30
    const popularityScore = Math.min(20, (product.popularityScore || 0) / 5); // 0-20
    return ratingScore + conversionScore + popularityScore;
  }

  /**
   * Value Score: best price-to-quality ratio
   */
  _valueScore(product) {
    const rating = product.rating?.average || 3;
    const price = product.price || 1;
    const discount = product.originalPrice
      ? ((product.originalPrice - product.price) / product.originalPrice) * 100
      : 0;
    return Math.min(100, (rating / price) * 100 + discount * 0.5);
  }

  /**
   * Fatigue-adjusted scoring — for fatigued users, weight simplicity & confidence
   */
  _fatigueAdjustedScore(product, fatigueScore, contentScore, popularityScore, valueScore) {
    const fatigueFactor = fatigueScore / 100;

    // As fatigue increases, shift weight from content-based to popularity/value
    const weights = {
      content: 0.4 - fatigueFactor * 0.3,     // 0.4 → 0.1
      popularity: 0.3 + fatigueFactor * 0.2,  // 0.3 → 0.5
      value: 0.3 + fatigueFactor * 0.1,       // 0.3 → 0.4
    };

    return (
      contentScore * weights.content +
      popularityScore * weights.popularity +
      valueScore * weights.value
    );
  }

  /**
   * Main recommendation function
   */
  async getRecommendations(sessionAnalysis, tenantId, options = {}) {
    const {
      limit = 3,
      excludeProductIds = [],
      category = null,
    } = options;

    const { fatigueScore, fatigueLevel, features } = sessionAnalysis;
    const mostViewedIds = features?.mostViewedProducts || [];

    try {
      // Fetch candidate products
      const query = { tenantId };
      if (category) query.category = category;
      if (excludeProductIds.length) {
        query._id = { $nin: excludeProductIds };
      }

      const products = await Product.find(query).lean();

      if (!products.length) return [];

      // Build user preference context from session
      const viewedCategories = new Set();
      const viewedTags = new Set();

      // Get category/tag context from most viewed products
      const viewedProducts = await Product.find({
        _id: { $in: mostViewedIds },
        tenantId,
      }).lean();

      viewedProducts.forEach((p) => {
        viewedCategories.add(p.category);
        (p.tags || []).forEach((t) => viewedTags.add(t));
      });

      // Score all products
      const scored = products.map((product) => {
        const contentScore = this._contentScore(product, viewedCategories, viewedTags);
        const popularityScore = this._popularityScore(product);
        const valueScore = this._valueScore(product);
        const finalScore = this._fatigueAdjustedScore(
          product,
          fatigueScore,
          contentScore,
          popularityScore,
          valueScore
        );

        return {
          ...product,
          _scores: { content: contentScore, popularity: popularityScore, value: valueScore, final: finalScore },
        };
      });

      // Sort by final score and return top N
      const recommendations = scored
        .sort((a, b) => b._scores.final - a._scores.final)
        .slice(0, limit)
        .map((p) => ({
          _id: p._id,
          name: p.name,
          description: p.description,
          price: p.price,
          originalPrice: p.originalPrice,
          category: p.category,
          tags: p.tags,
          images: p.images,
          rating: p.rating,
          stock: p.stock,
          recommendationReason: this._getReason(p._scores, fatigueLevel),
          confidenceScore: Math.round(p._scores.final),
        }));

      return recommendations;
    } catch (error) {
      console.error('Recommendation engine error:', error);
      return [];
    }
  }

  /**
   * Human-readable reason for recommendation (shown to user)
   */
  _getReason(scores, fatigueLevel) {
    const isHighFatigue = ['high', 'critical'].includes(fatigueLevel);

    if (isHighFatigue) {
      if (scores.popularity > 70) return '🏆 Top seller — trusted by thousands';
      if (scores.value > 60) return '💎 Best value for your money';
      return '⭐ Perfectly matched to your browsing';
    }

    if (scores.content > 60) return '🎯 Based on your interests';
    if (scores.popularity > 60) return '🔥 Trending right now';
    if (scores.value > 50) return '💰 Great deal available';
    return '✨ Recommended for you';
  }

  /**
   * Get comparison data for top N products
   */
  async getComparisonData(productIds, tenantId) {
    try {
      const products = await Product.find({
        _id: { $in: productIds },
        tenantId,
      }).lean();

      return products.map((p) => ({
        _id: p._id,
        name: p.name,
        price: p.price,
        originalPrice: p.originalPrice,
        rating: p.rating,
        category: p.category,
        tags: p.tags,
        images: p.images,
        attributes: p.attributes ? Object.fromEntries(p.attributes) : {},
        stock: p.stock,
        highlights: this._getProductHighlights(p),
      }));
    } catch (error) {
      console.error('Comparison data error:', error);
      return [];
    }
  }

  _getProductHighlights(product) {
    const highlights = [];
    if ((product.rating?.average || 0) >= 4.5) highlights.push('Highly Rated');
    if (product.stock < 10) highlights.push('Low Stock');
    if (product.originalPrice && product.price < product.originalPrice) {
      const pct = Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100);
      highlights.push(`${pct}% Off`);
    }
    if ((product.purchaseCount || 0) > 100) highlights.push('Popular Choice');
    return highlights;
  }
}

module.exports = new RecommendationEngine();
