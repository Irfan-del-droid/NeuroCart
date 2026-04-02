import { useState, useEffect } from 'react';
import { Zap, Plus, ToggleLeft, ToggleRight, Trash2, Edit, BarChart3 } from 'lucide-react';
import toast from 'react-hot-toast';
import { interventionsAPI } from '../../services/saasApi';
import { useStores } from '../../hooks/useStores';

const TYPES = [
  { value: 'recommendation_popup', label: 'Recommendation Popup', desc: 'Show top 3 picks when fatigue is high' },
  { value: 'comparison_panel', label: 'Comparison Panel', desc: 'Auto side-by-side product comparison' },
  { value: 'smart_prompt', label: 'Smart Prompt', desc: '"Need help choosing?" decision assist' },
  { value: 'shortlist_mode', label: 'Shortlist Mode', desc: 'Simplify view to top matches' },
  { value: 'decision_drawer', label: 'Decision Drawer', desc: 'Slide-in recommendation drawer' },
  { value: 'best_value_badge', label: 'Best Value Badge', desc: 'Highlight best value products' },
  { value: 'simplify_filters', label: 'Simplify Filters', desc: 'Reduce filter complexity' },
];

export default function InterventionSettings() {
  const { stores } = useStores();
  const [rules, setRules] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [selectedStore, setSelectedStore] = useState('');
  const [stats, setStats] = useState(null);
  const [form, setForm] = useState({ name: '', type: 'recommendation_popup', storeId: '' });

  useEffect(() => {
    if (stores.length > 0 && !selectedStore) setSelectedStore(stores[0]._id);
  }, [stores]);

  useEffect(() => {
    if (!selectedStore) return;
    setLoading(true);
    Promise.all([
      interventionsAPI.getAll(selectedStore),
      interventionsAPI.getStats(selectedStore, 30),
    ]).then(([rulesRes, statsRes]) => {
      setRules(rulesRes.data.data || []);
      setStats(statsRes.data.data || null);
    }).catch(() => {}).finally(() => setLoading(false));
  }, [selectedStore]);

  const handleCreate = async () => {
    if (!form.name || !selectedStore) { toast.error('Name and store required'); return; }
    try {
      const { data } = await interventionsAPI.create({ ...form, storeId: selectedStore });
      setRules(prev => [...prev, data.data]);
      setShowCreate(false);
      setForm({ name: '', type: 'recommendation_popup', storeId: '' });
      toast.success('Intervention rule created');
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
  };

  const toggleRule = async (rule) => {
    try {
      const { data } = await interventionsAPI.update(rule._id, { enabled: !rule.enabled });
      setRules(prev => prev.map(r => r._id === rule._id ? data.data : r));
      toast.success(data.data.enabled ? 'Enabled' : 'Disabled');
    } catch { toast.error('Failed'); }
  };

  const deleteRule = async (id) => {
    if (!window.confirm('Delete this rule?')) return;
    try {
      await interventionsAPI.remove(id);
      setRules(prev => prev.filter(r => r._id !== id));
      toast.success('Deleted');
    } catch { toast.error('Failed'); }
  };

  return (
    <div className="animate-fade-up">
      <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', marginBottom: 28 }}>
        <div>
          <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '1.6rem', fontWeight: 700, margin: '0 0 6px' }}>Interventions</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem', margin: 0 }}>Configure smart UI triggers for fatigued users</p>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          {stores.length > 1 && (
            <select className="input" value={selectedStore} onChange={e => setSelectedStore(e.target.value)} style={{ width: 200, appearance: 'auto' }}>
              {stores.map(s => <option key={s._id} value={s._id}>{s.name}</option>)}
            </select>
          )}
          <button className="btn btn-primary" onClick={() => setShowCreate(true)} style={{ padding: '8px 16px' }}>
            <Plus size={15} /> Add Rule
          </button>
        </div>
      </div>

      {/* Stats */}
      {stats && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 14, marginBottom: 24 }}>
          <MiniStat label="Total Fired" value={stats.total} color="var(--amber)" />
          <MiniStat label="Engaged" value={stats.engaged} color="var(--cyan)" />
          <MiniStat label="Converted" value={stats.converted} color="var(--green)" />
          <MiniStat label="Engagement Rate" value={`${stats.engagementRate}%`} color="var(--purple)" />
        </div>
      )}

      {/* Create Modal */}
      {showCreate && (
        <div className="card" style={{ marginBottom: 20, borderColor: 'var(--cyan)', padding: 24 }}>
          <h3 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: 16 }}>New Intervention Rule</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div>
              <label style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-secondary)', display: 'block', marginBottom: 4 }}>Rule Name</label>
              <input className="input" placeholder="e.g., High fatigue popup" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} />
            </div>
            <div>
              <label style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-secondary)', display: 'block', marginBottom: 4 }}>Type</label>
              <select className="input" value={form.type} onChange={e => setForm(f => ({ ...f, type: e.target.value }))} style={{ appearance: 'auto' }}>
                {TYPES.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
              </select>
            </div>
            <div style={{ display: 'flex', gap: 10 }}>
              <button className="btn btn-primary" onClick={handleCreate} style={{ padding: '8px 20px' }}>Create</button>
              <button className="btn btn-ghost" onClick={() => setShowCreate(false)}>Cancel</button>
            </div>
          </div>
        </div>
      )}

      {/* Rules List */}
      {loading ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: 40 }}><div className="spinner" /></div>
      ) : rules.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: 48 }}>
          <Zap size={36} color="var(--text-muted)" style={{ marginBottom: 12 }} />
          <h3 style={{ fontFamily: 'var(--font-display)', marginBottom: 6 }}>No intervention rules yet</h3>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem' }}>Create rules to trigger smart UI when users show decision fatigue.</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {rules.map(rule => (
            <div key={rule._id} className="card" style={{ display: 'flex', alignItems: 'center', gap: 16, padding: '16px 20px' }}>
              <div style={{ width: 36, height: 36, borderRadius: 8, background: rule.enabled ? 'var(--amber-dim)' : 'var(--glass-bg)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Zap size={16} color={rule.enabled ? 'var(--amber)' : 'var(--text-muted)'} />
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 600, fontSize: '0.9rem', marginBottom: 2 }}>{rule.name}</div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                  {TYPES.find(t => t.value === rule.type)?.label || rule.type} · Triggers at {rule.triggerCondition?.fatigueLevel || 'high'} fatigue
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                <BarChart3 size={12} /> {rule.stats?.timesTriggered || 0} fired
              </div>
              <button onClick={() => toggleRule(rule)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: rule.enabled ? 'var(--green)' : 'var(--text-muted)' }}>
                {rule.enabled ? <ToggleRight size={24} /> : <ToggleLeft size={24} />}
              </button>
              <button onClick={() => deleteRule(rule._id)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', padding: 4 }}>
                <Trash2 size={15} />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function MiniStat({ label, value, color }) {
  return (
    <div className="card" style={{ padding: '14px 16px' }}>
      <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginBottom: 4 }}>{label}</div>
      <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.3rem', fontWeight: 700, color }}>{typeof value === 'number' ? value.toLocaleString() : value}</div>
    </div>
  );
}
