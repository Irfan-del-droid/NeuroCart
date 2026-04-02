import { useState, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Brain, Eye, EyeOff, Zap, ArrowLeft } from 'lucide-react';
import toast from 'react-hot-toast';
import ParticleBackground from '../components/ParticleBackground';

export default function Auth() {
  const [searchParams] = useSearchParams();
  const [mode, setMode] = useState(searchParams.get('mode') === 'register' ? 'register' : 'login');
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const { login, register, user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => { if (user) navigate('/dashboard'); }, [user]);

  const update = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (mode === 'login') {
        await login(form.email, form.password);
        toast.success('Welcome back!');
      } else {
        if (!form.name.trim()) { toast.error('Name is required'); setLoading(false); return; }
        await register(form.name, form.email, form.password);
        toast.success('Account created! Welcome to NeuroCart.');
      }
      navigate('/dashboard');
    } catch (err) {
      const msg = err.response?.data?.message || 'Something went wrong';
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  const fillDemo = () => setForm({ name: 'Demo User', email: 'demo@neurocart.ai', password: 'demo123456' });

  return (
    <div style={{
      minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
      padding: '24px', position: 'relative',
    }}>
      <ParticleBackground intensity={0.6} />

      {/* Back link */}
      <Link to="/" style={{
        position: 'fixed', top: 24, left: 24, zIndex: 10,
        display: 'flex', alignItems: 'center', gap: 6,
        color: 'var(--text-muted)', fontSize: '0.85rem',
        textDecoration: 'none', transition: 'color 0.2s',
      }}
        onMouseOver={(e) => e.currentTarget.style.color = 'var(--text-primary)'}
        onMouseOut={(e) => e.currentTarget.style.color = 'var(--text-muted)'}
      >
        <ArrowLeft size={15} /> Back
      </Link>

      <div style={{
        width: '100%', maxWidth: 420, position: 'relative', zIndex: 1,
        animation: 'fadeUp 0.4s ease',
      }}>
        {/* Logo */}
        <div style={{ textAlign: 'center', marginBottom: 36 }}>
          <div style={{
            width: 52, height: 52, margin: '0 auto 14px',
            background: 'linear-gradient(135deg, var(--cyan), var(--purple))',
            borderRadius: 'var(--r-md)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            boxShadow: '0 0 30px rgba(0,212,255,0.3)',
          }}>
            <Brain size={26} color="#fff" />
          </div>
          <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '1.6rem', fontWeight: 700, marginBottom: 6 }}>
            {mode === 'login' ? 'Welcome back' : 'Create your account'}
          </h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>
            {mode === 'login' ? 'Sign in to your NeuroCart dashboard' : 'Start detecting decision fatigue for free'}
          </p>
        </div>

        {/* Card */}
        <div style={{
          background: 'rgba(14, 14, 24, 0.9)',
          border: '1px solid var(--glass-border)',
          borderRadius: 'var(--r-xl)',
          padding: '32px',
          backdropFilter: 'blur(16px)',
        }}>
          {/* Mode toggle */}
          <div style={{
            display: 'grid', gridTemplateColumns: '1fr 1fr',
            background: 'var(--glass-bg)', border: '1px solid var(--glass-border)',
            borderRadius: 'var(--r-md)', padding: 4, marginBottom: 28,
          }}>
            {['login', 'register'].map((m) => (
              <button key={m} onClick={() => setMode(m)} style={{
                padding: '9px', borderRadius: '8px',
                border: 'none', cursor: 'pointer',
                background: mode === m ? 'linear-gradient(135deg, var(--cyan), var(--purple))' : 'transparent',
                color: mode === m ? '#fff' : 'var(--text-muted)',
                fontWeight: 600, fontSize: '0.85rem',
                transition: 'all 0.2s',
              }}>
                {m === 'login' ? 'Sign In' : 'Register'}
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {mode === 'register' && (
              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 6 }}>
                  Full Name
                </label>
                <input
                  type="text" value={form.name} onChange={update('name')}
                  placeholder="Jane Smith" className="input"
                  required minLength={2}
                />
              </div>
            )}

            <div>
              <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 6 }}>
                Email
              </label>
              <input
                type="email" value={form.email} onChange={update('email')}
                placeholder="you@company.com" className="input"
                required
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 6 }}>
                Password
              </label>
              <div style={{ position: 'relative' }}>
                <input
                  type={showPw ? 'text' : 'password'}
                  value={form.password} onChange={update('password')}
                  placeholder="At least 6 characters" className="input"
                  required minLength={6}
                  style={{ paddingRight: 44 }}
                />
                <button type="button" onClick={() => setShowPw(!showPw)} style={{
                  position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)',
                  background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer',
                }}>
                  {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <button
              type="submit" disabled={loading}
              className="btn btn-primary"
              style={{ width: '100%', padding: '12px', fontSize: '0.95rem', marginTop: 8, opacity: loading ? 0.7 : 1 }}
            >
              {loading ? (
                <><div className="spinner" style={{ width: 18, height: 18, borderWidth: 2 }} /> Processing...</>
              ) : (
                <><Zap size={16} />{mode === 'login' ? 'Sign In' : 'Create Account'}</>
              )}
            </button>
          </form>

          {/* Demo shortcut */}
          <div style={{ marginTop: 20, padding: '14px', background: 'var(--cyan-dim)', borderRadius: 'var(--r-md)', border: '1px solid rgba(0,212,255,0.15)' }}>
            <div style={{ fontSize: '0.75rem', color: 'var(--cyan)', fontWeight: 600, marginBottom: 6 }}>
              🚀 DEMO CREDENTIALS
            </div>
            <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginBottom: 10 }}>
              demo@neurocart.ai / demo123456
            </div>
            <button onClick={fillDemo} style={{
              width: '100%', padding: '8px',
              background: 'rgba(0,212,255,0.1)',
              border: '1px solid rgba(0,212,255,0.2)',
              borderRadius: 'var(--r-sm)',
              color: 'var(--cyan)', fontSize: '0.8rem', fontWeight: 600, cursor: 'pointer',
              transition: 'background 0.2s',
            }}>
              Fill Demo Credentials
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
