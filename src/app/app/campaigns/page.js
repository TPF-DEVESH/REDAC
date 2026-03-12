'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { authFetch } from '@/hooks/useAuth';
import toast from 'react-hot-toast';

export default function CampaignsPage() {
  const [campaigns, setCampaigns] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    authFetch('/api/campaigns').then(r => r.json()).then(d => setCampaigns(Array.isArray(d) ? d : [])).finally(() => setLoading(false));
  }, []);

  const cancel = async (id) => {
    await authFetch(`/api/campaigns/${id}`, { method: 'DELETE' });
    setCampaigns(p => p.map(c => c._id === id ? { ...c, status: 'cancelled' } : c));
    toast.success('Campaign cancelled');
  };

  const statusBadge = (s) => <span className={`badge badge-${s}`}>● {s}</span>;

  if (loading) return <div style={{ padding: 40, color: 'var(--snow2)' }}>Loading…</div>;

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
        <h2 style={{ fontFamily: 'Instrument Serif, serif', fontSize: 26, letterSpacing: -0.5 }}>Campaigns</h2>
        <Link href="/app/generate" className="btn btn-primary">⚡ New Campaign</Link>
      </div>

      {campaigns.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '60px 20px' }}>
          <div style={{ fontSize: 44, marginBottom: 14 }}>📁</div>
          <p style={{ color: 'var(--snow2)', marginBottom: 16 }}>No campaigns yet.</p>
          <Link href="/app/generate" className="btn btn-primary">Create your first campaign</Link>
        </div>
      ) : (
        <div className="card">
          <div className="tbl-wrap">
            <table>
              <thead>
                <tr>
                  <th>Campaign</th>
                  <th>Status</th>
                  <th>Recipients</th>
                  <th>Sent</th>
                  <th>Failed</th>
                  <th>Created</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {campaigns.map(c => (
                  <tr key={c._id}>
                    <td>
                      <Link href={`/app/campaigns/${c._id}`} style={{ fontWeight: 600, color: 'var(--snow)' }}>{c.name}</Link>
                      <div style={{ fontSize: 11.5, color: 'var(--snow3)', marginTop: 2 }}>{c.templateId?.name || 'No template'}</div>
                    </td>
                    <td>{statusBadge(c.status)}</td>
                    <td>{c.totalRecipients}</td>
                    <td style={{ color: 'var(--emerald)', fontWeight: 600 }}>{c.sentCount || 0}</td>
                    <td style={{ color: c.failedCount > 0 ? 'var(--rose)' : 'var(--snow3)' }}>{c.failedCount || 0}</td>
                    <td style={{ fontSize: 12, color: 'var(--snow3)' }}>{new Date(c.createdAt).toLocaleDateString()}</td>
                    <td>
                      <div className="act-btns">
                        <Link href={`/app/campaigns/${c._id}`} className="act-btn">View</Link>
                        <a href={`/api/campaigns/${c._id}/export`} className="act-btn">↓ CSV</a>
                        {c.status !== 'cancelled' && c.status !== 'completed' && (
                          <button className="act-btn danger" onClick={() => cancel(c._id)}>Cancel</button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
