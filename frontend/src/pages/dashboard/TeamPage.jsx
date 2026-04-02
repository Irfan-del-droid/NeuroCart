import { useState, useEffect } from 'react';
import { Users, Mail, Shield, Trash2, UserPlus, ChevronDown } from 'lucide-react';
import toast from 'react-hot-toast';
import { teamAPI } from '../../services/saasApi';

const ROLES = ['admin', 'member', 'viewer'];

export default function TeamPage() {
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showInvite, setShowInvite] = useState(false);
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState('member');

  useEffect(() => {
    teamAPI.getAll().then(({ data }) => setMembers(data.data || [])).catch(() => {}).finally(() => setLoading(false));
  }, []);

  const handleInvite = async () => {
    if (!inviteEmail) { toast.error('Email required'); return; }
    try {
      const { data } = await teamAPI.invite(inviteEmail, inviteRole);
      setMembers(prev => [...prev, data.data]);
      setShowInvite(false);
      setInviteEmail('');
      toast.success('Invitation sent!');
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
  };

  const changeRole = async (id, role) => {
    try {
      const { data } = await teamAPI.changeRole(id, role);
      setMembers(prev => prev.map(m => m._id === id ? data.data : m));
      toast.success('Role updated');
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
  };

  const removeMember = async (id) => {
    if (!window.confirm('Remove this team member?')) return;
    try {
      await teamAPI.remove(id);
      setMembers(prev => prev.filter(m => m._id !== id));
      toast.success('Member removed');
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
  };

  if (loading) return <div style={{ display: 'flex', justifyContent: 'center', padding: 60 }}><div className="spinner" /></div>;

  return (
    <div className="animate-fade-up">
      <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', marginBottom: 28 }}>
        <div>
          <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '1.6rem', fontWeight: 700, margin: '0 0 6px' }}>Team</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem', margin: 0 }}>{members.length} member{members.length !== 1 ? 's' : ''}</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowInvite(true)} style={{ padding: '8px 18px' }}>
          <UserPlus size={15} /> Invite
        </button>
      </div>

      {showInvite && (
        <div className="card" style={{ marginBottom: 20, padding: 20, borderColor: 'var(--cyan)' }}>
          <h3 style={{ fontSize: '0.95rem', fontWeight: 600, marginBottom: 14 }}>Invite Team Member</h3>
          <div style={{ display: 'flex', gap: 10, alignItems: 'flex-end' }}>
            <div style={{ flex: 1 }}>
              <label style={{ fontSize: '0.78rem', color: 'var(--text-muted)', display: 'block', marginBottom: 4 }}>Email</label>
              <input className="input" type="email" placeholder="colleague@company.com" value={inviteEmail} onChange={e => setInviteEmail(e.target.value)} />
            </div>
            <div style={{ width: 140 }}>
              <label style={{ fontSize: '0.78rem', color: 'var(--text-muted)', display: 'block', marginBottom: 4 }}>Role</label>
              <select className="input" value={inviteRole} onChange={e => setInviteRole(e.target.value)} style={{ appearance: 'auto' }}>
                {ROLES.map(r => <option key={r} value={r}>{r.charAt(0).toUpperCase() + r.slice(1)}</option>)}
              </select>
            </div>
            <button className="btn btn-primary" onClick={handleInvite} style={{ padding: '10px 18px' }}>Send</button>
            <button className="btn btn-ghost" onClick={() => setShowInvite(false)}>Cancel</button>
          </div>
        </div>
      )}

      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {members.map(m => (
          <div key={m._id} className="card" style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '14px 20px' }}>
            <div style={{
              width: 36, height: 36, borderRadius: '50%',
              background: m.role === 'owner' ? 'linear-gradient(135deg, var(--cyan), var(--purple))' : 'var(--glass-bg)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: '0.82rem', fontWeight: 700, color: '#fff',
              border: m.role !== 'owner' ? '1px solid var(--glass-border)' : 'none',
            }}>
              {(m.userId?.name?.[0] || m.inviteEmail?.[0] || '?').toUpperCase()}
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 600, fontSize: '0.88rem' }}>{m.userId?.name || m.inviteEmail}</div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{m.userId?.email || m.inviteEmail}</div>
            </div>
            <span className={`badge ${m.role === 'owner' ? 'badge-purple' : m.role === 'admin' ? 'badge-cyan' : 'badge-green'}`} style={{ fontSize: '0.68rem' }}>
              {m.role}
            </span>
            {m.inviteStatus === 'pending' && (
              <span className="badge badge-amber" style={{ fontSize: '0.68rem' }}>Pending</span>
            )}
            {m.role !== 'owner' && (
              <>
                <select value={m.role} onChange={e => changeRole(m._id, e.target.value)}
                  style={{ background: 'var(--glass-bg)', border: '1px solid var(--glass-border)', borderRadius: 6, color: 'var(--text-secondary)', fontSize: '0.75rem', padding: '4px 8px', appearance: 'auto', cursor: 'pointer' }}>
                  {ROLES.map(r => <option key={r} value={r}>{r}</option>)}
                </select>
                <button onClick={() => removeMember(m._id)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', padding: 4 }}>
                  <Trash2 size={15} />
                </button>
              </>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
