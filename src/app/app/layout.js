'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Toaster } from 'react-hot-toast';
import { useAuth } from '@/hooks/useAuth';

const NAV = [
  { href: '/app/generate',  icon: '⚡', label: 'Generate' },
  { href: '/app/dashboard', icon: '📊', label: 'Dashboard' },
  { href: '/app/campaigns', icon: '📁', label: 'Campaigns' },
  { href: '/app/templates', icon: '🖼️', label: 'Templates' },
];
const NAV_SETTINGS = [
  { href: '/app/settings',  icon: '⚙️', label: 'Account' },
  { href: '/app/upgrade',   icon: '🚀', label: 'Upgrade', freeOnly: true },
];

export default function AppLayout({ children }) {
  const { user, logout } = useAuth();
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    if (!user) router.push('/login');
  }, [user]);

  if (!user) return null;

  const isPro = user.plan === 'pro' || user.plan === 'admin';
  const remaining = Math.max(0, (user.certsLimit || 50) - (user.certsSentThisMonth || 0));

  return (
    <div className="app-shell">
      <Toaster position="bottom-right" toastOptions={{ style: { background: '#141720', color: '#edf0ff', border: '1px solid #1d2238' } }} />

      {/* ─ Sidebar ─ */}
      <aside className="sidebar">
        <div className="sb-head">
          <div className="sb-logo">Cert<em>Flow</em></div>
          <div className="sb-user">
            <div className="avatar">{(user.firstName || 'U')[0]}</div>
            <div>
              <div className="u-name">{user.firstName} {user.lastName}</div>
              <span className={`plan-pill plan-${user.plan}`}>{user.plan?.toUpperCase()}</span>
            </div>
          </div>
        </div>

        <nav className="sb-nav">
          <div className="sb-section">Main</div>
          {NAV.map(n => (
            <Link key={n.href} href={n.href} className={`nav-link ${pathname.startsWith(n.href) ? 'active' : ''}`}>
              <span>{n.icon}</span> {n.label}
            </Link>
          ))}
          <div className="sb-section">Settings</div>
          {NAV_SETTINGS.filter(n => !n.freeOnly || !isPro).map(n => (
            <Link key={n.href} href={n.href} className={`nav-link ${pathname.startsWith(n.href) ? 'active' : ''}`}>
              <span>{n.icon}</span> {n.label}
            </Link>
          ))}
          {user.plan === 'admin' && (
            <>
              <div className="sb-section">Admin</div>
              <Link href="/admin/overview" className="nav-link"><span>🛡️</span> Admin Panel</Link>
            </>
          )}
        </nav>

        <div className="sb-foot">
          {!isPro && (
            <div className="up-card">
              <h4>⚡ Go Pro</h4>
              <p>{remaining} certs left this month. Unlimited with Pro.</p>
              <Link href="/app/upgrade" className="btn btn-amber btn-sm btn-block">Upgrade →</Link>
            </div>
          )}
          <button className="btn btn-ghost btn-sm btn-block" onClick={logout}>Sign out</button>
        </div>
      </aside>

      {/* ─ Main ─ */}
      <div className="main-area">
        <header className="topbar">
          <span className="page-title">CertFlow</span>
          <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
            {!isPro && (
              <span style={{ fontSize: 12, color: 'var(--amber2)', background: 'rgba(232,148,58,0.1)', border: '1px solid rgba(232,148,58,0.2)', padding: '4px 11px', borderRadius: 8 }}>
                {remaining} certs left
              </span>
            )}
            {isPro && <span style={{ fontSize: 12, color: 'var(--emerald)', background: 'rgba(25,201,138,0.08)', padding: '4px 10px', borderRadius: 8 }}>✓ Pro</span>}
          </div>
        </header>
        <main className="content-area">{children}</main>
      </div>
    </div>
  );
}
