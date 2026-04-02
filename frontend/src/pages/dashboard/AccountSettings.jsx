import { useState } from 'react';
import { Settings, User, Lock, Bell, Shield, Save } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';
import { authAPI } from '../../services/api';

export default function AccountSettings() {
  const { user, updateUser } = useAuth();
  const [tab, setTab] = useState('profile');
  const [form, setForm] = useState({
    name: user?.name || '', email: user?.email || '',
    company: user?.company || '', phone: user?.phone || '',
  });

  const handleSave = async () => {
    try {
      await authAPI.updateProfile(form);
      updateUser(form);
      toast.success('Profile updated');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed');
    }
  };

  const tabs = [
    { id: 'profile', label: 'Profile', icon: User },
    { id: 'security', label: 'Security', icon: Lock },
    { id: 'privacy', label: 'Privacy', icon: Shield },
  ];

  return (
    <div className="animate-fade-up">
      <div style={{ marginBottom: 28 }}>
        <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '1.6rem', fontWeight: 700, margin: '0 0 6px' }}>Settings</h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem', margin: 0 }}>Manage your account</p>
      </div>

      <div style={{ display: 'flex', gap: 6, marginBottom: 24, borderBottom: '1px solid var(--glass-border)' }}>
        {tabs.map(t => {
          const Icon = t.icon;
          return (
            <button key={t.id} onClick={() => setTab(t.id)} style={{
              display: 'flex', alignItems: 'center', gap: 6, padding: '10px 16px',
              border: 'none', borderBottom: `2px solid ${tab === t.id ? 'var(--cyan)' : 'transparent'}`,
              background: 'transparent', color: tab === t.id ? 'var(--cyan)' : 'var(--text-muted)',
              cursor: 'pointer', fontSize: '0.85rem', fontWeight: 500, marginBottom: -1,
            }}>
              <Icon size={15} /> {t.label}
            </button>
          );
        })}
      </div>

      {tab === 'profile' && (
        <div className="card" style={{ maxWidth: 520, padding: 28 }}>
          <h3 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: 20 }}>Profile</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <Field label="Name" value={form.name} onChange={v => setForm(f => ({ ...f, name: v }))} />
            <Field label="Email" value={form.email} onChange={v => setForm(f => ({ ...f, email: v }))} type="email" />
            <Field label="Company" value={form.company} onChange={v => setForm(f => ({ ...f, company: v }))} />
            <Field label="Phone" value={form.phone} onChange={v => setForm(f => ({ ...f, phone: v }))} />
            <button className="btn btn-primary" onClick={handleSave} style={{ alignSelf: 'flex-start', padding: '10px 24px' }}>
              <Save size={15} /> Save
            </button>
          </div>
        </div>
      )}

      {tab === 'security' && (
        <div className="card" style={{ maxWidth: 520, padding: 28 }}>
          <h3 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: 20 }}>Security</h3>
          <Field label="Current Password" type="password" />
          <div style={{ height: 14 }} />
          <Field label="New Password" type="password" />
          <div style={{ height: 14 }} />
          <Field label="Confirm Password" type="password" />
          <button className="btn btn-primary" style={{ marginTop: 20, padding: '10px 24px' }} onClick={() => toast.success('Coming soon')}>
            <Lock size={15} /> Update Password
          </button>
        </div>
      )}

      {tab === 'privacy' && (
        <div className="card" style={{ maxWidth: 520, padding: 28 }}>
          <h3 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: 20 }}>Privacy & Data</h3>
          <Toggle label="Anonymize IPs" sub="GDPR compliant IP hashing" defaultChecked />
          <Toggle label="Cookie Consent" sub="Track only after consent" />
          <div style={{ marginTop: 16 }}>
            <label style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-secondary)', display: 'block', marginBottom: 4 }}>Data Retention</label>
            <select className="input" style={{ appearance: 'auto', width: 200 }}>
              <option>30 days</option><option>90 days</option><option>1 year</option>
            </select>
          </div>
          <div style={{ marginTop: 24, display: 'flex', gap: 10 }}>
            <button className="btn btn-ghost">Export Data</button>
            <button className="btn btn-danger">Delete Account</button>
          </div>
        </div>
      )}
    </div>
  );
}

function Field({ label, value, onChange, type = 'text' }) {
  return (
    <div>
      <label style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-secondary)', display: 'block', marginBottom: 4 }}>{label}</label>
      <input className="input" type={type} value={value || ''} onChange={e => onChange?.(e.target.value)} />
    </div>
  );
}

function Toggle({ label, sub, defaultChecked }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 0', borderBottom: '1px solid var(--glass-border)' }}>
      <div><div style={{ fontWeight: 500, fontSize: '0.88rem' }}>{label}</div><div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{sub}</div></div>
      <input type="checkbox" defaultChecked={defaultChecked} style={{ width: 18, height: 18, accentColor: 'var(--cyan)' }} />
    </div>
  );
}
