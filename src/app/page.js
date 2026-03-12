'use client';
import Link from 'next/link';
import '../globals.css';

const FEATURES = [
  { icon: '⚡', title: 'Bulk Generation', desc: 'Upload a CSV and generate hundreds of personalized certificates in minutes.' },
  { icon: '🎯', title: 'Visual Field Placement', desc: 'Click to place name, course, date fields anywhere on your template.' },
  { icon: '📧', title: 'Automated Email Delivery', desc: 'Certificates emailed to each recipient automatically with your branding.' },
  { icon: '🔍', title: 'Public Verification', desc: 'Every certificate gets a unique ID and a public verification page.' },
  { icon: '📊', title: 'Real-time Dashboard', desc: 'Track delivery rates, failed emails, and campaign progress live.' },
  { icon: '🔒', title: 'Revocation Control', desc: 'Revoke any certificate instantly. Verifiers see the updated status.' },
  { icon: '📱', title: 'QR Codes', desc: 'Embed QR codes linking directly to the verification page. (Pro)' },
  { icon: '⏰', title: 'Scheduled Sending', desc: 'Schedule certificate campaigns to send at a specific date and time. (Pro)' },
  { icon: '🖥️', title: 'Custom SMTP', desc: 'Use your own email domain so recipients trust the sender. (Pro)' },
];

export default function Landing() {
  return (
    <>
      <nav className="nav-bar">
        <div className="nav-logo">Cert<em>Flow</em></div>
        <ul className="nav-links">
          <li><a href="#features">Features</a></li>
          <li><a href="#how-it-works">How it works</a></li>
          <li><a href="#pricing">Pricing</a></li>
        </ul>
        <div className="nav-actions">
          <Link href="/login" className="btn btn-ghost btn-sm">Sign in</Link>
          <Link href="/register" className="btn btn-primary btn-sm">Get started free</Link>
        </div>
      </nav>

      {/* HERO */}
      <section className="hero-section">
        <div className="hero-badge">✦ Trusted by 12,000+ educators &amp; organizations</div>
        <h1 className="hero-h1">
          Issue certificates<br />
          <em>at any scale</em>
        </h1>
        <p className="hero-sub">
          Upload your template, drop a CSV, and CertFlow generates, personalizes,
          and emails every certificate automatically.
        </p>
        <div className="hero-cta">
          <Link href="/register" className="btn btn-primary btn-lg">Start for free — no credit card</Link>
          <Link href="/verify" className="btn btn-ghost btn-lg">🔍 Verify a certificate</Link>
        </div>
        <div className="metrics">
          {[['2.4M+','Certificates issued'],['12K+','Organizations'],['99.2%','Delivery rate'],['< 5min','Avg generation time']].map(([n, l]) => (
            <div className="metric" key={n}><div className="metric-n">{n}</div><div className="metric-l">{l}</div></div>
          ))}
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="lp-section" id="how-it-works" style={{ borderTop: '1px solid var(--line)' }}>
        <div className="lp-head center">
          <div className="lp-label">How it works</div>
          <h2 className="lp-title">Four steps to<br />send 1,000 certificates</h2>
        </div>
        <div className="steps-row">
          {[
            ['01', '🖼️', 'Upload template', 'Upload your certificate design as PNG, JPG or PDF.'],
            ['02', '🎯', 'Place fields', 'Click where names, dates and course titles should appear.'],
            ['03', '📊', 'Upload CSV', 'Drop a spreadsheet with recipient names and emails.'],
            ['04', '⚡', 'Generate & send', 'CertFlow renders every certificate and emails them instantly.'],
          ].map(([n, icon, title, desc]) => (
            <div className="step-tile" key={n}>
              <div style={{ fontSize: 11, fontWeight: 800, letterSpacing: 2, color: 'var(--snow3)', marginBottom: 10 }}>{n}</div>
              <div style={{ fontSize: 30 }}>{icon}</div>
              <h3>{title}</h3>
              <p>{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* FEATURES */}
      <section className="lp-section" id="features" style={{ borderTop: '1px solid var(--line)' }}>
        <div className="lp-head center">
          <div className="lp-label">Features</div>
          <h2 className="lp-title">Everything you need</h2>
          <p className="lp-sub">From single certificates to campaigns of thousands — CertFlow handles it all.</p>
        </div>
        <div className="feat-grid">
          {FEATURES.map(f => (
            <div className="feat-tile" key={f.title}>
              <div style={{ fontSize: 26 }}>{f.icon}</div>
              <h3>{f.title}</h3>
              <p>{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section className="lp-section" style={{ borderTop: '1px solid var(--line)' }}>
        <div className="lp-head center">
          <div className="lp-label">Testimonials</div>
          <h2 className="lp-title">Loved by educators</h2>
        </div>
        <div className="testi-grid">
          {[
            { q: 'CertFlow cut our certificate workflow from 3 days to 20 minutes. Unreal.', name: 'Priya Sharma', role: 'Director, CodeBootcamp India', stars: 5 },
            { q: 'The verification page alone has saved us countless emails from employers asking us to confirm completion.', name: 'James Okonkwo', role: 'Head of Training, FinanceHub', stars: 5 },
            { q: 'We send 800+ certificates a month. The scheduling feature is a lifesaver for our batch-end ceremonies.', name: 'Maria Garcia', role: 'Course Manager, EduTech Solutions', stars: 5 },
          ].map(t => (
            <div className="testi-tile" key={t.name}>
              <div className="testi-stars">{'★'.repeat(t.stars)}</div>
              <p className="testi-q">"{t.q}"</p>
              <div className="testi-auth">
                <div className="avatar" style={{ width: 34, height: 34, fontSize: 14, background: 'linear-gradient(135deg,var(--blue),var(--violet))' }}>
                  {t.name[0]}
                </div>
                <div>
                  <div className="testi-nm">{t.name}</div>
                  <div className="testi-role">{t.role}</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* PRICING */}
      <section className="lp-section" id="pricing" style={{ borderTop: '1px solid var(--line)' }}>
        <div className="lp-head center">
          <div className="lp-label">Pricing</div>
          <h2 className="lp-title">Start free, scale when ready</h2>
        </div>
        <div className="price-grid">
          <div className="price-tile">
            <div className="price-n">Free</div>
            <div className="price-amt">₹0 <span>/ month</span></div>
            <ul className="price-list">
              {[['on','50 certificates / month'],['on','1 template'],['on','PDF certificates'],['on','Public verification'],['nx','QR codes'],['nx','Custom SMTP'],['nx','Scheduling'],['nx','Expiry dates'],].map(([s,l])=>(
                <li key={l} className={s}><span className={s==='on'?'ck':'nx'}>{s==='on'?'✓':'✗'}</span>{l}</li>
              ))}
            </ul>
            <Link href="/register" className="btn btn-ghost btn-block">Get started free</Link>
          </div>
          <div className="price-tile pro">
            <div className="price-n">Pro</div>
            <div className="price-amt">₹1,999 <span>/ month</span></div>
            <ul className="price-list">
              {[['on','Unlimited certificates'],['on','Unlimited templates'],['on','PDF + PNG formats'],['on','QR verification codes'],['on','Custom SMTP'],['on','Schedule campaigns'],['on','Expiry dates'],['on','Priority support'],].map(([s,l])=>(
                <li key={l} className="on"><span className="ck">✓</span>{l}</li>
              ))}
            </ul>
            <Link href="/register" className="btn btn-primary btn-block">Start Pro trial</Link>
          </div>
        </div>
      </section>

      <footer className="lp-footer">
        <div className="nav-logo" style={{ fontSize: 18 }}>Cert<em>Flow</em></div>
        <div className="footer-links">
          <Link href="/verify">Verify</Link>
          <a href="#">Privacy</a>
          <a href="#">Terms</a>
          <a href="mailto:support@certflow.app">Support</a>
        </div>
        <div style={{ fontSize: 12, color: 'var(--snow3)' }}>© {new Date().getFullYear()} CertFlow</div>
      </footer>
    </>
  );
}
