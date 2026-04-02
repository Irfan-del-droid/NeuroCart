import { useState, useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area, PieChart, Pie, Cell, LineChart, Line } from 'recharts';
import { BarChart3, Activity, Brain, TrendingUp, Users, Filter } from 'lucide-react';
import { dashboardAPI } from '../../services/api';
import { useAuth } from '../../context/AuthContext';

export default function AnalyticsPage() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [range, setRange] = useState('7d');

  useEffect(() => {
    setLoading(true);
    dashboardAPI.getOverview(range).then(({ data }) => { setStats(data.data); setLoading(false); }).catch(() => setLoading(false));
  }, [range]);

  if (loading) return <div style={{ display: 'flex', justifyContent: 'center', padding: 60 }}><div className="spinner" /></div>;
  if (!stats) return null;

  const { overview, dailyTrend, fatigueDistribution } = stats;

  const pieData = [
    { name: 'None', value: fatigueDistribution?.none || 0, color: '#4a4a6a' },
    { name: 'Low', value: fatigueDistribution?.low || 0, color: '#00e5a0' },
    { name: 'Moderate', value: fatigueDistribution?.moderate || 0, color: '#00d4ff' },
    { name: 'High', value: fatigueDistribution?.high || 0, color: '#f59e0b' },
    { name: 'Critical', value: fatigueDistribution?.critical || 0, color: '#f0006e' },
  ].filter(d => d.value > 0);

  return (
    <div className="animate-fade-up">
      <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', marginBottom: 28 }}>
        <div>
          <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '1.6rem', fontWeight: 700, margin: '0 0 6px' }}>Analytics</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem', margin: 0 }}>Session data & conversion insights</p>
        </div>
        <div style={{ display: 'flex', background: 'var(--glass-bg)', border: '1px solid var(--glass-border)', borderRadius: 8, padding: 3 }}>
          {['24h', '7d', '30d'].map(r => (
            <button key={r} onClick={() => setRange(r)} style={{
              padding: '6px 14px', borderRadius: 6, border: 'none', cursor: 'pointer',
              background: range === r ? 'var(--cyan-dim)' : 'transparent',
              color: range === r ? 'var(--cyan)' : 'var(--text-muted)',
              fontSize: '0.78rem', fontWeight: 600,
            }}>{r === '24h' ? '24h' : r === '7d' ? '7 Days' : '30 Days'}</button>
          ))}
        </div>
      </div>

      {/* Stats Row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 14, marginBottom: 24 }}>
        <MetricCard label="Total Sessions" value={overview.totalSessions} icon={<Users size={16} />} color="var(--cyan)" />
        <MetricCard label="Conversions" value={overview.conversions} icon={<TrendingUp size={16} />} color="var(--green)" />
        <MetricCard label="Conversion Rate" value={`${overview.conversionRate}%`} icon={<Activity size={16} />} color="var(--purple)" />
        <MetricCard label="Avg Fatigue" value={overview.avgFatigueScore} icon={<Brain size={16} />} color="var(--amber)" />
        <MetricCard label="Interventions" value={overview.uiAdaptations} icon={<Filter size={16} />} color="var(--pink)" />
      </div>

      {/* Charts */}
      <div style={{ display: 'grid', gridTemplateColumns: '3fr 2fr', gap: 20, marginBottom: 24 }}>
        <div className="card">
          <h3 style={{ fontSize: '0.95rem', fontWeight: 600, marginBottom: 20, display: 'flex', alignItems: 'center', gap: 8 }}>
            <Activity size={16} color="var(--cyan)" /> Sessions & Fatigue Over Time
          </h3>
          <div style={{ height: 280 }}>
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={dailyTrend} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorSess" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="var(--cyan)" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="var(--cyan)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--glass-border)" vertical={false} />
                <XAxis dataKey="date" stroke="var(--text-muted)" fontSize={11} tickLine={false} axisLine={false} tickFormatter={v => v.slice(5)} />
                <YAxis stroke="var(--text-muted)" fontSize={11} tickLine={false} axisLine={false} />
                <Tooltip contentStyle={{ background: 'var(--bg-raised)', border: '1px solid var(--glass-border)', borderRadius: 8, fontSize: 12 }} />
                <Area type="monotone" dataKey="sessions" stroke="var(--cyan)" strokeWidth={2} fillOpacity={1} fill="url(#colorSess)" name="Sessions" />
                <Line type="monotone" dataKey="avgFatigue" stroke="var(--amber)" strokeWidth={2} dot={false} name="Avg Fatigue" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card">
          <h3 style={{ fontSize: '0.95rem', fontWeight: 600, marginBottom: 20, display: 'flex', alignItems: 'center', gap: 8 }}>
            <Brain size={16} color="var(--purple)" /> Fatigue Distribution
          </h3>
          <div style={{ height: 200 }}>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={pieData} innerRadius={55} outerRadius={75} paddingAngle={4} dataKey="value" stroke="none">
                  {pieData.map((e, i) => <Cell key={i} fill={e.color} />)}
                </Pie>
                <Tooltip contentStyle={{ background: 'var(--bg-raised)', border: '1px solid var(--glass-border)', borderRadius: 8, fontSize: 12 }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, justifyContent: 'center', marginTop: 8 }}>
            {pieData.map(e => (
              <div key={e.name} style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: '0.72rem', color: 'var(--text-secondary)' }}>
                <span style={{ width: 8, height: 8, borderRadius: '50%', background: e.color }} /> {e.name} ({e.value})
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Conversion Funnel */}
      <div className="card">
        <h3 style={{ fontSize: '0.95rem', fontWeight: 600, marginBottom: 20, display: 'flex', alignItems: 'center', gap: 8 }}>
          <TrendingUp size={16} color="var(--green)" /> Conversion Funnel
        </h3>
        <div style={{ height: 220 }}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={[
              { stage: 'Sessions', value: overview.totalSessions, fill: 'var(--cyan)' },
              { stage: 'Fatigue Detected', value: (fatigueDistribution?.moderate || 0) + (fatigueDistribution?.high || 0) + (fatigueDistribution?.critical || 0), fill: 'var(--amber)' },
              { stage: 'Interventions', value: overview.uiAdaptations, fill: 'var(--purple)' },
              { stage: 'Conversions', value: overview.conversions, fill: 'var(--green)' },
            ]} margin={{ top: 5, right: 5, left: -20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--glass-border)" vertical={false} />
              <XAxis dataKey="stage" stroke="var(--text-muted)" fontSize={12} tickLine={false} />
              <YAxis stroke="var(--text-muted)" fontSize={11} tickLine={false} axisLine={false} />
              <Tooltip contentStyle={{ background: 'var(--bg-raised)', border: '1px solid var(--glass-border)', borderRadius: 8, fontSize: 12 }} />
              <Bar dataKey="value" radius={[6, 6, 0, 0]}>
                {[0,1,2,3].map(i => <Cell key={i} fill={['#00d4ff','#f59e0b','#7c3aed','#00e5a0'][i]} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}

function MetricCard({ label, value, icon, color }) {
  return (
    <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{label}</span>
        <div style={{ width: 28, height: 28, borderRadius: 7, background: `${color}15`, display: 'flex', alignItems: 'center', justifyContent: 'center', color }}>{icon}</div>
      </div>
      <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.5rem', fontWeight: 700 }}>{typeof value === 'number' ? value.toLocaleString() : value}</div>
    </div>
  );
}
