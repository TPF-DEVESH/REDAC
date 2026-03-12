'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import { useAuth, authFetch } from '@/hooks/useAuth';

export default function UpgradePage() {
  const { user, refreshUser } = useAuth();
  const router = useRouter();
  const [billing, setBilling] = useState('monthly');
  const [loading, setLoading] = useState(false);

  const price = billing === 'yearly' ? 19999 : 1999;
  const perMonth = billing === 'yearly' ? Math.round(19999 / 12) : 1999;

  const handleUpgrade = async () => {
    if (user?.plan === 'pro') return toast('You are already on Pro!');
    setLoading(true);
    try {
      const res = await authFetch('/api/payments/create-order', {
        method: 'POST', body: JSON.stringify({ billing }),
      });
      const order = await res.json();
      if (!res.ok) throw new Error(order.error);

      // Load Razorpay script
      if (!window.Razorpay) {
        await new Promise((resolve, reject) => {
          const s = document.createElement('script');
          s.src = 'https://checkout.razorpay.com/v1/checkout.js';
          s.onload = resolve; s.onerror = reject;
          document.body.appendChild(s);
        });
      }

      const rzp = new window.Razorpay({
        key: order.keyId,
        amount: order.amount,
        currency: order.currency,
        name: 'CertFlow',
        description: `Pro Plan — ${billing}`,
        order_id: order.orderId,
        handler: async (response) => {
          try {
            const vRes = await authFetch('/api/payments/verify', {
              method: 'POST',
              body: JSON.stringify({
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
                billing, amount: order.amount,
              }),
            });
            const vData = await vRes.json();
            if (!vRes.ok) throw new Error(vData.error);
            toast.success('🎉 Welcome to Pro!');
            await refreshUser();
            router.push('/app/dashboard');
          } catch (e) { toast.error(e.message); }
        },
        prefill: { email: user?.email, name: `${user?.firstName} ${user?.lastName}` },
        theme: { color: '#3d6bff' },
      });
      rzp.open();
    } catch (err) { toast.error(err.message); }
    setLoading(false);
  };

  const proFeatures = [
    ['✓','Unlimited certificates'],['✓','Unlimited templates'],
    ['✓','PDF + PNG formats'],['✓','QR verification codes'],
    ['✓','Custom SMTP (your domain)'],['✓','Schedule campaigns'],
    ['✓','Certificate expiry dates'],['✓','Priority support'],
  ];

  return (
    <div style={{ maxWidth: 620, margin: '0 auto' }}>
      <h2 style={{ fontFamily: 'Instrument Serif, serif', fontSize: 32, letterSpacing: -1, marginBottom: 8 }}>
        Upgrade to Pro
      </h2>
      <p style={{ color: 'var(--snow2)', marginBottom: 30, fontSize: 15 }}>
        Remove limits and unlock all features for your team.
      </p>

      {/* Billing toggle */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 28, background: 'var(--surface)', border: '1px solid var(--line)', borderRadius: 11, padding: 4, width: 'fit-content' }}>
        {['monthly','yearly'].map(b => (
          <button key={b} onClick={() => setBilling(b)}
            style={{
              padding: '8px 20px', borderRadius: 8, border: 'none', cursor: 'pointer',
              background: billing === b ? 'var(--surface3)' : 'transparent',
              color: billing === b ? 'var(--snow)' : 'var(--snow2)',
              fontFamily: 'Geist, sans-serif', fontWeight: 600, fontSize: 13.5,
              transition: 'all .18s',
            }}>
            {b.charAt(0).toUpperCase() + b.slice(1)}
            {b === 'yearly' && <span style={{ marginLeft: 6, fontSize: 11, color: 'var(--emerald)', fontWeight: 700 }}>Save 17%</span>}
          </button>
        ))}
      </div>

      {/* Price card */}
      <div className="card" style={{ border: '1px solid var(--blue)', background: 'linear-gradient(140deg, rgba(61,107,255,0.08), var(--surface))', marginBottom: 20 }}>
        <div style={{ display: 'flex', alignItems: 'flex-end', gap: 10, marginBottom: 6 }}>
          <span style={{ fontFamily: 'Instrument Serif, serif', fontSize: 52, letterSpacing: -3 }}>₹{perMonth.toLocaleString()}</span>
          <span style={{ color: 'var(--snow2)', marginBottom: 12, fontSize: 15 }}>/ month{billing === 'yearly' ? ', billed annually' : ''}</span>
        </div>
        {billing === 'yearly' && (
          <div style={{ fontSize: 12, color: 'var(--emerald)', marginBottom: 16 }}>You save ₹{(1999 * 12 - 19999).toLocaleString()} per year</div>
        )}
        <ul style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px 16px', listStyle: 'none', marginBottom: 24 }}>
          {proFeatures.map(([icon, text]) => (
            <li key={text} style={{ fontSize: 13.5, display: 'flex', gap: 7, alignItems: 'center' }}>
              <span style={{ color: 'var(--emerald)', fontWeight: 700 }}>{icon}</span>{text}
            </li>
          ))}
        </ul>
        <button
          className="btn btn-primary btn-block btn-lg"
          onClick={handleUpgrade}
          disabled={loading || user?.plan === 'pro'}
          style={{ fontSize: 16, fontWeight: 700 }}>
          {loading ? 'Opening payment…' : user?.plan === 'pro' ? '✓ Already on Pro' : `Pay ₹${price.toLocaleString()} — Upgrade Now`}
        </button>
        <p style={{ textAlign: 'center', fontSize: 12, color: 'var(--snow3)', marginTop: 12 }}>
          Secured by Razorpay · Cancel anytime · Instant activation
        </p>
      </div>

      {/* Compare */}
      <div className="card">
        <div className="card-title" style={{ marginBottom: 14 }}>Free vs Pro</div>
        <table>
          <thead>
            <tr>
              <th style={{ width: '60%' }}>Feature</th>
              <th>Free</th>
              <th>Pro</th>
            </tr>
          </thead>
          <tbody>
            {[
              ['Certificates / month','50','Unlimited'],
              ['Templates','1','Unlimited'],
              ['QR codes','✗','✓'],
              ['Custom SMTP','✗','✓'],
              ['Schedule sends','✗','✓'],
              ['Expiry dates','✗','✓'],
              ['PDF + PNG','PDF only','Both'],
            ].map(([feat, free, pro]) => (
              <tr key={feat}>
                <td style={{ fontWeight: 500 }}>{feat}</td>
                <td style={{ color: free === '✗' ? 'var(--rose)' : 'var(--snow2)' }}>{free}</td>
                <td style={{ color: 'var(--emerald)', fontWeight: 600 }}>{pro}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
