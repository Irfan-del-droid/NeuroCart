import { useState, useEffect } from 'react';
import { X, Zap, Brain, ChevronRight, Star, TrendingUp } from 'lucide-react';
import { recommendationsAPI } from '../services/api';

const FATIGUE_MESSAGES = {
  moderate: { title: "You might love these", subtitle: "Curated based on your browsing", emoji: "✨" },
  high: { title: "Top picks for you", subtitle: "We noticed you've been browsing a while", emoji: "🎯" },
  critical: { title: "Let us help you decide", subtitle: "Based on your interests — no more scrolling needed", emoji: "🧠" },
};

export default function RecommendationPopup({ sessionId, tenantId, fatigueData, onClose, onProductClick, onAddToCart }) {
  const [recommendations, setRecs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [visible, setVisible] = useState(false);

  const { fatigueLevel, fatigueScore, decisionConfidence } = fatigueData || {};
  const msgConfig = FATIGUE_MESSAGES[fatigueLevel] || FATIGUE_MESSAGES.moderate;

  useEffect(() => {
    if (!sessionId || !tenantId) return;
    setLoading(true);

    recommendationsAPI.get(sessionId, tenantId, 3)
      .then(({ data }) => {
        setRecs(data.data?.recommendations || []);
      })
      .catch(console.error)
      .finally(() => {
        setLoading(false);
        setTimeout(() => setVisible(true), 50);
      });
  }, [sessionId, tenantId]);

  const handleClose = () => {
    setVisible(false);
    setTimeout(onClose, 300);
  };

  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 800,
      display: 'flex', alignItems: 'flex-end', justifyContent: 'center',
      padding: '0 16px 24px',
      background: 'rgba(5, 5, 8, 0.7)',
      backdropFilter: 'blur(4px)',
      opacity: visible ? 1 : 0,
      transition: 'opacity 0.3s ease',
    }}>
      <div style={{
        width: '100%',
        maxWidth: 640,
        background: 'rgba(14, 14, 24, 0.98)',
        border: '1px solid rgba(0, 212, 255, 0.25)',
        borderRadius: 'var(--r-xl)',
        overflow: 'hidden',
        boxShadow: '0 -8px 60px rgba(0, 212, 255, 0.12), 0 0 100px rgba(0,0,0,0.8)',
        transform: visible ? 'translateY(0)' : 'translateY(40px)',
        transition: 'transform 0.35s cubic-bezier(0.16, 1, 0.3, 1)',
      }}>
        {/* Header */}
        <div style={{
          background: 'linear-gradient(135deg, rgba(0,212,255,0.08), rgba(124,58,237,0.08))',
          borderBottom: '1px solid rgba(255,255,255,0.06)',
          padding: '20px 24px',
          display: 'flex',
          alignItems: 'flex-start',
          justifyContent: 'space-between',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div style={{
              width: 42, height: 42,
              background: 'linear-gradient(135deg, var(--cyan), var(--purple))',
              borderRadius: 'var(--r-md)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: '1.3rem',
              boxShadow: '0 0 20px rgba(0,212,255,0.3)',
            }}>
              {msgConfig.emoji}
            </div>
            <div>
              <h3 style={{
                fontFamily: 'var(--font-display)',
                fontSize: '1.05rem',
                fontWeight: 700,
                margin: 0,
                color: 'var(--text-primary)',
              }}>
                {msgConfig.title}
              </h3>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', margin: 0 }}>
                {msgConfig.subtitle}
              </p>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            {/* Fatigue indicators */}
            <div style={{
              display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 3,
              padding: '6px 12px',
              background: 'var(--glass-bg)',
              borderRadius: 'var(--r-sm)',
              border: '1px solid var(--glass-border)',
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: '0.7rem' }}>
                <Brain size={11} color="var(--pink)" />
                <span style={{ color: 'var(--text-muted)' }}>Fatigue</span>
                <span style={{ fontFamily: 'var(--font-mono)', color: 'var(--pink)', fontWeight: 600 }}>{fatigueScore}</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: '0.7rem' }}>
                <Zap size={11} color="var(--cyan)" />
                <span style={{ color: 'var(--text-muted)' }}>Confidence</span>
                <span style={{ fontFamily: 'var(--font-mono)', color: 'var(--cyan)', fontWeight: 600 }}>{decisionConfidence}%</span>
              </div>
            </div>

            <button
              onClick={handleClose}
              style={{
                width: 32, height: 32, borderRadius: '50%',
                background: 'var(--glass-bg)', border: '1px solid var(--glass-border)',
                color: 'var(--text-secondary)', cursor: 'pointer',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}
            >
              <X size={15} />
            </button>
          </div>
        </div>

        {/* Products */}
        <div style={{ padding: '20px 24px' }}>
          {loading ? (
            <div style={{ display: 'flex', justifyContent: 'center', padding: '40px 0' }}>
              <div className="spinner" />
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12 }}>
              {recommendations.map((product, i) => (
                <RecommendCard
                  key={product._id}
                  product={product}
                  rank={i + 1}
                  onView={() => onProductClick?.(product)}
                  onAdd={() => onAddToCart?.(product._id, 'add')}
                />
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        <div style={{
          borderTop: '1px solid var(--glass-border)',
          padding: '14px 24px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.73rem', color: 'var(--text-muted)' }}>
            <Brain size={12} color="var(--purple)" />
            Powered by NeuroCart AI · Decision Fatigue Engine
          </div>
          <button
            onClick={handleClose}
            style={{
              fontSize: '0.8rem', color: 'var(--text-secondary)',
              background: 'none', border: 'none', cursor: 'pointer',
              display: 'flex', alignItems: 'center', gap: 4,
            }}
          >
            Continue browsing <ChevronRight size={13} />
          </button>
        </div>
      </div>
    </div>
  );
}

function RecommendCard({ product, rank, onView, onAdd }) {
  const [added, setAdded] = useState(false);

  const rankColors = ['var(--cyan)', 'var(--purple)', 'var(--pink)'];

  const handleAdd = (e) => {
    e.stopPropagation();
    setAdded(true);
    onAdd?.();
    setTimeout(() => setAdded(false), 2000);
  };

  return (
    <div
      onClick={onView}
      style={{
        background: 'var(--glass-bg)',
        border: '1px solid var(--glass-border)',
        borderRadius: 'var(--r-md)',
        overflow: 'hidden',
        cursor: 'pointer',
        transition: 'all 0.2s ease',
      }}
      onMouseOver={(e) => {
        e.currentTarget.style.borderColor = rankColors[rank - 1] + '50';
        e.currentTarget.style.transform = 'scale(1.02)';
      }}
      onMouseOut={(e) => {
        e.currentTarget.style.borderColor = 'var(--glass-border)';
        e.currentTarget.style.transform = 'scale(1)';
      }}
    >
      {/* Rank indicator */}
      <div style={{
        background: `linear-gradient(135deg, ${rankColors[rank - 1]}20, transparent)`,
        borderBottom: `1px solid ${rankColors[rank - 1]}25`,
        padding: '6px 10px',
        display: 'flex', alignItems: 'center', gap: 5,
        fontSize: '0.68rem', fontWeight: 700, color: rankColors[rank - 1],
      }}>
        <TrendingUp size={10} />
        #{rank} PICK
      </div>

      {/* Image */}
      <div style={{ aspectRatio: '1', overflow: 'hidden', background: 'var(--bg-raised)' }}>
        <img
          src={product.images?.[0] || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=300'}
          alt={product.name}
          style={{ width: '100%', height: '100%', objectFit: 'cover', transition: 'transform 0.3s' }}
          onMouseOver={(e) => e.currentTarget.style.transform = 'scale(1.06)'}
          onMouseOut={(e) => e.currentTarget.style.transform = 'scale(1)'}
        />
      </div>

      <div style={{ padding: '10px' }}>
        <p style={{
          fontSize: '0.78rem', fontWeight: 600, lineHeight: 1.3,
          color: 'var(--text-primary)', margin: '0 0 6px',
          display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden',
        }}>
          {product.name}
        </p>

        <div style={{ display: 'flex', alignItems: 'center', gap: 4, marginBottom: 6 }}>
          <Star size={10} fill="var(--amber)" color="var(--amber)" />
          <span style={{ fontSize: '0.72rem', color: 'var(--text-secondary)' }}>
            {product.rating?.average?.toFixed(1)}
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <span style={{ fontSize: '0.9rem', fontWeight: 700, color: 'var(--text-primary)' }}>
            ${product.price}
          </span>
          <button
            onClick={handleAdd}
            style={{
              padding: '4px 10px',
              background: added ? 'var(--green-dim)' : `${rankColors[rank - 1]}20`,
              border: `1px solid ${added ? 'rgba(0,229,160,0.3)' : rankColors[rank - 1] + '40'}`,
              borderRadius: 'var(--r-sm)',
              color: added ? 'var(--green)' : rankColors[rank - 1],
              fontSize: '0.7rem', fontWeight: 600, cursor: 'pointer',
              transition: 'all 0.2s',
            }}
          >
            {added ? '✓' : 'Add'}
          </button>
        </div>

        {product.recommendationReason && (
          <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)', marginTop: 6 }}>
            {product.recommendationReason}
          </div>
        )}
      </div>
    </div>
  );
}
