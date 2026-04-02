import { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Brain, ShoppingBag, LayoutDashboard, LogOut, Menu, X, Zap, User } from 'lucide-react';

export default function Navbar() {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handler, { passive: true });
    return () => window.removeEventListener('scroll', handler);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  const handleLogout = () => {
    logout();
    navigate('/');
    setUserMenuOpen(false);
  };

  const isActive = (path) => location.pathname === path;

  return (
    <>
      <nav
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          height: 'var(--nav-height)',
          zIndex: 1000,
          display: 'flex',
          alignItems: 'center',
          transition: 'all 0.3s ease',
          background: scrolled
            ? 'rgba(8, 8, 16, 0.92)'
            : 'transparent',
          backdropFilter: scrolled ? 'blur(20px)' : 'none',
          borderBottom: scrolled
            ? '1px solid rgba(255,255,255,0.06)'
            : '1px solid transparent',
        }}
      >
        <div className="container" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          {/* Logo */}
          <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: '10px', textDecoration: 'none' }}>
            <div style={{
              width: 36, height: 36,
              background: 'linear-gradient(135deg, var(--cyan), var(--purple))',
              borderRadius: '10px',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              boxShadow: '0 0 20px rgba(0,212,255,0.3)',
            }}>
              <Brain size={20} color="#fff" />
            </div>
            <span style={{ fontFamily: 'var(--font-display)', fontSize: '1.2rem', fontWeight: 700 }}>
              Neuro<span className="gradient-text">Cart</span>
            </span>
          </Link>

          {/* Desktop Nav */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
            {user ? (
              <>
                <NavLink to="/shop" active={isActive('/shop')} icon={<ShoppingBag size={15} />}>Shop Demo</NavLink>
                <NavLink to="/dashboard" active={isActive('/dashboard')} icon={<LayoutDashboard size={15} />}>Dashboard</NavLink>
              </>
            ) : (
              <>
                <NavLink to="/#features" active={false}>Features</NavLink>
                <NavLink to="/#pricing" active={false}>Pricing</NavLink>
              </>
            )}
          </div>

          {/* Right side */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            {user ? (
              <div style={{ position: 'relative' }}>
                <button
                  onClick={() => setUserMenuOpen(!userMenuOpen)}
                  style={{
                    display: 'flex', alignItems: 'center', gap: '8px',
                    background: 'var(--glass-bg)',
                    border: '1px solid var(--glass-border)',
                    borderRadius: 'var(--r-full)',
                    padding: '6px 14px 6px 8px',
                    color: 'var(--text-primary)',
                    cursor: 'pointer',
                    transition: 'all 0.2s',
                  }}
                >
                  <div style={{
                    width: 28, height: 28,
                    background: 'linear-gradient(135deg, var(--cyan), var(--purple))',
                    borderRadius: '50%',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: '0.75rem', fontWeight: 700,
                  }}>
                    {user.name?.charAt(0).toUpperCase()}
                  </div>
                  <span style={{ fontSize: '0.85rem', fontWeight: 500 }}>{user.name?.split(' ')[0]}</span>
                  <span className={`badge badge-${user.plan === 'pro' ? 'cyan' : user.plan === 'enterprise' ? 'purple' : 'amber'}`}>
                    {user.plan}
                  </span>
                </button>

                {userMenuOpen && (
                  <div style={{
                    position: 'absolute', top: 'calc(100% + 8px)', right: 0,
                    background: 'var(--bg-raised)',
                    border: '1px solid var(--glass-border)',
                    borderRadius: 'var(--r-md)',
                    minWidth: 200,
                    padding: '8px',
                    boxShadow: 'var(--shadow-lg)',
                    zIndex: 100,
                  }}>
                    <div style={{ padding: '8px 12px 12px', borderBottom: '1px solid var(--glass-border)' }}>
                      <div style={{ fontSize: '0.85rem', fontWeight: 600 }}>{user.name}</div>
                      <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{user.email}</div>
                    </div>
                    <button
                      onClick={handleLogout}
                      style={{
                        display: 'flex', alignItems: 'center', gap: '8px',
                        width: '100%', padding: '10px 12px', marginTop: '4px',
                        background: 'none', border: 'none', borderRadius: 'var(--r-sm)',
                        color: 'var(--red)', cursor: 'pointer', fontSize: '0.85rem',
                        transition: 'background 0.2s',
                      }}
                      onMouseEnter={(e) => e.currentTarget.style.background = 'var(--red-dim)'}
                      onMouseLeave={(e) => e.currentTarget.style.background = 'none'}
                    >
                      <LogOut size={15} />
                      Sign out
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <>
                <Link to="/auth" className="btn btn-ghost" style={{ padding: '8px 18px', fontSize: '0.85rem' }}>
                  Sign in
                </Link>
                <Link to="/auth?mode=register" className="btn btn-primary" style={{ padding: '8px 18px', fontSize: '0.85rem' }}>
                  <Zap size={14} />
                  Get Started
                </Link>
              </>
            )}

            {/* Mobile hamburger */}
            <button
              className="mobile-menu-btn"
              onClick={() => setMobileOpen(!mobileOpen)}
              style={{
                display: 'none', background: 'none', border: 'none',
                color: 'var(--text-primary)', padding: '4px',
              }}
            >
              {mobileOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>
      </nav>

      {/* Mobile overlay */}
      {mobileOpen && (
        <div style={{
          position: 'fixed', top: 'var(--nav-height)', left: 0, right: 0, bottom: 0,
          background: 'rgba(5, 5, 8, 0.96)', backdropFilter: 'blur(20px)',
          zIndex: 999, padding: '24px',
          display: 'flex', flexDirection: 'column', gap: '12px',
        }}>
          {user ? (
            <>
              <MobileNavLink to="/shop">Shop Demo</MobileNavLink>
              <MobileNavLink to="/dashboard">Dashboard</MobileNavLink>
              <button onClick={handleLogout} style={{
                background: 'var(--red-dim)', border: '1px solid rgba(239,68,68,0.2)',
                borderRadius: 'var(--r-md)', padding: '14px', color: 'var(--red)',
                fontSize: '1rem', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px',
              }}>
                <LogOut size={18} /> Sign out
              </button>
            </>
          ) : (
            <>
              <MobileNavLink to="/auth">Sign in</MobileNavLink>
              <MobileNavLink to="/auth?mode=register">Get Started Free</MobileNavLink>
            </>
          )}
        </div>
      )}

      {/* Click-away for user menu */}
      {userMenuOpen && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 99 }} onClick={() => setUserMenuOpen(false)} />
      )}

      <style>{`
        @media (max-width: 768px) {
          .mobile-menu-btn { display: flex !important; }
          nav .desktop-nav { display: none !important; }
        }
      `}</style>
    </>
  );
}

function NavLink({ to, children, active, icon }) {
  return (
    <Link
      to={to}
      style={{
        display: 'flex', alignItems: 'center', gap: '6px',
        padding: '7px 14px',
        borderRadius: 'var(--r-sm)',
        fontSize: '0.875rem',
        fontWeight: 500,
        color: active ? 'var(--cyan)' : 'var(--text-secondary)',
        background: active ? 'var(--cyan-dim)' : 'transparent',
        transition: 'all 0.2s',
        textDecoration: 'none',
      }}
      onMouseEnter={(e) => { if (!active) e.currentTarget.style.color = 'var(--text-primary)'; }}
      onMouseLeave={(e) => { if (!active) e.currentTarget.style.color = 'var(--text-secondary)'; }}
    >
      {icon}{children}
    </Link>
  );
}

function MobileNavLink({ to, children }) {
  return (
    <Link to={to} style={{
      display: 'block', padding: '14px 18px',
      background: 'var(--glass-bg)', border: '1px solid var(--glass-border)',
      borderRadius: 'var(--r-md)', color: 'var(--text-primary)',
      fontSize: '1rem', fontWeight: 500,
    }}>
      {children}
    </Link>
  );
}
