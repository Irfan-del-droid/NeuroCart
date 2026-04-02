import { Link } from 'react-router-dom';
import { Brain, Zap, TrendingUp, Shield, BarChart3, Layers, ChevronRight, CheckCircle, Activity } from 'lucide-react';
import ParticleBackground from '../components/ParticleBackground';

export default function Landing() {
  return (
    <div style={{ position: 'relative', overflowX: 'hidden' }}>
      <ParticleBackground intensity={1} />

      {/* ── Hero ─────────────────────────────────────────────────────────── */}
      <section style={{
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        textAlign: 'center',
        padding: 'calc(var(--nav-height) + 60px) 24px 80px',
        position: 'relative',
        zIndex: 1,
      }}>
        {/* Ambient glow blobs */}
        <div style={{
          position: 'absolute', top: '20%', left: '50%', transform: 'translateX(-50%)',
          width: 600, height: 600,
          background: 'radial-gradient(ellipse, rgba(0,212,255,0.06) 0%, transparent 70%)',
          pointerEvents: 'none',
        }} />
        <div style={{
          position: 'absolute', top: '30%', left: '20%',
          width: 400, height: 400,
          background: 'radial-gradient(ellipse, rgba(124,58,237,0.05) 0%, transparent 70%)',
          pointerEvents: 'none',
        }} />

        {/* Eyebrow badge */}
        <div style={{
          display: 'inline-flex', alignItems: 'center', gap: 8,
          background: 'linear-gradient(135deg, rgba(0,212,255,0.1), rgba(124,58,237,0.1))',
          border: '1px solid rgba(0,212,255,0.2)',
          borderRadius: 'var(--r-full)',
          padding: '6px 16px',
          marginBottom: 28,
          fontSize: '0.78rem',
          color: 'var(--cyan)',
          fontWeight: 600,
          letterSpacing: '0.05em',
          animation: 'fadeUp 0.5s ease',
        }}>
          <Activity size={13} />
          REAL-TIME AI DECISION ENGINE
        </div>

        <h1 style={{
          fontFamily: 'var(--font-display)',
          fontSize: 'clamp(2.8rem, 7vw, 5.5rem)',
          fontWeight: 800,
          lineHeight: 1.05,
          marginBottom: 24,
          maxWidth: 820,
          animation: 'fadeUp 0.6s 0.1s ease both',
        }}>
          Stop Losing Customers<br />
          to <span className="gradient-text">Decision Fatigue</span>
        </h1>

        <p style={{
          fontSize: 'clamp(1rem, 2vw, 1.2rem)',
          color: 'var(--text-secondary)',
          maxWidth: 580,
          lineHeight: 1.7,
          marginBottom: 44,
          animation: 'fadeUp 0.6s 0.2s ease both',
        }}>
          NeuroCart detects invisible decision fatigue in real-time using behavioral AI,
          then automatically adapts your store's UI to convert browsers into buyers.
        </p>

        <div style={{
          display: 'flex', gap: 14, flexWrap: 'wrap', justifyContent: 'center',
          animation: 'fadeUp 0.6s 0.3s ease both',
        }}>
          <Link to="/auth?mode=register" className="btn btn-primary" style={{ padding: '13px 30px', fontSize: '0.95rem' }}>
            <Zap size={16} />
            Start Free — No Card Required
          </Link>
          <Link to="/shop" className="btn btn-ghost" style={{ padding: '13px 28px', fontSize: '0.95rem' }}>
            Live Demo
            <ChevronRight size={16} />
          </Link>
        </div>

        {/* Stats strip */}
        <div style={{
          display: 'flex', gap: 0, flexWrap: 'wrap', justifyContent: 'center',
          marginTop: 72,
          animation: 'fadeUp 0.6s 0.4s ease both',
        }}>
          {[
            { value: '34%', label: 'Avg. lift in conversions' },
            { value: '2.1s', label: 'Fatigue detection speed' },
            { value: '89%', label: 'Cart abandon reduction' },
            { value: '10M+', label: 'Sessions analyzed' },
          ].map((stat, i) => (
            <div key={i} style={{
              padding: '20px 36px',
              borderRight: i < 3 ? '1px solid var(--glass-border)' : 'none',
              textAlign: 'center',
            }}>
              <div style={{
                fontFamily: 'var(--font-display)',
                fontSize: '2rem',
                fontWeight: 800,
                background: 'linear-gradient(135deg, var(--cyan), var(--purple))',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
              }}>
                {stat.value}
              </div>
              <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: 4 }}>{stat.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* ── How It Works ─────────────────────────────────────────────────── */}
      <section id="features" style={{ padding: '100px 0', position: 'relative', zIndex: 1 }}>
        <div className="container">
          <div style={{ textAlign: 'center', marginBottom: 64 }}>
            <span className="badge badge-purple" style={{ marginBottom: 16 }}>HOW IT WORKS</span>
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(1.8rem, 4vw, 3rem)', fontWeight: 700, marginBottom: 16 }}>
              The Decision Fatigue Loop
            </h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '1rem', maxWidth: 500, margin: '0 auto' }}>
              Your users scroll endlessly, filter repeatedly, and abandon carts — not because they don't want to buy, but because choosing is exhausting.
            </p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 20 }}>
            {[
              { step: '01', icon: <Activity size={22} />, color: 'var(--cyan)', title: 'Track Behavior', desc: 'Our lightweight SDK captures scroll speed, filter changes, hover hesitation, and cart volatility in real-time.' },
              { step: '02', icon: <Brain size={22} />, color: 'var(--purple)', title: 'Detect Fatigue', desc: 'The AI engine scores sessions 0-100 using 8 behavioral signals, classifying fatigue level in under 2 seconds.' },
              { step: '03', icon: <Layers size={22} />, color: 'var(--pink)', title: 'Adapt the UI', desc: 'When fatigue is detected, the interface automatically simplifies — showing Top 3 picks, hiding clutter, enabling comparison mode.' },
              { step: '04', icon: <TrendingUp size={22} />, color: 'var(--green)', title: 'Measure Lift', desc: 'Dashboard analytics show exactly how much NeuroCart improved conversion rates for each fatigue level.' },
            ].map((item) => (
              <div key={item.step} className="card" style={{ position: 'relative', overflow: 'hidden' }}>
                <div style={{
                  position: 'absolute', top: 16, right: 16,
                  fontFamily: 'var(--font-mono)', fontSize: '2.5rem', fontWeight: 800,
                  color: `${item.color}08`, lineHeight: 1,
                }}>
                  {item.step}
                </div>
                <div style={{
                  width: 44, height: 44, borderRadius: 'var(--r-md)',
                  background: `${item.color}15`,
                  border: `1px solid ${item.color}30`,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  marginBottom: 16, color: item.color,
                }}>
                  {item.icon}
                </div>
                <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.05rem', fontWeight: 700, marginBottom: 10 }}>{item.title}</h3>
                <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', lineHeight: 1.6 }}>{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Features Grid ─────────────────────────────────────────────────── */}
      <section style={{ padding: '80px 0', position: 'relative', zIndex: 1 }}>
        <div className="container">
          <div style={{ textAlign: 'center', marginBottom: 56 }}>
            <span className="badge badge-cyan" style={{ marginBottom: 16 }}>CAPABILITIES</span>
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(1.8rem, 4vw, 3rem)', fontWeight: 700 }}>
              Everything You Need to<br /><span className="gradient-text">Convert More</span>
            </h2>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 16 }}>
            {FEATURES.map((f) => (
              <FeatureCard key={f.title} {...f} />
            ))}
          </div>
        </div>
      </section>

      {/* ── Pricing ───────────────────────────────────────────────────────── */}
      <section id="pricing" style={{ padding: '100px 0', position: 'relative', zIndex: 1 }}>
        <div className="container">
          <div style={{ textAlign: 'center', marginBottom: 56 }}>
            <span className="badge badge-green" style={{ marginBottom: 16 }}>PRICING</span>
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(1.8rem, 4vw, 3rem)', fontWeight: 700 }}>
              Simple, Usage-Based Pricing
            </h2>
            <p style={{ color: 'var(--text-secondary)', marginTop: 12 }}>Start free. Scale as you grow.</p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 20, maxWidth: 960, margin: '0 auto' }}>
            {PLANS.map((plan) => (
              <PricingCard key={plan.name} {...plan} />
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA ───────────────────────────────────────────────────────────── */}
      <section style={{ padding: '100px 0 120px', position: 'relative', zIndex: 1 }}>
        <div className="container" style={{ textAlign: 'center' }}>
          <div style={{
            background: 'linear-gradient(135deg, rgba(0,212,255,0.07), rgba(124,58,237,0.07))',
            border: '1px solid rgba(0,212,255,0.15)',
            borderRadius: 'var(--r-xl)',
            padding: '64px 40px',
            maxWidth: 720, margin: '0 auto',
          }}>
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(1.6rem, 4vw, 2.8rem)', fontWeight: 700, marginBottom: 16 }}>
              Ready to Stop the Scroll?
            </h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '1rem', marginBottom: 36, maxWidth: 440, margin: '0 auto 36px' }}>
              Join hundreds of merchants using NeuroCart to rescue customers from decision paralysis.
            </p>
            <Link to="/auth?mode=register" className="btn btn-primary" style={{ padding: '14px 36px', fontSize: '1rem' }}>
              <Zap size={17} />
              Get Started Free Today
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer style={{
        borderTop: '1px solid var(--glass-border)',
        padding: '28px 0',
        textAlign: 'center',
        color: 'var(--text-muted)',
        fontSize: '0.82rem',
        position: 'relative',
        zIndex: 1,
      }}>
        <p>© 2024 NeuroCart AI · Built with care for eCommerce merchants everywhere</p>
      </footer>
    </div>
  );
}

const FEATURES = [
  { icon: <Activity size={20} />, color: 'var(--cyan)', title: 'Real-Time Tracking SDK', desc: 'Drop-in JavaScript snippet. Tracks scroll, hover, filter, cart patterns with &lt;2KB overhead.' },
  { icon: <Brain size={20} />, color: 'var(--purple)', title: 'Cognitive Load Score', desc: 'Measures how much information overload a user is experiencing beyond just time-on-page.' },
  { icon: <Zap size={20} />, color: 'var(--pink)', title: 'Decision Confidence Meter', desc: 'Predicts likelihood of purchase decision. Triggers interventions at the right moment.' },
  { icon: <BarChart3 size={20} />, color: 'var(--green)', title: 'Admin Analytics Dashboard', desc: 'Heatmaps, fatigue distribution, A/B testing results, and conversion attribution.' },
  { icon: <Layers size={20} />, color: 'var(--amber)', title: 'Auto-Comparison Mode', desc: 'When fatigue is high, automatically surfaces side-by-side product comparison.' },
  { icon: <Shield size={20} />, color: 'var(--cyan)', title: 'Multi-Tenant SaaS', desc: 'Full tenant isolation, API key management, and per-plan usage billing.' },
];

const PLANS = [
  {
    name: 'Free',
    price: '$0',
    period: '/month',
    color: 'var(--text-secondary)',
    popular: false,
    features: ['10,000 events/mo', '500 sessions', '1 store integration', 'Basic fatigue scoring', 'Community support'],
    cta: 'Start Free',
  },
  {
    name: 'Pro',
    price: '$49',
    period: '/month',
    color: 'var(--cyan)',
    popular: true,
    features: ['500K events/mo', '25,000 sessions', 'Unlimited integrations', 'Full AI recommendation engine', 'A/B testing', 'Priority support'],
    cta: 'Start Pro Trial',
  },
  {
    name: 'Enterprise',
    price: 'Custom',
    period: '',
    color: 'var(--purple)',
    popular: false,
    features: ['Unlimited events', 'Unlimited sessions', 'Custom AI model training', 'SLA guarantee', 'Dedicated engineer', 'White-label option'],
    cta: 'Contact Sales',
  },
];

function FeatureCard({ icon, color, title, desc }) {
  return (
    <div className="card" style={{ display: 'flex', gap: 16 }}>
      <div style={{
        width: 40, height: 40, borderRadius: 'var(--r-sm)', flexShrink: 0,
        background: `${color}15`, border: `1px solid ${color}30`,
        display: 'flex', alignItems: 'center', justifyContent: 'center', color,
      }}>
        {icon}
      </div>
      <div>
        <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '0.95rem', fontWeight: 700, marginBottom: 6 }}>{title}</h3>
        <p style={{ fontSize: '0.83rem', color: 'var(--text-secondary)', lineHeight: 1.6 }} dangerouslySetInnerHTML={{ __html: desc }} />
      </div>
    </div>
  );
}

function PricingCard({ name, price, period, color, popular, features, cta }) {
  return (
    <div style={{
      background: popular ? 'linear-gradient(135deg, rgba(0,212,255,0.06), rgba(124,58,237,0.06))' : 'var(--glass-bg)',
      border: popular ? '1px solid rgba(0,212,255,0.3)' : '1px solid var(--glass-border)',
      borderRadius: 'var(--r-lg)',
      padding: '32px',
      position: 'relative',
      boxShadow: popular ? 'var(--shadow-cyan)' : 'none',
    }}>
      {popular && (
        <div style={{
          position: 'absolute', top: -12, left: '50%', transform: 'translateX(-50%)',
          background: 'linear-gradient(135deg, var(--cyan), var(--purple))',
          color: '#fff', padding: '4px 16px', borderRadius: 'var(--r-full)',
          fontSize: '0.72rem', fontWeight: 700, letterSpacing: '0.05em',
        }}>
          MOST POPULAR
        </div>
      )}

      <div style={{ marginBottom: 24 }}>
        <div style={{ fontSize: '0.85rem', fontWeight: 600, color, marginBottom: 8 }}>{name}</div>
        <div style={{ fontFamily: 'var(--font-display)', fontSize: '2.4rem', fontWeight: 800 }}>
          {price}<span style={{ fontSize: '0.9rem', fontWeight: 400, color: 'var(--text-muted)' }}>{period}</span>
        </div>
      </div>

      <ul style={{ listStyle: 'none', marginBottom: 28, display: 'flex', flexDirection: 'column', gap: 10 }}>
        {features.map((f) => (
          <li key={f} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
            <CheckCircle size={14} color={color} />
            {f}
          </li>
        ))}
      </ul>

      <Link
        to="/auth?mode=register"
        className={popular ? 'btn btn-primary' : 'btn btn-ghost'}
        style={{ width: '100%', justifyContent: 'center', padding: '11px' }}
      >
        {cta}
      </Link>
    </div>
  );
}
