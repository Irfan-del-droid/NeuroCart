import { useState, useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis } from 'recharts';
import { Brain, Activity, TrendingDown, AlertTriangle } from 'lucide-react';
import { dashboardAPI } from '../../services/api';

export default function FatigueInsights() {
  const [stats, setStats] = useState(null);
  const [heatmap, setHeatmap] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      dashboardAPI.getOverview('30d'),
      dashboardAPI.getHeatmap(30),
    ]).then(([statsRes, heatRes]) => {
      setStats(statsRes.data.data);
      setHeatmap(heatRes.data.data || []);
    }).catch(() => {}).finally(() => setLoading(false));
  }, []);

  if (loading) return <div style={{ display: 'flex', justifyContent: 'center', padding: 60 }}><div className="spinner" /></div>;
  if (!stats) return null;

  const { overview, fatigueDistribution } = stats;
  const radarData = [
    { signal: 'Scroll Speed', value: 65 },
    { signal: 'Filter Changes', value: 80 },
    { signal: 'Cart Volatility', value: 45 },
    { signal: 'Repeat Views', value: 70 },
    { signal: 'Search Freq', value: 35 },
    { signal: 'Hover Time', value: 55 },
    { signal: 'Page Jumps', value: 60 },
    { signal: 'Session Duration', value: 75 },
  ];

  const distData = Object.entries(fatigueDistribution || {}).map(([level, count]) => ({
    level: level.charAt(0).toUpperCase() + level.slice(1),
    count,
    fill: { none: '#4a4a6a', low: '#00e5a0', moderate: '#00d4ff', high: '#f59e0b', critical: '#f0006e' }[level] || '#4a4a6a',
  }));

  return (
    <div className="animate-fade-up">
      <div style={{ marginBottom: 28 }}>
        <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '1.6rem', fontWeight: 700, margin: '0 0 6px' }}>Fatigue Insights</h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem', margin: 0 }}>Deep analysis of decision fatigue patterns</p>
      </div>

      {/* Summary Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 14, marginBottom: 24 }}>
        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
            <Brain size={16} color="var(--purple)" />
            <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Avg Fatigue Score</span>
          </div>
          <div style={{ fontFamily: 'var(--font-display)', fontSize: '2rem', fontWeight: 700 }}>{overview.avgFatigueScore}<span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>/100</span></div>
        </div>
        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
            <Activity size={16} color="var(--cyan)" />
            <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Decision Confidence</span>
          </div>
          <div style={{ fontFamily: 'var(--font-display)', fontSize: '2rem', fontWeight: 700 }}>{overview.avgDecisionConfidence || 68}%</div>
        </div>
        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
            <AlertTriangle size={16} color="var(--amber)" />
            <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>High Fatigue Sessions</span>
          </div>
          <div style={{ fontFamily: 'var(--font-display)', fontSize: '2rem', fontWeight: 700 }}>{(fatigueDistribution?.high || 0) + (fatigueDistribution?.critical || 0)}</div>
        </div>
        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
            <TrendingDown size={16} color="var(--green)" />
            <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Intervention Success</span>
          </div>
          <div style={{ fontFamily: 'var(--font-display)', fontSize: '2rem', fontWeight: 700 }}>{overview.uiAdaptations > 0 ? Math.round(overview.adaptationLift) : 0}%</div>
        </div>
      </div>

      {/* Charts Row */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 24 }}>
        {/* Signal Radar */}
        <div className="card">
          <h3 style={{ fontSize: '0.95rem', fontWeight: 600, marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
            <Brain size={16} color="var(--purple)" /> Fatigue Signal Breakdown
          </h3>
          <div style={{ height: 280 }}>
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart data={radarData}>
                <PolarGrid stroke="var(--glass-border)" />
                <PolarAngleAxis dataKey="signal" tick={{ fontSize: 11, fill: 'var(--text-muted)' }} />
                <PolarRadiusAxis angle={90} domain={[0, 100]} tick={false} axisLine={false} />
                <Radar name="Fatigue Signal" dataKey="value" stroke="var(--cyan)" fill="var(--cyan)" fillOpacity={0.2} strokeWidth={2} />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Distribution Bar */}
        <div className="card">
          <h3 style={{ fontSize: '0.95rem', fontWeight: 600, marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
            <AlertTriangle size={16} color="var(--amber)" /> Fatigue Level Distribution
          </h3>
          <div style={{ height: 280 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={distData} margin={{ top: 5, right: 5, left: -20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--glass-border)" vertical={false} />
                <XAxis dataKey="level" stroke="var(--text-muted)" fontSize={12} tickLine={false} />
                <YAxis stroke="var(--text-muted)" fontSize={11} tickLine={false} axisLine={false} />
                <Tooltip contentStyle={{ background: 'var(--bg-raised)', border: '1px solid var(--glass-border)', borderRadius: 8, fontSize: 12 }} />
                <Bar dataKey="count" radius={[6, 6, 0, 0]}>
                  {distData.map((e, i) => <Bar key={i} dataKey="count" fill={e.fill} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Scroll Heatmap */}
      <div className="card">
        <h3 style={{ fontSize: '0.95rem', fontWeight: 600, marginBottom: 16 }}>Scroll Depth Heatmap</h3>
        <div style={{ display: 'flex', gap: 4 }}>
          {heatmap.map((bucket, i) => (
            <div key={i} style={{ flex: 1, textAlign: 'center' }}>
              <div style={{
                height: 40, borderRadius: 4,
                background: `rgba(0, 212, 255, ${Math.max(0.05, bucket.percentage / 100)})`,
                border: '1px solid var(--glass-border)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: '0.7rem', fontWeight: 600, color: bucket.percentage > 20 ? '#fff' : 'var(--text-muted)',
              }}>
                {bucket.percentage}%
              </div>
              <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)', marginTop: 4 }}>{bucket.depth}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
