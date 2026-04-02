import { useState, useEffect } from 'react';
import { Brain, Zap, Target, TrendingDown } from 'lucide-react';

const LEVEL_CONFIG = {
  none: { color: 'var(--green)', label: 'Focused', icon: '🧠', bg: 'var(--green-dim)' },
  low: { color: 'var(--cyan)', label: 'Engaged', icon: '⚡', bg: 'var(--cyan-dim)' },
  moderate: { color: 'var(--amber)', label: 'Tiring', icon: '😐', bg: 'var(--amber-dim)' },
  high: { color: 'var(--pink)', label: 'Fatigued', icon: '😓', bg: 'var(--pink-dim)' },
  critical: { color: 'var(--red)', label: 'Overloaded', icon: '🚨', bg: 'var(--red-dim)' },
};

export default function FatigueIndicator({ fatigueData, visible = true }) {
  const [expanded, setExpanded] = useState(false);
  const [prevScore, setPrevScore] = useState(0);
  const [trend, setTrend] = useState(0);

  const { fatigueScore = 0, fatigueLevel = 'none', cognitiveLoadScore = 0, decisionConfidence = 100 } = fatigueData || {};
  const config = LEVEL_CONFIG[fatigueLevel] || LEVEL_CONFIG.none;

  useEffect(() => {
    setTrend(fatigueScore - prevScore);
    setPrevScore(fatigueScore);
  }, [fatigueScore]);

  if (!visible) return null;

  return (
    <div
      style={{
        position: 'fixed',
        bottom: 24,
        right: 24,
        zIndex: 500,
        fontFamily: 'var(--font-body)',
      }}
    >
      {/* Expanded panel */}
      {expanded && (
        <div style={{
          marginBottom: 12,
          background: 'rgba(12, 12, 20, 0.95)',
          backdropFilter: 'blur(20px)',
          border: `1px solid ${config.color}30`,
          borderRadius: 'var(--r-lg)',
          padding: '20px',
          minWidth: 260,
          boxShadow: `0 8px 32px ${config.color}15`,
          animation: 'fadeUp 0.25s ease',
        }}>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)', marginBottom: 16 }}>
            NEUROCART · LIVE ANALYSIS
          </div>

          <Metric
            label="Fatigue Score"
            value={fatigueScore}
            max={100}
            color={config.color}
            icon={<Brain size={13} />}
            format={(v) => `${v}/100`}
          />
          <Metric
            label="Cognitive Load"
            value={cognitiveLoadScore}
            max={100}
            color="var(--purple)"
            icon={<Zap size={13} />}
            format={(v) => `${v}/100`}
          />
          <Metric
            label="Decision Confidence"
            value={decisionConfidence}
            max={100}
            color="var(--cyan)"
            icon={<Target size={13} />}
            format={(v) => `${v}%`}
            invert
          />

          <div style={{
            marginTop: 16,
            padding: '10px 12px',
            background: config.bg,
            borderRadius: 'var(--r-sm)',
            border: `1px solid ${config.color}25`,
            display: 'flex',
            alignItems: 'center',
            gap: 8,
          }}>
            <span style={{ fontSize: '1.1rem' }}>{config.icon}</span>
            <div>
              <div style={{ fontSize: '0.78rem', fontWeight: 600, color: config.color }}>{config.label}</div>
              <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                {fatigueLevel === 'critical' && 'AI assistance activated'}
                {fatigueLevel === 'high' && 'Showing top recommendations'}
                {fatigueLevel === 'moderate' && 'Simplifying your view'}
                {fatigueLevel === 'low' && 'Everything looks good'}
                {fatigueLevel === 'none' && 'You\'re fully focused'}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Floating toggle button */}
      <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
        <button
          onClick={() => setExpanded(!expanded)}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            padding: '10px 16px',
            background: expanded ? 'rgba(12, 12, 20, 0.97)' : 'rgba(12, 12, 20, 0.85)',
            backdropFilter: 'blur(16px)',
            border: `1px solid ${config.color}40`,
            borderRadius: 'var(--r-full)',
            color: 'var(--text-primary)',
            cursor: 'pointer',
            boxShadow: `0 4px 20px ${config.color}20`,
            transition: 'all 0.3s ease',
          }}
        >
          {/* Animated score ring */}
          <div style={{ position: 'relative', width: 28, height: 28 }}>
            <svg width="28" height="28" viewBox="0 0 28 28" style={{ transform: 'rotate(-90deg)' }}>
              <circle cx="14" cy="14" r="11" fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="2.5" />
              <circle
                cx="14" cy="14" r="11" fill="none"
                stroke={config.color}
                strokeWidth="2.5"
                strokeDasharray={`${2 * Math.PI * 11}`}
                strokeDashoffset={`${2 * Math.PI * 11 * (1 - fatigueScore / 100)}`}
                strokeLinecap="round"
                style={{ transition: 'stroke-dashoffset 0.6s ease, stroke 0.4s ease' }}
              />
            </svg>
            <span style={{
              position: 'absolute', inset: 0,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: '0.6rem', fontWeight: 700, color: config.color,
              fontFamily: 'var(--font-mono)',
            }}>
              {fatigueScore}
            </span>
          </div>

          <div style={{ lineHeight: 1 }}>
            <div style={{ fontSize: '0.72rem', fontWeight: 600, color: config.color }}>{config.label}</div>
            <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>
              {trend > 0 ? '↑' : trend < 0 ? '↓' : '—'} fatigue
            </div>
          </div>
        </button>
      </div>
    </div>
  );
}

function Metric({ label, value, max, color, icon, format, invert }) {
  const percentage = (value / max) * 100;
  const barColor = invert
    ? value > 70 ? 'var(--green)' : value > 40 ? 'var(--amber)' : 'var(--red)'
    : color;

  return (
    <div style={{ marginBottom: 14 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
          <span style={{ color }}>{icon}</span>
          {label}
        </div>
        <span style={{ fontSize: '0.8rem', fontWeight: 600, fontFamily: 'var(--font-mono)', color: barColor }}>
          {format(value)}
        </span>
      </div>
      <div style={{ height: 4, background: 'rgba(255,255,255,0.06)', borderRadius: 2 }}>
        <div style={{
          height: '100%',
          width: `${percentage}%`,
          background: barColor,
          borderRadius: 2,
          transition: 'width 0.5s ease, background 0.3s ease',
          boxShadow: `0 0 8px ${barColor}60`,
        }} />
      </div>
    </div>
  );
}
