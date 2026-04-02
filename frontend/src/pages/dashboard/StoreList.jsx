import { Link } from 'react-router-dom';
import { Plus, Store, Clock, ExternalLink } from 'lucide-react';
import { useStores } from '../../hooks/useStores';

export default function StoreList() {
  const { stores, loading } = useStores();

  if (loading) return <div style={{ display: 'flex', justifyContent: 'center', padding: 60 }}><div className="spinner" /></div>;

  return (
    <div className="animate-fade-up">
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 28 }}>
        <div>
          <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '1.6rem', fontWeight: 700, margin: '0 0 6px' }}>Connected Websites</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem', margin: 0 }}>{stores.length} website{stores.length !== 1 ? 's' : ''} connected</p>
        </div>
        <Link to="/app/stores/add" className="btn btn-primary" style={{ padding: '10px 20px' }}>
          <Plus size={16} /> Add Website
        </Link>
      </div>

      {stores.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '60px 24px' }}>
          <Store size={40} color="var(--text-muted)" style={{ marginBottom: 16 }} />
          <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.2rem', marginBottom: 8 }}>No websites connected yet</h3>
          <p style={{ color: 'var(--text-secondary)', marginBottom: 20 }}>Connect your ecommerce website to start tracking decision fatigue.</p>
          <Link to="/app/stores/add" className="btn btn-primary"><Plus size={16} /> Add Ecommerce Website</Link>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))', gap: 16 }}>
          {stores.map(store => (
            <Link to={`/app/stores/${store._id}`} key={store._id} style={{ textDecoration: 'none' }}>
              <div className="card" style={{ cursor: 'pointer', height: '100%' }}>
                <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 14 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <div style={{ width: 40, height: 40, borderRadius: 10, background: 'var(--cyan-dim)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <Store size={18} color="var(--cyan)" />
                    </div>
                    <div>
                      <h3 style={{ fontSize: '1rem', fontWeight: 600, margin: '0 0 2px' }}>{store.name}</h3>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                        {store.domain} <ExternalLink size={10} />
                      </div>
                    </div>
                  </div>
                  <span className={`badge ${store.connectionStatus === 'connected' ? 'badge-green' : store.connectionStatus === 'connecting' ? 'badge-amber' : 'badge-red'}`}>
                    {store.connectionStatus}
                  </span>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12, borderTop: '1px solid var(--glass-border)', paddingTop: 14 }}>
                  <MiniStat label="Platform" value={store.platformType} />
                  <MiniStat label="Sessions" value={store.sessionCount || 0} />
                  <MiniStat label="SDK" value={store.sdkStatus} />
                </div>
                {store.lastEventAt && (
                  <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: 10, display: 'flex', alignItems: 'center', gap: 4 }}>
                    <Clock size={11} /> Last event {new Date(store.lastEventAt).toLocaleDateString()}
                  </div>
                )}
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

function MiniStat({ label, value }) {
  return (
    <div>
      <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)', marginBottom: 2 }}>{label}</div>
      <div style={{ fontSize: '0.82rem', fontWeight: 600 }}>{typeof value === 'number' ? value.toLocaleString() : value}</div>
    </div>
  );
}
