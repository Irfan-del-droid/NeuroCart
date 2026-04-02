import { useState, useRef, useCallback } from 'react';
import { Star, ShoppingCart, Eye, Zap, TrendingUp } from 'lucide-react';

export default function ProductCard({ product, onAddToCart, onView, onHover, isRecommended = false, highlight = null }) {
  const [inCart, setInCart] = useState(false);
  const [imageLoaded, setImageLoaded] = useState(false);
  const hoverStartRef = useRef(null);

  const handleMouseEnter = useCallback(() => {
    hoverStartRef.current = Date.now();
  }, []);

  const handleMouseLeave = useCallback(() => {
    if (hoverStartRef.current) {
      const duration = Date.now() - hoverStartRef.current;
      if (duration > 500) { // Only track meaningful hovers
        onHover?.(product._id, duration);
      }
      hoverStartRef.current = null;
    }
  }, [product._id, onHover]);

  const handleClick = useCallback(() => {
    onView?.(product._id);
  }, [product._id, onView]);

  const handleAddToCart = useCallback((e) => {
    e.stopPropagation();
    setInCart(true);
    onAddToCart?.(product._id, 'add');
    setTimeout(() => setInCart(false), 2000);
  }, [product._id, onAddToCart]);

  const discount = product.originalPrice && product.price < product.originalPrice
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
    : null;

  const stars = Math.round((product.rating?.average || 0) * 2) / 2;

  return (
    <div
      onClick={handleClick}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      style={{
        position: 'relative',
        background: isRecommended
          ? 'linear-gradient(135deg, rgba(0,212,255,0.05), rgba(124,58,237,0.05))'
          : 'var(--glass-bg)',
        border: isRecommended
          ? '1px solid rgba(0,212,255,0.3)'
          : '1px solid var(--glass-border)',
        borderRadius: 'var(--r-lg)',
        overflow: 'hidden',
        cursor: 'pointer',
        transition: 'all 0.25s ease',
        display: 'flex',
        flexDirection: 'column',
      }}
      onMouseOver={(e) => {
        e.currentTarget.style.transform = 'translateY(-4px)';
        e.currentTarget.style.boxShadow = isRecommended
          ? '0 12px 40px rgba(0,212,255,0.15)'
          : '0 8px 32px rgba(0,0,0,0.4)';
      }}
      onMouseOut={(e) => {
        e.currentTarget.style.transform = 'translateY(0)';
        e.currentTarget.style.boxShadow = 'none';
      }}
    >
      {/* Recommended badge */}
      {isRecommended && (
        <div style={{
          position: 'absolute', top: 12, left: 12, zIndex: 2,
          background: 'linear-gradient(135deg, var(--cyan), var(--purple))',
          color: '#fff',
          padding: '3px 10px',
          borderRadius: 'var(--r-full)',
          fontSize: '0.68rem',
          fontWeight: 700,
          letterSpacing: '0.05em',
          display: 'flex', alignItems: 'center', gap: 4,
        }}>
          <Zap size={10} /> AI PICK
        </div>
      )}

      {/* Highlight badge */}
      {highlight && !isRecommended && (
        <div style={{
          position: 'absolute', top: 12, left: 12, zIndex: 2,
          background: 'var(--amber-dim)',
          color: 'var(--amber)',
          border: '1px solid rgba(245,158,11,0.3)',
          padding: '3px 10px',
          borderRadius: 'var(--r-full)',
          fontSize: '0.68rem',
          fontWeight: 700,
        }}>
          {highlight}
        </div>
      )}

      {/* Discount badge */}
      {discount && (
        <div style={{
          position: 'absolute', top: 12, right: 12, zIndex: 2,
          background: 'var(--pink)',
          color: '#fff',
          padding: '3px 8px',
          borderRadius: 'var(--r-sm)',
          fontSize: '0.72rem',
          fontWeight: 700,
        }}>
          -{discount}%
        </div>
      )}

      {/* Image */}
      <div style={{
        width: '100%',
        aspectRatio: '4/3',
        overflow: 'hidden',
        background: 'var(--bg-raised)',
        position: 'relative',
      }}>
        {!imageLoaded && (
          <div style={{
            position: 'absolute', inset: 0,
            background: 'linear-gradient(90deg, var(--glass-bg) 25%, rgba(255,255,255,0.04) 50%, var(--glass-bg) 75%)',
            backgroundSize: '200% 100%',
            animation: 'shimmer 1.5s infinite',
          }} />
        )}
        <img
          src={product.images?.[0] || `https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400&q=80`}
          alt={product.name}
          onLoad={() => setImageLoaded(true)}
          style={{
            width: '100%', height: '100%',
            objectFit: 'cover',
            transition: 'transform 0.4s ease, opacity 0.3s',
            opacity: imageLoaded ? 1 : 0,
          }}
          onMouseOver={(e) => e.currentTarget.style.transform = 'scale(1.05)'}
          onMouseOut={(e) => e.currentTarget.style.transform = 'scale(1)'}
        />
      </div>

      {/* Content */}
      <div style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '8px', flex: 1 }}>
        {/* Category */}
        <span style={{ fontSize: '0.7rem', color: 'var(--cyan)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em' }}>
          {product.category}
        </span>

        {/* Name */}
        <h3 style={{
          fontFamily: 'var(--font-display)',
          fontSize: '0.95rem',
          fontWeight: 600,
          color: 'var(--text-primary)',
          lineHeight: 1.3,
          display: '-webkit-box',
          WebkitLineClamp: 2,
          WebkitBoxOrient: 'vertical',
          overflow: 'hidden',
        }}>
          {product.name}
        </h3>

        {/* Rating */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <div style={{ display: 'flex', gap: 1 }}>
            {[1, 2, 3, 4, 5].map((s) => (
              <Star
                key={s}
                size={12}
                fill={s <= stars ? 'var(--amber)' : 'transparent'}
                color={s <= stars ? 'var(--amber)' : 'var(--text-muted)'}
              />
            ))}
          </div>
          <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
            {product.rating?.average?.toFixed(1)} ({(product.rating?.count || 0).toLocaleString()})
          </span>
        </div>

        {/* Recommendation reason */}
        {product.recommendationReason && (
          <div style={{
            fontSize: '0.73rem',
            color: 'var(--cyan)',
            background: 'var(--cyan-dim)',
            padding: '4px 10px',
            borderRadius: 'var(--r-sm)',
            border: '1px solid rgba(0,212,255,0.15)',
          }}>
            {product.recommendationReason}
          </div>
        )}

        {/* Footer: price + button */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 'auto', paddingTop: 8 }}>
          <div>
            <span style={{
              fontFamily: 'var(--font-display)',
              fontSize: '1.15rem',
              fontWeight: 700,
              color: 'var(--text-primary)',
            }}>
              ${product.price}
            </span>
            {product.originalPrice && (
              <span style={{
                fontSize: '0.8rem',
                color: 'var(--text-muted)',
                textDecoration: 'line-through',
                marginLeft: 6,
              }}>
                ${product.originalPrice}
              </span>
            )}
          </div>

          <button
            onClick={handleAddToCart}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              padding: '7px 14px',
              borderRadius: 'var(--r-sm)',
              border: 'none',
              background: inCart
                ? 'var(--green-dim)'
                : 'linear-gradient(135deg, var(--cyan), var(--purple))',
              color: inCart ? 'var(--green)' : '#fff',
              fontSize: '0.78rem',
              fontWeight: 600,
              cursor: 'pointer',
              transition: 'all 0.2s ease',
              whiteSpace: 'nowrap',
            }}
          >
            <ShoppingCart size={13} />
            {inCart ? 'Added!' : 'Add'}
          </button>
        </div>
      </div>
    </div>
  );
}
