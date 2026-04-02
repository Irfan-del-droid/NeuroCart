import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Globe, ChevronRight, ChevronLeft, CheckCircle, Copy, Code,
  FileCode, Server, Tag, Terminal, Check, AlertCircle, Loader, Store,
  ShoppingBag, Laptop, Blocks, Smartphone, Box
} from 'lucide-react';
import toast from 'react-hot-toast';
import { storesAPI, verificationAPI } from '../../services/saasApi';

const STEPS = [
  { id: 1, label: 'Website Details' },
  { id: 2, label: 'Verification' },
  { id: 3, label: 'Install SDK' },
  { id: 4, label: 'Validate' },
  { id: 5, label: 'Connected!' },
];

const PLATFORMS = [
  { value: 'custom', label: 'Custom Website', icon: Globe },
  { value: 'shopify', label: 'Shopify', icon: ShoppingBag },
  { value: 'woocommerce', label: 'WooCommerce', icon: Store },
  { value: 'react', label: 'React Store', icon: Blocks },
  { value: 'nextjs', label: 'Next.js', icon: Laptop },
  { value: 'headless', label: 'Headless Commerce', icon: Smartphone },
  { value: 'other', label: 'Other', icon: Box },
];

const CATEGORIES = [
  'fashion', 'electronics', 'home_garden', 'beauty', 'sports',
  'food_beverage', 'health', 'toys', 'automotive', 'books',
  'jewelry', 'pet_supplies', 'office', 'other',
];

const TRAFFIC = [
  { value: 'under_1k', label: 'Under 1,000' },
  { value: '1k_10k', label: '1,000 - 10,000' },
  { value: '10k_50k', label: '10,000 - 50,000' },
  { value: '50k_100k', label: '50,000 - 100,000' },
  { value: '100k_500k', label: '100,000 - 500,000' },
  { value: '500k_plus', label: '500,000+' },
];

export default function AddStore() {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [copied, setCopied] = useState('');
  const [store, setStore] = useState(null);
  const [snippets, setSnippets] = useState(null);
  const [verifyInstructions, setVerifyInstructions] = useState(null);
  const [selectedVerifyMethod, setSelectedVerifyMethod] = useState('meta');
  const [verificationResult, setVerificationResult] = useState(null);

  const [form, setForm] = useState({
    name: '', url: '', platformType: 'custom',
    businessCategory: 'other', monthlyTraffic: 'under_1k',
  });

  // Poll for connection status when on Step 4
  const updateForm = (key, val) => setForm(prev => ({ ...prev, [key]: val }));

  // Poll for connection status on Step 4
  useEffect(() => {
    let interval;
    if (step === 4 && store?._id) {
      interval = setInterval(async () => {
        try {
          const { data } = await storesAPI.getOne(store._id);
          if (data && data.data) {
            setStore(data.data);
            if (data.data.sdkStatus === 'active' && data.data.lastEventAt) {
              clearInterval(interval);
            }
          }
        } catch (err) {}
      }, 3000);
    }
    return () => clearInterval(interval);
  }, [step, store?._id]);

  const copyToClipboard = (text, id) => {
    navigator.clipboard.writeText(text);
    setCopied(id);
    toast.success('Copied to clipboard');
    setTimeout(() => setCopied(''), 2000);
  };

  // Step 1: Submit website details
  const handleCreateStore = async () => {
    if (!form.name.trim() || !form.url.trim()) {
      toast.error('Please fill in website name and URL');
      return;
    }
    setLoading(true);
    try {
      const { data } = await storesAPI.create(form);
      setStore(data.data);
      setSnippets(data.installSnippet);
      setVerifyInstructions(data.verificationInstructions);
      setStep(2);
      toast.success('Website registered! Now verify ownership.');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create store');
    } finally {
      setLoading(false);
    }
  };

  // Step 2: Verify ownership
  const handleVerify = async () => {
    if (!store) return;
    setVerifying(true);
    setVerificationResult(null);
    try {
      const methods = {
        meta: verificationAPI.verifyMeta,
        script: verificationAPI.verifyScript,
        html: verificationAPI.verifyHtml,
        dns: verificationAPI.verifyDns,
      };
      const { data } = await methods[selectedVerifyMethod](store._id);
      setVerificationResult(data);
      if (data.verified) {
        toast.success('Verification successful! 🎉');
        setStep(3);
      } else {
        toast.error(data.data?.errorMessage || 'Verification failed. Check and try again.');
      }
    } catch (err) {
      toast.error('Verification check failed');
    } finally {
      setVerifying(false);
    }
  };

  const handleSkipVerification = () => {
    toast('Skipped verification — you can verify later from store settings.', { icon: 'ℹ️' });
    setStep(3);
  };

  return (
    <div className="animate-fade-up">
      {/* Header */}
      <div style={{ marginBottom: 32 }}>
        <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '1.6rem', fontWeight: 700, margin: '0 0 8px' }}>
          Add Ecommerce Website
        </h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', margin: 0 }}>
          Connect your live website to start detecting decision fatigue.
        </p>
      </div>

      {/* Step indicator */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 0, marginBottom: 36, overflowX: 'auto' }}>
        {STEPS.map((s, i) => (
          <div key={s.id} style={{ display: 'flex', alignItems: 'center' }}>
            <div style={{
              display: 'flex', alignItems: 'center', gap: 8,
              padding: '8px 14px', borderRadius: 8,
              background: step === s.id ? 'var(--cyan-dim)' : step > s.id ? 'var(--green-dim)' : 'var(--glass-bg)',
              border: `1px solid ${step === s.id ? 'rgba(0,212,255,0.3)' : step > s.id ? 'rgba(0,229,160,0.2)' : 'var(--glass-border)'}`,
            }}>
              <div style={{
                width: 22, height: 22, borderRadius: '50%', fontSize: '0.7rem', fontWeight: 700,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                background: step > s.id ? 'var(--green)' : step === s.id ? 'var(--cyan)' : 'var(--glass-border)',
                color: step >= s.id ? '#fff' : 'var(--text-muted)',
              }}>
                {step > s.id ? <Check size={12} /> : s.id}
              </div>
              <span style={{
                fontSize: '0.78rem', fontWeight: 600, whiteSpace: 'nowrap',
                color: step === s.id ? 'var(--cyan)' : step > s.id ? 'var(--green)' : 'var(--text-muted)',
              }}>{s.label}</span>
            </div>
            {i < STEPS.length - 1 && (
              <div style={{ width: 24, height: 1, background: step > s.id ? 'var(--green)' : 'var(--glass-border)' }} />
            )}
          </div>
        ))}
      </div>

      {/* Step Content */}
      <div className="card" style={{ padding: 32, maxWidth: 720 }}>

        {/* ─── STEP 1: Website Details ─── */}
        {step === 1 && (
          <div>
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.2rem', fontWeight: 700, marginBottom: 24 }}>
              Website Information
            </h2>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
              <div>
                <label style={labelStyle}>Website Name *</label>
                <input className="input" placeholder="My Online Store" value={form.name} onChange={e => updateForm('name', e.target.value)} />
              </div>
              <div>
                <label style={labelStyle}>Website URL *</label>
                <input className="input" placeholder="https://www.mystore.com" value={form.url} onChange={e => updateForm('url', e.target.value)} />
              </div>
              <div>
                <label style={labelStyle}>Platform Type</label>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))', gap: 8 }}>
                  {PLATFORMS.map(p => {
                    const Icon = p.icon;
                    const active = form.platformType === p.value;
                    return (
                      <button key={p.value} onClick={() => updateForm('platformType', p.value)}
                        style={{
                          display: 'flex', alignItems: 'center', gap: 8, padding: '10px 12px',
                          borderRadius: 8, border: `1px solid ${active ? 'var(--cyan)' : 'var(--glass-border)'}`,
                          background: active ? 'var(--cyan-dim)' : 'var(--glass-bg)',
                          color: active ? 'var(--cyan)' : 'var(--text-secondary)',
                          cursor: 'pointer', fontSize: '0.82rem', fontWeight: 500,
                          transition: 'all 0.15s',
                        }}>
                        <Icon size={16} /> {p.label}
                      </button>
                    );
                  })}
                </div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                <div>
                  <label style={labelStyle}>Business Category</label>
                  <select className="input" value={form.businessCategory} onChange={e => updateForm('businessCategory', e.target.value)}
                    style={{ appearance: 'auto' }}>
                    {CATEGORIES.map(c => (
                      <option key={c} value={c}>{c.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label style={labelStyle}>Monthly Traffic</label>
                  <select className="input" value={form.monthlyTraffic} onChange={e => updateForm('monthlyTraffic', e.target.value)}
                    style={{ appearance: 'auto' }}>
                    {TRAFFIC.map(t => (
                      <option key={t.value} value={t.value}>{t.label} visitors/mo</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            <div style={{ marginTop: 28, display: 'flex', justifyContent: 'flex-end' }}>
              <button className="btn btn-primary" onClick={handleCreateStore} disabled={loading}
                style={{ padding: '11px 28px' }}>
                {loading ? <><Loader size={16} className="animate-spin" /> Creating...</> : <>Continue <ChevronRight size={16} /></>}
              </button>
            </div>
          </div>
        )}

        {/* ─── STEP 2: Verification ─── */}
        {step === 2 && (
          <div>
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.2rem', fontWeight: 700, marginBottom: 8 }}>
              Verify Ownership
            </h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem', marginBottom: 24 }}>
              Prove you own <strong style={{ color: 'var(--cyan)' }}>{store?.domain}</strong> using one of these methods.
            </p>

            {/* Method tabs */}
            <div style={{ display: 'flex', gap: 8, marginBottom: 20, flexWrap: 'wrap' }}>
              {[
                { id: 'meta', label: 'Meta Tag', icon: Tag },
                { id: 'script', label: 'SDK Script', icon: Code },
                { id: 'html', label: 'HTML File', icon: FileCode },
                { id: 'dns', label: 'DNS TXT', icon: Server },
              ].map(m => {
                const Icon = m.icon;
                const active = selectedVerifyMethod === m.id;
                return (
                  <button key={m.id} onClick={() => { setSelectedVerifyMethod(m.id); setVerificationResult(null); }}
                    style={{
                      display: 'flex', alignItems: 'center', gap: 6, padding: '8px 14px',
                      borderRadius: 8, border: `1px solid ${active ? 'var(--cyan)' : 'var(--glass-border)'}`,
                      background: active ? 'var(--cyan-dim)' : 'var(--glass-bg)',
                      color: active ? 'var(--cyan)' : 'var(--text-secondary)',
                      cursor: 'pointer', fontSize: '0.82rem', fontWeight: 500,
                    }}>
                    <Icon size={14} /> {m.label}
                  </button>
                );
              })}
            </div>

            {/* Verification instructions */}
            {verifyInstructions && verifyInstructions[selectedVerifyMethod] && (
              <div style={{ background: 'var(--bg-surface)', borderRadius: 10, padding: 20, marginBottom: 20 }}>
                <h4 style={{ fontSize: '0.92rem', fontWeight: 600, marginBottom: 12 }}>
                  {verifyInstructions[selectedVerifyMethod].title}
                </h4>
                <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', marginBottom: 16 }}>
                  {verifyInstructions[selectedVerifyMethod].description}
                </p>
                <ol style={{ paddingLeft: 20, fontSize: '0.82rem', color: 'var(--text-secondary)', lineHeight: 1.8 }}>
                  {verifyInstructions[selectedVerifyMethod].steps.map((s, i) => <li key={i}>{s}</li>)}
                </ol>
                <div style={{ marginTop: 16, position: 'relative' }}>
                  <pre style={{
                    background: 'var(--bg-void)', border: '1px solid var(--glass-border)',
                    borderRadius: 8, padding: '14px 16px', fontSize: '0.78rem',
                    fontFamily: 'var(--font-mono)', color: 'var(--cyan)',
                    overflowX: 'auto', whiteSpace: 'pre-wrap', wordBreak: 'break-all',
                  }}>
                    {verifyInstructions[selectedVerifyMethod].code}
                  </pre>
                  <button onClick={() => copyToClipboard(verifyInstructions[selectedVerifyMethod].code, 'verify')}
                    style={{
                      position: 'absolute', top: 8, right: 8,
                      background: 'var(--glass-bg)', border: '1px solid var(--glass-border)',
                      borderRadius: 6, padding: '4px 8px', cursor: 'pointer',
                      color: copied === 'verify' ? 'var(--green)' : 'var(--text-muted)',
                      fontSize: '0.72rem', display: 'flex', alignItems: 'center', gap: 4,
                    }}>
                    {copied === 'verify' ? <><Check size={12} /> Copied</> : <><Copy size={12} /> Copy</>}
                  </button>
                </div>
              </div>
            )}

            {/* Verification result */}
            {verificationResult && !verificationResult.verified && (
              <div style={{
                background: 'var(--red-dim)', border: '1px solid rgba(239,68,68,0.2)',
                borderRadius: 8, padding: '12px 16px', marginBottom: 16,
                display: 'flex', alignItems: 'flex-start', gap: 10,
              }}>
                <AlertCircle size={16} color="var(--red)" style={{ marginTop: 2, flexShrink: 0 }} />
                <div style={{ fontSize: '0.82rem', color: 'var(--red)' }}>
                  {verificationResult.data?.errorMessage || 'Verification failed. Please check the instructions and try again.'}
                </div>
              </div>
            )}

            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 24 }}>
              <button className="btn btn-ghost" onClick={handleSkipVerification} style={{ fontSize: '0.82rem' }}>
                Skip for now
              </button>
              <button className="btn btn-primary" onClick={handleVerify} disabled={verifying} style={{ padding: '11px 28px' }}>
                {verifying ? <><Loader size={16} style={{ animation: 'spin 1s linear infinite' }} /> Checking...</> : <>Verify <CheckCircle size={16} /></>}
              </button>
            </div>
          </div>
        )}

        {/* ─── STEP 3: Install SDK ─── */}
        {step === 3 && (
          <div>
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.2rem', fontWeight: 700, marginBottom: 8 }}>
              Install the SDK
            </h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem', marginBottom: 24 }}>
              Add the NeuroCart tracking code to your website. Choose your preferred method:
            </p>

            {snippets && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                <SnippetBlock title="Script Tag (Recommended)" code={snippets.scriptTag} id="script" copied={copied} onCopy={copyToClipboard} />
                <SnippetBlock title="NPM Package" code={snippets.npm} id="npm" copied={copied} onCopy={copyToClipboard} />
                <SnippetBlock title="Manual JavaScript" code={snippets.manualJs} id="manual" copied={copied} onCopy={copyToClipboard} />
                <SnippetBlock title="REST API Integration" code={snippets.restApi} id="rest" copied={copied} onCopy={copyToClipboard} />
              </div>
            )}

            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 28 }}>
              <button className="btn btn-ghost" onClick={() => setStep(2)}><ChevronLeft size={16} /> Back</button>
              <button className="btn btn-primary" onClick={() => setStep(4)} style={{ padding: '11px 28px' }}>
                I've installed the SDK <ChevronRight size={16} />
              </button>
            </div>
          </div>
        )}

        {/* ─── STEP 4: Validate ─── */}
        {step === 4 && (
          <div>
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.2rem', fontWeight: 700, marginBottom: 8 }}>
              Validating Connection
            </h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem', marginBottom: 24 }}>
              Checking if your website is sending data to NeuroCart...
            </p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginBottom: 24 }}>
              <ValidationCheck label="Site key configured" status="pass" />
              <ValidationCheck label="Domain matches registered URL" status="pass" />
              <ValidationCheck label="SDK detected on website" status={store?.sdkStatus === 'active' ? 'pass' : 'pending'} />
              <ValidationCheck label="Events arriving" status={store?.lastEventAt ? 'pass' : 'pending'} />
            </div>

            <div style={{
              background: 'var(--glass-bg)', borderRadius: 10, padding: 16, marginBottom: 20,
              border: '1px solid var(--glass-border)',
            }}>
              <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', margin: 0 }}>
                <strong>Site Key:</strong> <code style={{ color: 'var(--cyan)', fontFamily: 'var(--font-mono)' }}>{store?.siteKey}</code>
              </p>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <button className="btn btn-ghost" onClick={() => setStep(3)}><ChevronLeft size={16} /> Back</button>
              <button className="btn btn-primary" onClick={() => setStep(5)} style={{ padding: '11px 28px' }}>
                Complete Setup <CheckCircle size={16} />
              </button>
            </div>
          </div>
        )}

        {/* ─── STEP 5: Connected! ─── */}
        {step === 5 && (
          <div style={{ textAlign: 'center', padding: '20px 0' }}>
            <div style={{
              width: 72, height: 72, borderRadius: '50%', margin: '0 auto 20px',
              background: 'var(--green-dim)', border: '2px solid var(--green)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              <CheckCircle size={32} color="var(--green)" />
            </div>
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.5rem', fontWeight: 700, marginBottom: 8 }}>
              Website Connected! 🎉
            </h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem', marginBottom: 8 }}>
              <strong style={{ color: 'var(--text-primary)' }}>{store?.name}</strong> is now connected to NeuroCart.
            </p>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.82rem', marginBottom: 32 }}>
              Live events will start appearing in your analytics dashboard.
            </p>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, maxWidth: 360, margin: '0 auto 32px', textAlign: 'left' }}>
              <InfoRow label="Status" value="Connected" color="var(--green)" />
              <InfoRow label="SDK" value="Active" color="var(--green)" />
              <InfoRow label="Tracking" value="Enabled" color="var(--green)" />
              <InfoRow label="Interventions" value="Disabled" color="var(--text-muted)" />
            </div>

            <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
              <button className="btn btn-primary" onClick={() => navigate(`/app/stores/${store?._id}`)} style={{ padding: '11px 24px' }}>
                View Store Details
              </button>
              <button className="btn btn-ghost" onClick={() => navigate('/app')} style={{ padding: '11px 24px' }}>
                Go to Dashboard
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

const labelStyle = { display: 'block', fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 6 };

function SnippetBlock({ title, code, id, copied, onCopy }) {
  return (
    <div style={{ background: 'var(--bg-surface)', borderRadius: 10, padding: 16 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
        <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>{title}</span>
        <button onClick={() => onCopy(code, id)}
          style={{
            background: 'var(--glass-bg)', border: '1px solid var(--glass-border)',
            borderRadius: 6, padding: '4px 10px', cursor: 'pointer',
            color: copied === id ? 'var(--green)' : 'var(--text-muted)',
            fontSize: '0.72rem', display: 'flex', alignItems: 'center', gap: 4,
          }}>
          {copied === id ? <><Check size={12} /> Copied</> : <><Copy size={12} /> Copy</>}
        </button>
      </div>
      <pre style={{
        background: 'var(--bg-void)', border: '1px solid var(--glass-border)',
        borderRadius: 8, padding: 14, fontSize: '0.76rem',
        fontFamily: 'var(--font-mono)', color: 'var(--cyan)',
        overflowX: 'auto', whiteSpace: 'pre-wrap', margin: 0,
      }}>{code}</pre>
    </div>
  );
}

function ValidationCheck({ label, status }) {
  const icons = {
    pass: <CheckCircle size={16} color="var(--green)" />,
    fail: <AlertCircle size={16} color="var(--red)" />,
    pending: <Loader size={16} color="var(--amber)" style={{ animation: 'spin 2s linear infinite' }} />,
  };
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '8px 12px', background: 'var(--glass-bg)', borderRadius: 8 }}>
      {icons[status]} <span style={{ fontSize: '0.85rem', color: status === 'pass' ? 'var(--green)' : 'var(--text-secondary)' }}>{label}</span>
    </div>
  );
}

function InfoRow({ label, value, color }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '6px 0' }}>
      <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{label}</span>
      <span style={{ fontSize: '0.78rem', fontWeight: 600, color }}>{value}</span>
    </div>
  );
}
