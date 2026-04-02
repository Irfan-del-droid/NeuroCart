import { useState, useEffect } from 'react';
import { Key, Copy, Check, RotateCw, Eye, EyeOff } from 'lucide-react';
import toast from 'react-hot-toast';
import { apiKeysAPI } from '../../services/saasApi';

export default function ApiKeysPage() {
  const [keys, setKeys] = useState([]);
  const [loading, setLoading] = useState(true);
  const [revealed, setRevealed] = useState({});
  const [copied, setCopied] = useState('');

  useEffect(() => {
    apiKeysAPI.getAll().then(({ data }) => setKeys(data.data || [])).catch(() => {}).finally(() => setLoading(false));
  }, []);

  const rotateKey = async (id) => {
    if (!window.confirm('Rotate this API key? The old key will stop working immediately.')) return;
    try {
      const { data } = await apiKeysAPI.rotate(id);
      setKeys(prev => prev.map(k => k.id === id ? { ...k, apiKeyFull: data.data.apiKey, apiKey: `${data.data.apiKey.slice(0, 10)}...${data.data.apiKey.slice(-4)}` } : k));
      toast.success('API key rotated');
    } catch { toast.error('Failed to rotate'); }
  };

  const copy = (text, id) => {
    navigator.clipboard.writeText(text);
    setCopied(id);
    toast.success('Copied');
    setTimeout(() => setCopied(''), 2000);
  };

  if (loading) return <div style={{ display: 'flex', justifyContent: 'center', padding: 60 }}><div className="spinner" /></div>;

  return (
    <div className="animate-fade-up">
      <div style={{ marginBottom: 28 }}>
        <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '1.6rem', fontWeight: 700, margin: '0 0 6px' }}>API Keys</h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem', margin: 0 }}>Manage site keys and API keys for your connected stores</p>
      </div>

      {keys.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: 48 }}>
          <Key size={36} color="var(--text-muted)" style={{ marginBottom: 12 }} />
          <h3 style={{ fontFamily: 'var(--font-display)', marginBottom: 6 }}>No API keys</h3>
          <p style={{ color: 'var(--text-secondary)' }}>Connect a store to generate API keys.</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {keys.map(k => (
            <div key={k.id} className="card" style={{ padding: '18px 20px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 14 }}>
                <div style={{ width: 34, height: 34, borderRadius: 8, background: 'var(--purple-dim)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Key size={16} color="var(--purple)" />
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{k.storeName}</div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{k.domain}</div>
                </div>
                <span className={`badge ${k.sdkStatus === 'active' ? 'badge-green' : 'badge-red'}`} style={{ fontSize: '0.68rem' }}>{k.status}</span>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <KeyField label="Site Key" value={k.siteKey} id={`site-${k.id}`} copied={copied} onCopy={copy} />
                <KeyField label="API Key" value={revealed[k.id] ? k.apiKeyFull : k.apiKey} id={`api-${k.id}`} copied={copied} onCopy={(v, i) => copy(k.apiKeyFull, i)}
                  extra={
                    <>
                      <button onClick={() => setRevealed(p => ({ ...p, [k.id]: !p[k.id] }))} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', padding: 2 }}>
                        {revealed[k.id] ? <EyeOff size={13} /> : <Eye size={13} />}
                      </button>
                      <button onClick={() => rotateKey(k.id)} title="Rotate key" style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', padding: 2 }}>
                        <RotateCw size={13} />
                      </button>
                    </>
                  }
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function KeyField({ label, value, id, copied, onCopy, extra }) {
  return (
    <div>
      <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginBottom: 4 }}>{label}</div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
        <code style={{
          flex: 1, background: 'var(--bg-void)', border: '1px solid var(--glass-border)', borderRadius: 6,
          padding: '6px 10px', fontFamily: 'var(--font-mono)', fontSize: '0.72rem', color: 'var(--cyan)',
          overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
        }}>{value}</code>
        <button onClick={() => onCopy(value, id)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: copied === id ? 'var(--green)' : 'var(--text-muted)', padding: 2 }}>
          {copied === id ? <Check size={13} /> : <Copy size={13} />}
        </button>
        {extra}
      </div>
    </div>
  );
}
