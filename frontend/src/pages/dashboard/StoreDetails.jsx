import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { Store, Activity, Zap, Clock, Settings, Code, CheckCircle, XCircle, Copy, Check, ToggleLeft, ToggleRight, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { storesAPI } from '../../services/saasApi';

export default function StoreDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [store, setStore] = useState(null);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    storesAPI.getOne(id).then(({ data }) => { setStore(data.data); setLoading(false); }).catch(() => setLoading(false));
  }, [id]);

  const toggleTracking = async () => {
    try {
      const { data } = await storesAPI.update(id, { trackingEnabled: !store.trackingEnabled });
      setStore(prev => ({ ...prev, trackingEnabled: data.data.trackingEnabled }));
      toast.success(`Tracking ${data.data.trackingEnabled ? 'enabled' : 'disabled'}`);
    } catch { toast.error('Failed to update'); }
  };

  const toggleInterventions = async () => {
    try {
      const { data } = await storesAPI.update(id, { interventionsEnabled: !store.interventionsEnabled });
      setStore(prev => ({ ...prev, interventionsEnabled: data.data.interventionsEnabled }));
      toast.success(`Interventions ${data.data.interventionsEnabled ? 'enabled' : 'disabled'}`);
    } catch { toast.error('Failed to update'); }
  };

  const copyKey = () => { navigator.clipboard.writeText(store.siteKey); setCopied(true); toast.success('Copied!'); setTimeout(() => setCopied(false), 2000); };

  const removeStore = async () => {
    if (window.confirm('Are you sure you want to remove this website? This action cannot be undone.')) {
      try {
        await storesAPI.remove(id);
        toast.success('Website removed successfully');
        navigate('/app/stores');
      } catch {
        toast.error('Failed to remove website');
      }
    }
  };

  if (loading) return <div style={{ display: 'flex', justifyContent: 'center', padding: 60 }}><div className="spinner" /></div>;
  if (!store) return <div className="card" style={{ textAlign: 'center', padding: 40 }}><p>Store not found</p></div>;

  return (
    <div className="animate-fade-up">
      <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 28 }}>
        <div style={{ width: 48, height: 48, borderRadius: 12, background: 'var(--cyan-dim)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Store size={22} color="var(--cyan)" />
        </div>
        <div>
          <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '1.5rem', fontWeight: 700, margin: '0 0 4px' }}>{store.name}</h1>
          <p style={{ color: 'var(--text-muted)', margin: 0, fontSize: '0.85rem' }}>{store.domain} · {store.platformType}</p>
        </div>
        <span className={`badge ${store.connectionStatus === 'connected' ? 'badge-green' : 'badge-red'}`} style={{ marginLeft: 'auto' }}>
          {store.connectionStatus}
        </span>
      </div>

      {/* Status Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 16, marginBottom: 24 }}>
        <div className="card">
          <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginBottom: 6 }}>Connection</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            {store.connectionStatus === 'connected' ? <CheckCircle size={16} color="var(--green)" /> : <XCircle size={16} color="var(--red)" />}
            <span style={{ fontWeight: 600, textTransform: 'capitalize' }}>{store.connectionStatus}</span>
          </div>
        </div>
        <div className="card">
          <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginBottom: 6 }}>SDK Status</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <span style={{ width: 8, height: 8, borderRadius: '50%', background: store.sdkStatus === 'active' ? 'var(--green)' : 'var(--text-muted)' }} />
            <span style={{ fontWeight: 600, textTransform: 'capitalize' }}>{store.sdkStatus}</span>
          </div>
        </div>
        <div className="card">
          <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginBottom: 6 }}>Total Sessions</div>
          <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.4rem', fontWeight: 700 }}>{(store.sessionCount || 0).toLocaleString()}</div>
        </div>
        <div className="card">
          <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginBottom: 6 }}>Total Events</div>
          <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.4rem', fontWeight: 700 }}>{(store.totalEvents || 0).toLocaleString()}</div>
        </div>
      </div>

      {/* Site Key */}
      <div className="card" style={{ marginBottom: 24 }}>
        <h3 style={{ fontSize: '0.92rem', fontWeight: 600, marginBottom: 12 }}>Site Key</h3>
        <div style={{ display: 'flex', gap: 8 }}>
          <code style={{ flex: 1, background: 'var(--bg-void)', border: '1px solid var(--glass-border)', borderRadius: 8, padding: '10px 14px', fontFamily: 'var(--font-mono)', fontSize: '0.82rem', color: 'var(--cyan)' }}>
            {store.siteKey}
          </code>
          <button onClick={copyKey} className="btn btn-ghost" style={{ padding: '8px 14px' }}>
            {copied ? <Check size={16} color="var(--green)" /> : <Copy size={16} />}
          </button>
        </div>
      </div>

      {/* Toggles */}
      <div className="card" style={{ marginBottom: 24 }}>
        <h3 style={{ fontSize: '0.92rem', fontWeight: 600, marginBottom: 16 }}>Controls</h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div><div style={{ fontSize: '0.88rem', fontWeight: 500 }}>Tracking</div><div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Capture user behavior events</div></div>
            <button onClick={toggleTracking} style={{ background: 'none', border: 'none', cursor: 'pointer', color: store.trackingEnabled ? 'var(--green)' : 'var(--text-muted)' }}>
              {store.trackingEnabled ? <ToggleRight size={28} /> : <ToggleLeft size={28} />}
            </button>
          </div>
          <div style={{ height: 1, background: 'var(--glass-border)' }} />
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div><div style={{ fontSize: '0.88rem', fontWeight: 500 }}>Interventions</div><div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Show smart UI triggers on fatigue</div></div>
            <button onClick={toggleInterventions} style={{ background: 'none', border: 'none', cursor: 'pointer', color: store.interventionsEnabled ? 'var(--green)' : 'var(--text-muted)' }}>
              {store.interventionsEnabled ? <ToggleRight size={28} /> : <ToggleLeft size={28} />}
            </button>
          </div>
        </div>
      </div>

      {/* Last Event */}
      {store.lastEventAt && (
        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
            <Clock size={14} /> Last event received: <strong>{new Date(store.lastEventAt).toLocaleString()}</strong>
          </div>
        </div>
      )}

      {/* Danger Zone */}
      <div className="card" style={{ marginTop: 24, border: '1px solid rgba(239, 68, 68, 0.2)', background: 'linear-gradient(to bottom, transparent, rgba(239, 68, 68, 0.05))' }}>
        <h3 style={{ fontSize: '0.92rem', fontWeight: 600, color: 'var(--red)', marginBottom: 8 }}>Danger Zone</h3>
        <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: 16 }}>
          Permanently remove this website and stop tracking. This action cannot be undone.
        </p>
        <button onClick={removeStore} className="btn" style={{ background: 'rgba(239, 68, 68, 0.1)', color: 'var(--red)', border: '1px solid rgba(239, 68, 68, 0.2)' }}>
          <Trash2 size={16} /> Remove Website
        </button>
      </div>
    </div>
  );
}
