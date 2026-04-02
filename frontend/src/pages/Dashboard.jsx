import { useState, useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area, PieChart, Pie, Cell } from 'recharts';
import { Activity, Brain, Users, ShoppingCart, TrendingUp, Filter, AlertTriangle, Zap } from 'lucide-react';
import toast from 'react-hot-toast';

import { useAuth } from '../context/AuthContext';
import { dashboardAPI } from '../services/api';
import Navbar from '../components/Navbar';

export default function Dashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [timeRange, setTimeRange] = useState('7d');

  useEffect(() => {
    fetchStats();
  }, [timeRange]);

  const fetchStats = async () => {
    setLoading(true);
    try {
      const { data } = await dashboardAPI.getOverview(timeRange);
      setStats(data.data);
    } catch (err) {
      toast.error('Failed to load dashboard data');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
        <Navbar />
        <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div className="spinner" style={{ width: 40, height: 40 }} />
        </div>
      </div>
    );
  }

  if (!stats) return null;

  const { overview, dailyTrend, fatigueDistribution } = stats;

  const pieData = [
    { name: 'Low', value: (fatigueDistribution?.low || 0), color: 'var(--green)' },
    { name: 'Moderate', value: (fatigueDistribution?.moderate || 0), color: 'var(--cyan)' },
    { name: 'High', value: (fatigueDistribution?.high || 0), color: 'var(--amber)' },
    { name: 'Critical', value: (fatigueDistribution?.critical || 0), color: 'var(--pink)' },
  ];

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Navbar />

      <main style={{ padding: 'calc(var(--nav-height) + 32px) 24px 60px', maxWidth: 1200, margin: '0 auto', width: '100%' }}>
        
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', marginBottom: 32 }}>
          <div>
            <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '2rem', fontWeight: 700, margin: '0 0 8px' }}>
              Your Intelligence Hub
            </h1>
            <p style={{ color: 'var(--text-secondary)', margin: 0, fontSize: '0.95rem' }}>
              Welcome back, {user?.name}. Here's how your store's cognition is performing.
            </p>
          </div>

          {/* Time Filter */}
          <div style={{ 
            display: 'flex', background: 'var(--glass-bg)', border: '1px solid var(--glass-border)', 
            borderRadius: 'var(--r-md)', padding: 4 
          }}>
            {[
              { id: '24h', label: '24h' },
              { id: '7d', label: '7 Days' },
              { id: '30d', label: '30 Days' },
            ].map(range => (
              <button 
                key={range.id}
                onClick={() => setTimeRange(range.id)}
                style={{
                  padding: '6px 14px', borderRadius: '4px', border: 'none',
                  background: timeRange === range.id ? 'var(--cyan-dim)' : 'transparent',
                  color: timeRange === range.id ? 'var(--cyan)' : 'var(--text-muted)',
                  fontSize: '0.8rem', fontWeight: 600, cursor: 'pointer', transition: 'all 0.2s'
                }}
              >
                {range.label}
              </button>
            ))}
          </div>
        </div>

        {/* Stats Row */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 16, marginBottom: 24 }}>
          <StatCard 
            title="Total Sessions" 
            value={(overview.totalSessions || 0).toLocaleString()} 
            icon={<Users size={18} />} 
            color="var(--cyan)" 
            trend="+12%"
          />
          <StatCard 
            title="Avg Fatigue Score" 
            value={Math.round(overview.avgFatigueScore || 0)} 
            suffix="/100"
            icon={<Brain size={18} />} 
            color="var(--purple)" 
            trend="-3%"
          />
          <StatCard 
            title="Interventions Triggered" 
            value={(overview.uiAdaptations || 0).toLocaleString()} 
            icon={<Zap size={18} />} 
            color="var(--amber)" 
            trend="+24%"
          />
          <StatCard 
            title="Conversion Lift" 
            value="18.4%" 
            icon={<TrendingUp size={18} />} 
            color="var(--green)" 
            trend="+2.1%"
          />
        </div>

        {/* Main Charts */}
        <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 24, marginBottom: 24 }}>
          
          {/* Timeline Chart */}
          <div className="card">
            <h3 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: 20, display: 'flex', alignItems: 'center', gap: 8 }}>
              <Activity size={18} color="var(--cyan)" />
              Average Fatigue Over Time
            </h3>
            <div style={{ height: 300 }}>
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={dailyTrend} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorScore" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="var(--cyan)" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="var(--cyan)" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--glass-border)" vertical={false} />
                  <XAxis dataKey="date" stroke="var(--text-muted)" fontSize={12} tickLine={false} axisLine={false} />
                  <YAxis stroke="var(--text-muted)" fontSize={12} tickLine={false} axisLine={false} />
                  <Tooltip 
                    contentStyle={{ background: 'var(--bg-raised)', border: '1px solid var(--glass-border)', borderRadius: '8px' }}
                    itemStyle={{ color: 'var(--cyan)' }}
                  />
                  <Area type="monotone" dataKey="avgFatigue" stroke="var(--cyan)" strokeWidth={3} fillOpacity={1} fill="url(#colorScore)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Distribution Pie */}
          <div className="card">
            <h3 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: 20, display: 'flex', alignItems: 'center', gap: 8 }}>
              <AlertTriangle size={18} color="var(--amber)" />
              Fatigue Distribution
            </h3>
            <div style={{ height: 220 }}>
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                    stroke="none"
                  >
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ background: 'var(--bg-raised)', border: '1px solid var(--glass-border)', borderRadius: '8px' }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
            
            {/* Legend */}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, justifyContent: 'center', marginTop: 16 }}>
              {pieData.map(entry => (
                <div key={entry.name} style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                  <div style={{ width: 10, height: 10, borderRadius: '50%', background: entry.color }} />
                  {entry.name} ({entry.value})
                </div>
              ))}
            </div>
          </div>

        </div>

      </main>
    </div>
  );
}

function StatCard({ title, value, suffix, icon, color, trend }) {
  const isPos = trend.startsWith('+');
  return (
    <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <h4 style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-secondary)', margin: 0 }}>{title}</h4>
        <div style={{ 
          width: 32, height: 32, borderRadius: 'var(--r-sm)', background: `${color}15`, 
          display: 'flex', alignItems: 'center', justifyContent: 'center', color 
        }}>
          {icon}
        </div>
      </div>
      
      <div>
        <span style={{ fontFamily: 'var(--font-display)', fontSize: '2rem', fontWeight: 700, color: 'var(--text-primary)' }}>
          {value}
        </span>
        {suffix && <span style={{ fontSize: '1rem', color: 'var(--text-muted)' }}>{suffix}</span>}
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.75rem' }}>
        <span style={{ 
          color: isPos ? 'var(--green)' : 'var(--pink)', 
          background: isPos ? 'var(--green-dim)' : 'var(--pink-dim)',
          padding: '2px 6px', borderRadius: '4px', fontWeight: 600 
        }}>
          {trend}
        </span>
        <span style={{ color: 'var(--text-muted)' }}>vs previous period</span>
      </div>
    </div>
  );
}
