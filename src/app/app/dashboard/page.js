'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useAuth, authFetch } from '@/hooks/useAuth';

export default function DashboardPage() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [certs, setCerts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      authFetch('/api/users/stats').then(r => r.json()),
      authFetch('/api/certificates?limit=10').then(r => r.json()),
    ]).then(([s, c]) => {
      setStats(s);
      setCerts(Array.isArray(c) ? c : []);
    }).finally(() => setLoading(false));
  }, []);

  const resend = async (id) => {
    await authFetch(`/api/certificates/${id}/resend`, { method: 'POST' });
  };

  if (loading) return <div style={{ padding: 40, color: 'var(--snow2)', animation: 'shimmer 1.4s ease infinite' }}>Loading…</div>;

  return (
    <div>
      {/* Stat grid */}
      <div className="stat-grid">
        <div className="stat-box">
          <div className="stat-val">{Number(stats?.total_certs || 0).toLocaleString()}</div>
          <div className="stat-lbl">Total Certificates</div>
        </div>
        <div className="stat-box">
          <div className="stat-val">{stats?.delivery_rate || '—'}%</div>
          <div className="stat-lbl">Delivery Rate</div>
          <div className="stat-chg up">↑ all time</div>
        </div>
        <div className="stat-box">
          <div className="stat-val">{stats?.total_campaigns || 0}</div>
          <div className="stat-lbl">Campaigns</div>
        </div>
        <div className="stat-box">
          <div className="stat-val" style={{ color: stats?.certs_remaining === 0 ? 'var(--rose)' : 'inherit' }}>
            {user?.plan === 'pro' ? '∞' : (stats?.certs_remaining ?? '—')}
          </div>
          <div className="stat-lbl">Remaining This Month</div>
          {user?.plan === 'free' && (
            <div className="stat-chg" style={{ color: 'var(--snow3)' }}>
              {stats?.certs_sent_this_month || 0} / {stats?.certs_limit || 50} used
            </div>
          )}
        </div>
      </div>

      {/* Recent certs */}
      <div className="card">
        <div className="card-hd">
          <div className="card-title">Recent Certificates</div>
          <Link href="/app/campaigns" className="btn btn-ghost btn-sm">All campaigns →</Link>
        </div>

        {certs.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '50px 20px', color: 'var(--snow3)' }}>
            <div style={{ fontSize: 40, marginBottom: 14 }}>🎓</div>
            <p style={{ marginBottom: 16 }}>No certificates yet. Start your first campaign.</p>
            <Link href="/app/generate" className="btn btn-primary btn-sm">⚡ Generate Now</Link>
          </div>
        ) : (
          <div className="tbl-wrap">
            <table>
              <thead>
                <tr>
                  <th>Recipient</th>
                  <th>Cert ID</th>
                  <th>Course</th>
                  <th>Email</th>
                  <th>Date</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {certs.map(c => (
                  <tr key={c._id}>
                    <td style={{ fontWeight: 500 }}>{c.recipientName}</td>
                    <td><span className="cert-id">{c.certId}</span></td>
                    <td style={{ color: 'var(--snow2)', fontSize: 13 }}>{c.course || '—'}</td>
                    <td>
                      <span className={`badge badge-${c.emailStatus}`}>● {c.emailStatus}</span>
                    </td>
                    <td style={{ fontSize: 12, color: 'var(--snow3)' }}>
                      {new Date(c.createdAt).toLocaleDateString()}
                    </td>
                    <td>
                      <div className="act-btns">
                        <button className="act-btn" onClick={() => resend(c._id)}>Resend</button>
                        <a className="act-btn" href={`/api/certificates/${c._id}/download`} target="_blank" rel="noreferrer">↓ PDF</a>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
