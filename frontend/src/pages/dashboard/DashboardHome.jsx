import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Store, Activity, Zap, TrendingUp, Plus, ArrowUpRight,
  CheckCircle, AlertTriangle, Clock, BarChart3
} from 'lucide-react';
import { useStores } from '../../hooks/useStores';
import { dashboardAPI } from '../../services/api';
import { useAuth } from '../../context/AuthContext';

export default function DashboardHome() {
  const { user } = useAuth();
  const { stores, loading: storesLoading } = useStores();
  const [stats, setStats] = useState(null);

  useEffect(() => {
    dashboardAPI.getOverview('7d').then(({ data }) => setStats(data.data)).catch(() => {});
  }, []);

  const connectedStores = stores.filter(s => s.connectionStatus === 'connected');
  const pendingStores = stores.filter(s => s.verificationStatus === 'pending');

  return (
    <div className="animate-fade-up">
      {/* Welcome */}
      <div style={{ marginBottom: 32 }}>
        <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '1.8rem', fontWeight: 700, margin: '0 0 8px' }}>
          Welcome back, {user?.name?.split(' ')[0]} 👋
        </h1>
        <p style={{ color: 'var(--text-secondary)', margin: 0, fontSize: '0.92rem' }}>
          Here's your NeuroCart overview for the last 7 days.
        </p>
      </div>

      {/* Quick Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 16, marginBottom: 28 }}>
        <StatCard icon={<Store size={18} />} color="var(--cyan)" label="Connected Stores" value={connectedStores.length} sub={`${stores.length} total`} />
        <StatCard icon={<Activity size={18} />} color="var(--green)" label="Active Sessions" value={stats?.overview?.totalSessions || 0} sub="Last 7 days" />
        <StatCard icon={<Zap size={18} />} color="var(--amber)" label="Interventions Fired" value={stats?.overview?.uiAdaptations || 0} sub={`${stats?.overview?.conversionRate || 0}% conversion`} />
        <StatCard icon={<TrendingUp size={18} />} color="var(--purple)" label="Avg Fatigue Score" value={stats?.overview?.avgFatigueScore || 0} sub="/100 avg" />
      </div>

      {/* No stores CTA */}
      {stores.length === 0 && !storesLoading && (
        <div className="card" style={{ textAlign: 'center', padding: '48px 24px', marginBottom: 28 }}>
          <div style={{
            width: 64, height: 64, borderRadius: 16, margin: '0 auto 20px',
            background: 'linear-gradient(135deg, var(--cyan-dim), var(--purple-dim))',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <Store size={28} color="var(--cyan)" />
          </div>
          <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.3rem', marginBottom: 8 }}>
            Connect Your First Website
          </h3>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', maxWidth: 400, margin: '0 auto 24px' }}>
            Add your ecommerce website to start tracking decision fatigue and boosting conversions.
          </p>
          <Link to="/app/stores/add" className="btn btn-primary" style={{ padding: '12px 28px' }}>
            <Plus size={16} /> Add Ecommerce Website
          </Link>
        </div>
      )}

      {/* Store cards */}
      {stores.length > 0 && (
        <div style={{ marginBottom: 28 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.1rem', fontWeight: 600, margin: 0 }}>
              Your Websites
            </h2>
            <Link to="/app/stores/add" className="btn btn-ghost" style={{ padding: '6px 14px', fontSize: '0.8rem' }}>
              <Plus size={14} /> Add Website
            </Link>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: 16 }}>
            {stores.map(store => (
              <Link to={`/app/stores/${store._id}`} key={store._id} style={{ textDecoration: 'none' }}>
                <div className="card" style={{ cursor: 'pointer' }}>
                  <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 12 }}>
                    <div>
                      <h3 style={{ fontSize: '1rem', fontWeight: 600, margin: '0 0 4px' }}>{store.name}</h3>
                      <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', margin: 0 }}>{store.domain}</p>
                    </div>
                    <StatusBadge status={store.connectionStatus} />
                  </div>
                  <div style={{ display: 'flex', gap: 16, fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                    <span>SDK: <StatusDot status={store.sdkStatus} /></span>
                    <span>{store.sessionCount || 0} sessions</span>
                    <span>{store.platformType}</span>
                  </div>
                  {store.lastEventAt && (
                    <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: 8, display: 'flex', alignItems: 'center', gap: 4 }}>
                      <Clock size={11} /> Last event: {new Date(store.lastEventAt).toLocaleString()}
                    </div>
                  )}
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* Quick Actions */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: 16 }}>
        <Link to="/app/analytics" style={{ textDecoration: 'none' }}>
          <div className="card" style={{ display: 'flex', alignItems: 'center', gap: 14, cursor: 'pointer' }}>
            <div style={{ width: 40, height: 40, borderRadius: 10, background: 'var(--green-dim)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <BarChart3 size={18} color="var(--green)" />
            </div>
            <div style={{ flex: 1 }}>
              <h4 style={{ fontSize: '0.88rem', fontWeight: 600, margin: '0 0 2px' }}>View Analytics</h4>
              <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', margin: 0 }}>Session data & conversion insights</p>
            </div>
            <ArrowUpRight size={16} color="var(--text-muted)" />
          </div>
        </Link>
        <Link to="/app/interventions" style={{ textDecoration: 'none' }}>
          <div className="card" style={{ display: 'flex', alignItems: 'center', gap: 14, cursor: 'pointer' }}>
            <div style={{ width: 40, height: 40, borderRadius: 10, background: 'var(--amber-dim)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Zap size={18} color="var(--amber)" />
            </div>
            <div style={{ flex: 1 }}>
              <h4 style={{ fontSize: '0.88rem', fontWeight: 600, margin: '0 0 2px' }}>Configure Interventions</h4>
              <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', margin: 0 }}>Set up smart UI triggers</p>
            </div>
            <ArrowUpRight size={16} color="var(--text-muted)" />
          </div>
        </Link>
      </div>
    </div>
  );
}

function StatCard({ icon, color, label, value, sub }) {
  return (
    <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', fontWeight: 500 }}>{label}</span>
        <div style={{ width: 30, height: 30, borderRadius: 8, background: `${color}15`, display: 'flex', alignItems: 'center', justifyContent: 'center', color }}>{icon}</div>
      </div>
      <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.8rem', fontWeight: 700 }}>{typeof value === 'number' ? value.toLocaleString() : value}</div>
      <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>{sub}</span>
    </div>
  );
}

function StatusBadge({ status }) {
  const styles = {
    connected: { bg: 'var(--green-dim)', color: 'var(--green)', label: 'Connected' },
    connecting: { bg: 'var(--amber-dim)', color: 'var(--amber)', label: 'Connecting' },
    disconnected: { bg: 'var(--red-dim)', color: 'var(--red)', label: 'Disconnected' },
  };
  const s = styles[status] || styles.disconnected;
  return (
    <span className="badge" style={{ background: s.bg, color: s.color, border: 'none', fontSize: '0.68rem' }}>
      <span style={{ width: 6, height: 6, borderRadius: '50%', background: s.color, display: 'inline-block' }} />
      {s.label}
    </span>
  );
}

function StatusDot({ status }) {
  const colors = { active: 'var(--green)', inactive: 'var(--text-muted)', error: 'var(--red)' };
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
      <span style={{ width: 6, height: 6, borderRadius: '50%', background: colors[status] || colors.inactive }} />
      {status}
    </span>
  );
}
