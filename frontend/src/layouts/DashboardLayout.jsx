import { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, Store, BarChart3, Zap, Brain, CreditCard,
  Users, Key, Webhook, Settings, Bell, ChevronLeft, ChevronRight,
  LogOut, Plus, Menu, X
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { notificationsAPI } from '../services/saasApi';
import { useState as useStateNotif, useEffect } from 'react';

const NAV_ITEMS = [
  { to: '/app', icon: LayoutDashboard, label: 'Dashboard', end: true },
  { to: '/app/stores', icon: Store, label: 'Stores' },
  { to: '/app/analytics', icon: BarChart3, label: 'Analytics' },
  { to: '/app/interventions', icon: Zap, label: 'Interventions' },
  { to: '/app/fatigue', icon: Brain, label: 'Fatigue Insights' },
  { divider: true },
  { to: '/app/billing', icon: CreditCard, label: 'Billing' },
  { to: '/app/team', icon: Users, label: 'Team' },
  { to: '/app/api-keys', icon: Key, label: 'API Keys' },
  { to: '/app/webhooks', icon: Webhook, label: 'Webhooks' },
  { to: '/app/settings', icon: Settings, label: 'Settings' },
];

export default function DashboardLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [notifCount, setNotifCount] = useState(0);

  useEffect(() => {
    notificationsAPI.getAll(5).then(({ data }) => {
      setNotifCount(data.unreadCount || 0);
    }).catch(() => {});
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const sidebarWidth = collapsed ? 68 : 240;

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: 'var(--bg-void)' }}>
      {/* Mobile overlay */}
      {mobileOpen && (
        <div
          onClick={() => setMobileOpen(false)}
          style={{
            position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)',
            zIndex: 998, display: 'none',
          }}
          className="mobile-overlay"
        />
      )}

      {/* Sidebar */}
      <aside
        className={`dashboard-sidebar ${mobileOpen ? 'mobile-open' : ''}`}
        style={{
          width: sidebarWidth,
          minWidth: sidebarWidth,
          transition: 'width 0.25s ease, min-width 0.25s ease',
          background: 'var(--bg-deep)',
          borderRight: '1px solid var(--glass-border)',
          display: 'flex',
          flexDirection: 'column',
          position: 'sticky',
          top: 0,
          height: '100vh',
          overflow: 'hidden',
          zIndex: 999,
        }}
      >
        {/* Logo */}
        <div style={{
          padding: collapsed ? '20px 12px' : '20px 20px',
          borderBottom: '1px solid var(--glass-border)',
          display: 'flex', alignItems: 'center', gap: 10,
          justifyContent: collapsed ? 'center' : 'flex-start',
        }}>
          <div style={{
            width: 32, height: 32, borderRadius: 8,
            background: 'linear-gradient(135deg, var(--cyan), var(--purple))',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: '16px', fontWeight: 800, flexShrink: 0,
          }}>
            🧠
          </div>
          {!collapsed && (
            <span style={{
              fontFamily: 'var(--font-display)', fontWeight: 700,
              fontSize: '1.1rem', whiteSpace: 'nowrap',
            }}>
              NeuroCart
            </span>
          )}
        </div>

        {/* Add Store Button */}
        <div style={{ padding: collapsed ? '12px 8px' : '12px 16px' }}>
          <button
            onClick={() => { navigate('/app/stores/add'); setMobileOpen(false); }}
            className="btn btn-primary"
            style={{
              width: '100%', padding: collapsed ? '10px' : '10px 16px',
              fontSize: '0.82rem', justifyContent: 'center',
            }}
          >
            <Plus size={16} />
            {!collapsed && 'Add Website'}
          </button>
        </div>

        {/* Nav Items */}
        <nav style={{ flex: 1, overflowY: 'auto', padding: '4px 8px' }}>
          {NAV_ITEMS.map((item, i) => {
            if (item.divider) {
              return <div key={i} style={{ height: 1, background: 'var(--glass-border)', margin: '8px 8px' }} />;
            }
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
                style={({ isActive }) => ({
                  display: 'flex', alignItems: 'center', gap: 10,
                  padding: collapsed ? '10px 0' : '10px 12px',
                  justifyContent: collapsed ? 'center' : 'flex-start',
                  borderRadius: 8, marginBottom: 2,
                  fontSize: '0.85rem', fontWeight: 500,
                  color: isActive ? 'var(--cyan)' : 'var(--text-secondary)',
                  background: isActive ? 'var(--cyan-dim)' : 'transparent',
                  textDecoration: 'none',
                  transition: 'all 0.15s ease',
                })}
              >
                <Icon size={18} style={{ flexShrink: 0 }} />
                {!collapsed && <span style={{ whiteSpace: 'nowrap' }}>{item.label}</span>}
              </NavLink>
            );
          })}
        </nav>

        {/* Collapse toggle */}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="sidebar-collapse-btn"
          style={{
            padding: '12px', border: 'none',
            borderTop: '1px solid var(--glass-border)',
            background: 'transparent', color: 'var(--text-muted)',
            cursor: 'pointer', display: 'flex', alignItems: 'center',
            justifyContent: 'center', gap: 8, fontSize: '0.78rem',
          }}
        >
          {collapsed ? <ChevronRight size={16} /> : <><ChevronLeft size={16} /> Collapse</>}
        </button>
      </aside>

      {/* Main content area */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0 }}>
        {/* Top bar */}
        <header style={{
          height: 56, padding: '0 24px',
          borderBottom: '1px solid var(--glass-border)',
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          background: 'var(--bg-deep)',
          position: 'sticky', top: 0, zIndex: 100,
        }}>
          <button
            className="mobile-menu-btn"
            onClick={() => setMobileOpen(!mobileOpen)}
            style={{
              display: 'none', background: 'none', border: 'none',
              color: 'var(--text-secondary)', cursor: 'pointer', padding: 4,
            }}
          >
            {mobileOpen ? <X size={20} /> : <Menu size={20} />}
          </button>

          <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
            {user?.company || user?.name}'s Workspace
            <span className="badge badge-cyan" style={{ marginLeft: 8, fontSize: '0.65rem' }}>
              {user?.plan?.toUpperCase() || 'FREE'}
            </span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            {/* Notifications */}
            <button
              onClick={() => navigate('/app/settings')}
              style={{
                position: 'relative', background: 'var(--glass-bg)',
                border: '1px solid var(--glass-border)', borderRadius: 8,
                padding: '6px 8px', cursor: 'pointer', color: 'var(--text-secondary)',
              }}
            >
              <Bell size={16} />
              {notifCount > 0 && (
                <span style={{
                  position: 'absolute', top: -4, right: -4,
                  width: 16, height: 16, borderRadius: '50%',
                  background: 'var(--pink)', color: '#fff',
                  fontSize: '0.6rem', fontWeight: 700,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                }}>
                  {notifCount}
                </span>
              )}
            </button>

            {/* User menu */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}>
              <div style={{
                width: 30, height: 30, borderRadius: '50%',
                background: 'linear-gradient(135deg, var(--cyan), var(--purple))',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: '0.75rem', fontWeight: 700, color: '#fff',
              }}>
                {user?.name?.[0]?.toUpperCase() || 'U'}
              </div>
              <button
                onClick={handleLogout}
                style={{
                  background: 'none', border: 'none', color: 'var(--text-muted)',
                  cursor: 'pointer', padding: 4,
                }}
                title="Logout"
              >
                <LogOut size={16} />
              </button>
            </div>
          </div>
        </header>

        {/* Page content */}
        <main style={{ flex: 1, padding: '24px', overflowY: 'auto' }}>
          <div style={{ maxWidth: 1200, margin: '0 auto' }}>
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
