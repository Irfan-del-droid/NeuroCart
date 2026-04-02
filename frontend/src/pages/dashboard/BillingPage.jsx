import { useState, useEffect } from 'react';
import { CreditCard, CheckCircle, ArrowRight, Zap } from 'lucide-react';
import toast from 'react-hot-toast';
import { billingAPI } from '../../services/saasApi';

export default function BillingPage() {
  const [billing, setBilling] = useState(null);
  const [usage, setUsage] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([billingAPI.getPlan(), billingAPI.getUsage()])
      .then(([planRes, usageRes]) => {
        setBilling(planRes.data.data);
        setUsage(usageRes.data.data);
      }).catch(() => {}).finally(() => setLoading(false));
  }, []);

  const handleUpgrade = async (plan) => {
    try {
      await billingAPI.upgrade(plan);
      toast.success(`Upgraded to ${plan}!`);
      const { data } = await billingAPI.getPlan();
      setBilling(data.data);
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
  };

  if (loading) return <div style={{ display: 'flex', justifyContent: 'center', padding: 60 }}><div className="spinner" /></div>;

  const plans = [
    { id: 'free', name: 'Free', price: '$0', period: '/month', color: 'var(--text-secondary)', features: ['1 store', '500 sessions/mo', '10,000 events/mo', 'Basic fatigue scoring', 'Community support'] },
    { id: 'pro', name: 'Pro', price: '$49', period: '/month', color: 'var(--cyan)', popular: true, features: ['10 stores', '25,000 sessions/mo', '500,000 events/mo', 'Full AI recommendations', 'Custom interventions', 'Team members (5)', 'Priority support'] },
    { id: 'enterprise', name: 'Enterprise', price: 'Custom', period: '', color: 'var(--purple)', features: ['Unlimited everything', 'Custom AI model', 'SLA guarantee', 'Dedicated engineer', 'White-label option', 'Unlimited team'] },
  ];

  return (
    <div className="animate-fade-up">
      <div style={{ marginBottom: 28 }}>
        <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '1.6rem', fontWeight: 700, margin: '0 0 6px' }}>Billing & Plans</h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem', margin: 0 }}>Manage your subscription and usage</p>
      </div>

      {/* Usage Meters */}
      {usage && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 16, marginBottom: 28 }}>
          <UsageMeter label="Sessions" used={usage.usage.sessionsAnalyzed} limit={usage.limits.maxSessionsPerMonth} pct={usage.percentages.sessions} />
          <UsageMeter label="Events" used={usage.usage.eventsIngested} limit={usage.limits.maxEventsPerMonth} pct={usage.percentages.events} />
          <UsageMeter label="Stores" used={Math.round(usage.percentages.stores * usage.limits.maxStores / 100) || 0} limit={usage.limits.maxStores} pct={usage.percentages.stores} />
        </div>
      )}

      {/* Plan Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 16 }}>
        {plans.map(plan => {
          const isCurrent = billing?.currentPlan === plan.id;
          return (
            <div key={plan.id} className="card" style={{
              position: 'relative', padding: '28px 24px',
              border: plan.popular ? '1px solid rgba(0,212,255,0.3)' : undefined,
              background: plan.popular ? 'linear-gradient(135deg, rgba(0,212,255,0.04), rgba(124,58,237,0.04))' : undefined,
            }}>
              {plan.popular && (
                <div style={{ position: 'absolute', top: -10, left: '50%', transform: 'translateX(-50%)', background: 'linear-gradient(135deg, var(--cyan), var(--purple))', color: '#fff', padding: '3px 14px', borderRadius: 20, fontSize: '0.68rem', fontWeight: 700 }}>
                  RECOMMENDED
                </div>
              )}
              <div style={{ marginBottom: 20 }}>
                <div style={{ fontSize: '0.82rem', fontWeight: 600, color: plan.color, marginBottom: 6 }}>{plan.name}</div>
                <div style={{ fontFamily: 'var(--font-display)', fontSize: '2rem', fontWeight: 800 }}>
                  {plan.price}<span style={{ fontSize: '0.85rem', fontWeight: 400, color: 'var(--text-muted)' }}>{plan.period}</span>
                </div>
              </div>
              <ul style={{ listStyle: 'none', padding: 0, marginBottom: 24, display: 'flex', flexDirection: 'column', gap: 8 }}>
                {plan.features.map(f => (
                  <li key={f} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                    <CheckCircle size={14} color={plan.color} /> {f}
                  </li>
                ))}
              </ul>
              {isCurrent ? (
                <button className="btn btn-ghost" style={{ width: '100%', justifyContent: 'center' }} disabled>Current Plan</button>
              ) : (
                <button className={plan.popular ? 'btn btn-primary' : 'btn btn-ghost'} style={{ width: '100%', justifyContent: 'center' }}
                  onClick={() => handleUpgrade(plan.id)}>
                  {plan.id === 'enterprise' ? 'Contact Sales' : `Upgrade to ${plan.name}`} <ArrowRight size={14} />
                </button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function UsageMeter({ label, used, limit, pct }) {
  const isUnlimited = limit === -1;
  const color = pct > 80 ? 'var(--red)' : pct > 60 ? 'var(--amber)' : 'var(--cyan)';
  return (
    <div className="card">
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
        <span style={{ fontSize: '0.82rem', fontWeight: 600 }}>{label}</span>
        <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
          {isUnlimited ? `${(used || 0).toLocaleString()} used` : `${(used || 0).toLocaleString()} / ${limit.toLocaleString()}`}
        </span>
      </div>
      <div style={{ height: 6, borderRadius: 3, background: 'var(--glass-bg)', overflow: 'hidden' }}>
        <div style={{ height: '100%', width: `${isUnlimited ? 0 : Math.min(100, pct)}%`, background: color, borderRadius: 3, transition: 'width 0.5s ease' }} />
      </div>
    </div>
  );
}
