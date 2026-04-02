import { useState, useEffect } from 'react';
import { Webhook, Plus, Trash2, Send, ToggleLeft, ToggleRight, CheckCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import { webhooksAPI } from '../../services/saasApi';

const EVENT_TYPES = [
  'fatigue.high', 'fatigue.critical', 'intervention.fired', 'intervention.converted',
  'session.started', 'session.ended', 'store.connected', 'store.disconnected',
];

export default function WebhookSettings() {
  const [webhooks, setWebhooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [form, setForm] = useState({ url: '', events: [], description: '' });

  useEffect(() => {
    webhooksAPI.getAll().then(({ data }) => setWebhooks(data.data || [])).catch(() => {}).finally(() => setLoading(false));
  }, []);

  const toggleEvent = (evt) => {
    setForm(f => ({ ...f, events: f.events.includes(evt) ? f.events.filter(e => e !== evt) : [...f.events, evt] }));
  };

  const handleCreate = async () => {
    if (!form.url || form.events.length === 0) { toast.error('URL and at least one event required'); return; }
    try {
      const { data } = await webhooksAPI.create(form);
      setWebhooks(prev => [...prev, data.data]);
      setShowCreate(false);
      setForm({ url: '', events: [], description: '' });
      toast.success('Webhook created');
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
  };

  const handleTest = async (id) => {
    try {
      await webhooksAPI.test(id);
      toast.success('Test webhook sent!');
    } catch { toast.error('Test failed'); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this webhook?')) return;
    try {
      await webhooksAPI.remove(id);
      setWebhooks(prev => prev.filter(w => w._id !== id));
      toast.success('Deleted');
    } catch { toast.error('Failed'); }
  };

  const handleToggle = async (wh) => {
    try {
      const { data } = await webhooksAPI.update(wh._id, { isActive: !wh.isActive });
      setWebhooks(prev => prev.map(w => w._id === wh._id ? data.data : w));
    } catch { toast.error('Failed'); }
  };

  if (loading) return <div style={{ display: 'flex', justifyContent: 'center', padding: 60 }}><div className="spinner" /></div>;

  return (
    <div className="animate-fade-up">
      <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', marginBottom: 28 }}>
        <div>
          <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '1.6rem', fontWeight: 700, margin: '0 0 6px' }}>Webhooks</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem', margin: 0 }}>Receive real-time event notifications</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowCreate(true)} style={{ padding: '8px 18px' }}>
          <Plus size={15} /> Add Webhook
        </button>
      </div>

      {showCreate && (
        <div className="card" style={{ marginBottom: 20, padding: 24, borderColor: 'var(--cyan)' }}>
          <h3 style={{ fontSize: '0.95rem', fontWeight: 600, marginBottom: 14 }}>New Webhook</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div>
              <label style={{ fontSize: '0.78rem', color: 'var(--text-muted)', display: 'block', marginBottom: 4 }}>Endpoint URL</label>
              <input className="input" placeholder="https://your-server.com/webhooks/neurocart" value={form.url} onChange={e => setForm(f => ({ ...f, url: e.target.value }))} />
            </div>
            <div>
              <label style={{ fontSize: '0.78rem', color: 'var(--text-muted)', display: 'block', marginBottom: 6 }}>Events</label>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                {EVENT_TYPES.map(evt => (
                  <button key={evt} onClick={() => toggleEvent(evt)} style={{
                    padding: '5px 10px', borderRadius: 6, fontSize: '0.75rem', cursor: 'pointer',
                    border: `1px solid ${form.events.includes(evt) ? 'var(--cyan)' : 'var(--glass-border)'}`,
                    background: form.events.includes(evt) ? 'var(--cyan-dim)' : 'var(--glass-bg)',
                    color: form.events.includes(evt) ? 'var(--cyan)' : 'var(--text-secondary)',
                  }}>{evt}</button>
                ))}
              </div>
            </div>
            <div style={{ display: 'flex', gap: 10 }}>
              <button className="btn btn-primary" onClick={handleCreate} style={{ padding: '8px 20px' }}>Create</button>
              <button className="btn btn-ghost" onClick={() => setShowCreate(false)}>Cancel</button>
            </div>
          </div>
        </div>
      )}

      {webhooks.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: 48 }}>
          <Webhook size={36} color="var(--text-muted)" style={{ marginBottom: 12 }} />
          <h3 style={{ fontFamily: 'var(--font-display)', marginBottom: 6 }}>No webhooks configured</h3>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem' }}>Set up webhooks to receive real-time notifications.</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {webhooks.map(wh => (
            <div key={wh._id} className="card" style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '14px 20px' }}>
              <div style={{ width: 34, height: 34, borderRadius: 8, background: wh.isActive ? 'var(--green-dim)' : 'var(--glass-bg)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Webhook size={16} color={wh.isActive ? 'var(--green)' : 'var(--text-muted)'} />
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 500, fontSize: '0.85rem', wordBreak: 'break-all' }}>{wh.url}</div>
                <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: 2 }}>
                  {wh.events?.length || 0} events · {wh.failureCount || 0} failures
                </div>
              </div>
              <button onClick={() => handleTest(wh._id)} title="Test" style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--cyan)', padding: 4 }}><Send size={14} /></button>
              <button onClick={() => handleToggle(wh)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: wh.isActive ? 'var(--green)' : 'var(--text-muted)' }}>
                {wh.isActive ? <ToggleRight size={22} /> : <ToggleLeft size={22} />}
              </button>
              <button onClick={() => handleDelete(wh._id)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', padding: 4 }}><Trash2 size={14} /></button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
