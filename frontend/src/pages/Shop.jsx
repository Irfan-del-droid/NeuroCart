import { useState, useEffect, useCallback, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Filter, Search, Hexagon, X, Zap } from 'lucide-react';
import toast from 'react-hot-toast';

import { useTracking } from '../hooks/useTracking';
import { productsAPI } from '../services/api';
import Navbar from '../components/Navbar';
import ProductCard from '../components/ProductCard';
import FatigueIndicator from '../components/FatigueIndicator';
import RecommendationPopup from '../components/RecommendationPopup';

const DEMO_TENANT = 'tenant_demo_1';

export default function Shop() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showRecs, setShowRecs] = useState(false);

  const [filters, setFilters] = useState({
    category: searchParams.get('category') || '',
    search: searchParams.get('search') || '',
    minRating: searchParams.get('minRating') || '',
  });

  // Tracking hook — pass as object, destructure correct method names
  const {
    sessionId,
    fatigueData,
    startSession,
    trackProductView,
    trackHover,
    trackFilter,
    trackCartAction,
    trackSearch,
  } = useTracking({ tenantId: DEMO_TENANT });

  const filterChangeCount = useRef(0);
  const lastFilterTime = useRef(0);

  // Start tracking session on mount
  useEffect(() => {
    startSession();
  }, [startSession]);

  // Fetch products
  useEffect(() => {
    fetchProducts();
  }, [filters.category, filters.search, filters.minRating]);

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const q = {};
      if (filters.category) q.category = filters.category;
      if (filters.search) q.search = filters.search;
      if (filters.minRating) q.rating = filters.minRating;

      const { data } = await productsAPI.getAll(q);
      setProducts(data.data || []);
    } catch (err) {
      toast.error('Failed to load products');
    } finally {
      setLoading(false);
    }
  };

  const updateFilter = (key, value) => {
    const newFilters = { ...filters, [key]: value };
    setFilters(newFilters);

    const newParams = new URLSearchParams(searchParams);
    if (value) newParams.set(key, value);
    else newParams.delete(key);
    setSearchParams(newParams);

    const now = Date.now();
    const isRapid = (now - lastFilterTime.current) < 3000;
    filterChangeCount.current += 1;
    lastFilterTime.current = now;

    trackFilter(key, value, isRapid ? 'rapid' : 'apply');
  };

  // Listen for high fatigue to trigger popup
  useEffect(() => {
    if (fatigueData?.fatigueLevel === 'high' || fatigueData?.fatigueLevel === 'critical') {
      if (!showRecs) setShowRecs(true);
    }
  }, [fatigueData?.fatigueLevel, showRecs]);

  const handleProductView = useCallback((productId) => {
    trackProductView(productId, 0);
    toast('Viewed product (Event tracked)', { icon: '👁️' });
  }, [trackProductView]);

  const handleAddToCart = useCallback((productId) => {
    trackCartAction(productId, 'add');
    toast.success('Added to cart');
  }, [trackCartAction]);

  const handleSearchChange = (e) => {
    const val = e.target.value;
    updateFilter('search', val);
    if (val.length > 2) trackSearch(val);
  };

  const categories = ['Electronics', 'Home & Lifestyle', 'Fashion'];
  const isHighFatigue = ['high', 'critical'].includes(fatigueData?.fatigueLevel);

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Navbar />
      <FatigueIndicator fatigueData={fatigueData} />

      <main style={{
        flex: 1,
        padding: 'calc(var(--nav-height) + 24px) 24px 60px',
        maxWidth: 1400, margin: '0 auto', width: '100%',
        display: 'flex', gap: 32,
      }}>

        {/* Sidebar Filters — hides when fatigue is high */}
        {!isHighFatigue && (
          <aside style={{ width: 260, flexShrink: 0, animation: 'fadeIn 0.3s' }}>
            <div style={{
              position: 'sticky', top: 'calc(var(--nav-height) + 24px)',
              background: 'var(--glass-bg)', border: '1px solid var(--glass-border)',
              borderRadius: 'var(--r-lg)', padding: 24,
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 20 }}>
                <Filter size={18} color="var(--cyan)" />
                <h3 style={{ fontSize: '1.05rem', fontWeight: 600 }}>Filters</h3>
              </div>

              <div style={{ marginBottom: 24 }}>
                <h4 style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: 10, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                  Category
                </h4>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                  <label className="radio-label">
                    <input type="radio" name="cat" checked={!filters.category} onChange={() => updateFilter('category', '')} />
                    <span>All Categories</span>
                  </label>
                  {categories.map(c => (
                    <label key={c} className="radio-label">
                      <input type="radio" name="cat" checked={filters.category === c} onChange={() => updateFilter('category', c)} />
                      <span>{c}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div>
                <h4 style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: 10, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                  Min Rating
                </h4>
                <input
                  type="range" min="0" max="5" step="0.5"
                  value={filters.minRating || 0}
                  onChange={(e) => updateFilter('minRating', e.target.value)}
                  style={{ width: '100%', accentColor: 'var(--amber)' }}
                />
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: 4 }}>
                  <span>0</span><span>{filters.minRating || 0} Stars</span><span>5</span>
                </div>
              </div>
            </div>
          </aside>
        )}

        {/* Main Content */}
        <div style={{ flex: 1, minWidth: 0 }}>

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24, gap: 16, flexWrap: 'wrap' }}>
            <div>
              <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '2rem', fontWeight: 700, margin: 0 }}>
                {isHighFatigue ? 'Top Picks For You' : 'All Products'}
              </h1>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', margin: '4px 0 0' }}>
                {products.length} results
              </p>
            </div>

            <div style={{ position: 'relative', width: '100%', maxWidth: 300 }}>
              <Search size={16} color="var(--text-muted)" style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)' }} />
              <input
                type="text"
                placeholder="Search products..."
                className="input"
                style={{ paddingLeft: 38 }}
                value={filters.search}
                onChange={handleSearchChange}
              />
              {filters.search && (
                <button
                  onClick={() => updateFilter('search', '')}
                  style={{ position: 'absolute', right: 8, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}
                >
                  <X size={14} />
                </button>
              )}
            </div>
          </div>

          {isHighFatigue && (
            <div style={{
              background: 'var(--cyan-dim)', border: '1px solid rgba(0,212,255,0.2)',
              borderRadius: 'var(--r-md)', padding: '12px 16px', marginBottom: 24,
              display: 'flex', alignItems: 'center', gap: 12, animation: 'fadeUp 0.4s'
            }}>
              <Zap size={18} color="var(--cyan)" />
              <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--cyan)' }}>
                <strong>UI Adapted:</strong> We noticed you browsing a lot. We've hidden the sidebar to reduce clutter and highlighted our top recommendations for you.
              </p>
            </div>
          )}

          {loading ? (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: 20 }}>
              {[1, 2, 3, 4, 5, 6].map(i => (
                <div key={i} style={{
                  aspectRatio: '3/4', background: 'var(--glass-bg)', borderRadius: 'var(--r-lg)',
                  border: '1px solid var(--glass-border)', animation: 'shimmer 1.5s infinite',
                }} />
              ))}
            </div>
          ) : products.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '60px 0', color: 'var(--text-muted)' }}>
              <Hexagon size={40} style={{ margin: '0 auto 16px', opacity: 0.5 }} />
              <h3>No products found</h3>
              <p>Try adjusting your search or filters.</p>
              <button onClick={() => setFilters({ category: '', search: '', minRating: '' })} className="btn btn-ghost" style={{ marginTop: 16 }}>
                Clear Filters
              </button>
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: 20 }}>
              {products.map((p, i) => (
                <ProductCard
                  key={p._id}
                  product={p}
                  onHover={trackHover}
                  onView={handleProductView}
                  onAddToCart={handleAddToCart}
                  isRecommended={isHighFatigue && i < 3}
                  highlight={p.price < 50 ? 'Great Value' : null}
                />
              ))}
            </div>
          )}
        </div>
      </main>

      {showRecs && (
        <RecommendationPopup
          sessionId={sessionId}
          tenantId={DEMO_TENANT}
          fatigueData={fatigueData}
          onClose={() => setShowRecs(false)}
          onProductClick={handleProductView}
          onAddToCart={handleAddToCart}
        />
      )}
    </div>
  );
}
