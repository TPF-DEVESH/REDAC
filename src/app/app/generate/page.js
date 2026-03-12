'use client';
import { useState, useEffect, useCallback, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { useDropzone } from 'react-dropzone';
import Papa from 'papaparse';
import toast from 'react-hot-toast';
import { useAuth, authFetch } from '@/hooks/useAuth';

const FIELDS = [
  { key: 'name',    label: '👤 Name',    color: '#3d6bff' },
  { key: 'course',  label: '📚 Course',  color: '#8b6ef0' },
  { key: 'date',    label: '📅 Date',    color: '#19c98a' },
  { key: 'cert_id', label: '🔑 Cert ID', color: '#e8943a' },
  { key: 'score',   label: '🏅 Score',   color: '#e85555' },
];

export default function GeneratePage() {
  const { user } = useAuth();
  const router = useRouter();
  const isPro = user?.plan === 'pro' || user?.plan === 'admin';

  const [userTemplates, setUserTemplates]   = useState([]);
  const [selectedTplId, setSelectedTplId]   = useState('');
  const [previewUrl, setPreviewUrl]         = useState('');
  const [csvFile, setCsvFile]               = useState(null);
  const [csvPreview, setCsvPreview]         = useState([]);
  const [fieldPos, setFieldPos]             = useState({});
  const [activeField, setActiveField]       = useState(null);
  const [uploading, setUploading]           = useState(false);
  const [generating, setGenerating]         = useState(false);
  const [form, setForm] = useState({
    name: '', certFormat: 'pdf', certPrefix: 'CF',
    issueDate: new Date().toISOString().split('T')[0],
    expiryDate: '', scheduledAt: '',
    fromName: 'CertFlow', fromEmail: '',
    emailSubject: '🎓 Your Certificate — {{course}}',
    emailBody: `Dear {{name}},\n\nCongratulations on completing {{course}}!\n\nYour certificate is attached.\nCertificate ID: {{cert_id}}\n\nVerify: ${typeof window !== 'undefined' ? window.location.origin : ''}/verify/{{cert_id}}\n\nBest regards,\nCertFlow`,
    includeQR: false,
    smtpHost: '', smtpPort: '587', smtpUser: '', smtpPass: '', smtpEncryption: 'tls',
  });

  useEffect(() => {
    authFetch('/api/templates').then(r => r.json()).then(t => setUserTemplates(Array.isArray(t) ? t : []));
  }, []);

  // Template drop
  const onTplDrop = useCallback(async (files) => {
    const file = files[0]; if (!file) return;
    setUploading(true);
    const url = URL.createObjectURL(file);
    setPreviewUrl(url);
    setFieldPos({});
    try {
      const fd = new FormData();
      fd.append('template', file);
      fd.append('name', file.name.replace(/\.[^.]+$/, ''));
      const res = await authFetch('/api/templates', { method: 'POST', body: fd, isFormData: true });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setSelectedTplId(data._id);
      setUserTemplates(p => [data, ...p]);
      if (data.fieldPositions && Object.keys(data.fieldPositions).length > 0) setFieldPos(data.fieldPositions);
      toast.success('Template uploaded!');
    } catch (err) { toast.error(err.message); }
    setUploading(false);
  }, []);

  // CSV drop
  const onCsvDrop = useCallback((files) => {
    const file = files[0]; if (!file) return;
    setCsvFile(file);
    Papa.parse(file, {
      header: true, preview: 5,
      complete: r => setCsvPreview(r.data),
      error: () => toast.error('Could not parse CSV'),
    });
    toast.success(`Loaded: ${file.name}`);
  }, []);

  const { getRootProps: tplProps, getInputProps: tplInput, isDragActive: tplDrag } = useDropzone({ onDrop: onTplDrop, accept: { 'image/*': [], 'application/pdf': [] }, maxFiles: 1 });
  const { getRootProps: csvProps, getInputProps: csvInput, isDragActive: csvDrag } = useDropzone({ onDrop: onCsvDrop, accept: { 'text/csv': [], 'application/vnd.ms-excel': [], 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': [] }, maxFiles: 1 });

  const handleCanvasClick = (e) => {
    if (!activeField) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    const updated = { ...fieldPos, [activeField]: { x, y } };
    setFieldPos(updated);
    setActiveField(null);
    if (selectedTplId) {
      authFetch(`/api/templates/${selectedTplId}/fields`, { method: 'PUT', body: JSON.stringify({ field_positions: updated }) }).catch(() => {});
    }
    toast.success(`{{${activeField}}} placed`);
  };

  const handleGenerate = async () => {
    if (!selectedTplId) return toast.error('Upload or select a template first');
    if (!csvFile) return toast.error('Upload a CSV file with recipients');
    if (!form.name.trim()) return toast.error('Enter a campaign name');
    if (Object.keys(fieldPos).length === 0) return toast.error('Place at least one field on the template');
    setGenerating(true);
    try {
      const fd = new FormData();
      fd.append('csv_file', csvFile);
      fd.append('template_id', selectedTplId);
      fd.append('field_positions', JSON.stringify(fieldPos));
      Object.entries(form).forEach(([k, v]) => { if (v !== '' && v !== null && v !== undefined) fd.append(k, String(v)); });
      const res = await authFetch('/api/campaigns', { method: 'POST', body: fd, isFormData: true });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      toast.success(`🎉 Campaign started — generating ${data.recipientCount} certificates!`);
      router.push(`/app/campaigns/${data._id}`);
    } catch (err) { toast.error(err.message); }
    setGenerating(false);
  };

  const f = (k) => (e) => setForm(p => ({ ...p, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }));

  const remaining = Math.max(0, (user?.certsLimit || 50) - (user?.certsSentThisMonth || 0));

  return (
    <div className="stack">
      {!isPro && (
        <div className="alert alert-warn">
          ⚠️ Free plan: <strong>{remaining} certificates remaining</strong> this month.
          <a href="/app/upgrade" style={{ marginLeft: 10, fontWeight: 700, color: 'var(--amber2)' }}>Upgrade →</a>
        </div>
      )}

      {/* Step 1: Upload */}
      <div className="card">
        <div className="step-hd"><div className="step-n">1</div><h3>Upload Files</h3></div>
        <div className="input-row" style={{ gap: 20 }}>
          <div>
            <label className="label" style={{ marginBottom: 8 }}>Certificate Template</label>
            {previewUrl ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                <img src={previewUrl} alt="tpl" style={{ width: '100%', maxHeight: 200, objectFit: 'contain', borderRadius: 9, border: '1px solid var(--line)', background: 'var(--surface2)' }} />
                <button className="btn btn-ghost btn-sm" onClick={() => { setPreviewUrl(''); setSelectedTplId(''); setFieldPos({}); }}>🗑 Remove</button>
              </div>
            ) : (
              <div {...tplProps()} className={`upload-zone ${tplDrag ? 'drag' : ''} ${uploading ? 'loading' : ''}`}>
                <input {...tplInput()} />
                <div className="upload-icon">{uploading ? '⏳' : '🖼️'}</div>
                <div className="upload-title">{uploading ? 'Uploading…' : 'Drop template here'}</div>
                <div className="upload-hint">PNG, JPG, PDF · drag & drop or click</div>
              </div>
            )}
            {userTemplates.length > 0 && (
              <div style={{ marginTop: 10 }}>
                <label className="label">Or pick a saved template</label>
                <select className="input" value={selectedTplId} onChange={e => {
                  const t = userTemplates.find(x => x._id === e.target.value);
                  if (t) {
                    setSelectedTplId(t._id);
                    setPreviewUrl(`/uploads/templates/${t.userId}/${t.filePath?.split('/').pop()}`);
                    setFieldPos(t.fieldPositions ? Object.fromEntries(Object.entries(t.fieldPositions)) : {});
                  }
                }}>
                  <option value="">— Select —</option>
                  {userTemplates.map(t => <option key={t._id} value={t._id}>{t.name}</option>)}
                </select>
              </div>
            )}
          </div>
          <div>
            <label className="label" style={{ marginBottom: 8 }}>Recipients CSV / Excel</label>
            <div {...csvProps()} className={`upload-zone ${csvDrag ? 'drag' : ''} ${csvFile ? 'done' : ''}`}>
              <input {...csvInput()} />
              <div className="upload-icon">{csvFile ? '✅' : '📊'}</div>
              <div className="upload-title">{csvFile ? csvFile.name : 'Drop CSV / Excel here'}</div>
              <div className="upload-hint">Columns: name, email, course, score</div>
            </div>
            {csvPreview.length > 0 && (
              <div style={{ marginTop: 10, background: 'var(--surface2)', border: '1px solid var(--line)', borderRadius: 9, padding: 12, overflowX: 'auto' }}>
                <div className="label" style={{ marginBottom: 6 }}>Preview ({csvPreview.length} rows shown)</div>
                <table style={{ fontSize: 11.5 }}>
                  <thead><tr>{Object.keys(csvPreview[0]).map(k => <th key={k} style={{ padding: '4px 8px' }}>{k}</th>)}</tr></thead>
                  <tbody>{csvPreview.slice(0,3).map((row, i) => (
                    <tr key={i}>{Object.values(row).map((v,j) => <td key={j} style={{ padding: '4px 8px' }}>{String(v).slice(0, 24)}</td>)}</tr>
                  ))}</tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Step 2: Field Placement */}
      {previewUrl && (
        <div className="card">
          <div className="step-hd"><div className="step-n">2</div><h3>Place Fields on Template</h3></div>
          <p style={{ fontSize: 13, color: 'var(--snow2)', marginBottom: 14 }}>
            Select a field, then click where it should appear on the certificate.
            {activeField && <strong style={{ color: 'var(--amber2)' }}> Placing: {`{{${activeField}}}`} — click on template</strong>}
          </p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 14 }}>
            {FIELDS.map(f => (
              <button key={f.key}
                className="act-btn"
                style={activeField === f.key ? { borderColor: f.color, color: f.color, background: f.color + '18' } : {}}
                onClick={() => setActiveField(activeField === f.key ? null : f.key)}>
                {f.label}
                {fieldPos[f.key] && <span style={{ marginLeft: 5, color: 'var(--emerald)', fontSize: 10 }}>✓</span>}
              </button>
            ))}
            <button className="act-btn danger" onClick={() => setFieldPos({})}>🗑 Clear all</button>
          </div>
          <div className="canvas-stage" style={{ cursor: activeField ? 'crosshair' : 'default' }} onClick={handleCanvasClick}>
            <img src={previewUrl} alt="template" style={{ width: '100%', display: 'block', borderRadius: 9 }} />
            {Object.entries(fieldPos).map(([key, pos]) => {
              const fd = FIELDS.find(f => f.key === key);
              return (
                <div key={key} className="f-marker" style={{ left: `${pos.x}%`, top: `${pos.y}%`, background: fd?.color || 'var(--blue)' }}>
                  {`{{${key}}}`}
                  <button style={{ background: 'none', border: 'none', color: '#fff', cursor: 'pointer', fontSize: 10, padding: 0 }}
                    onClick={e => { e.stopPropagation(); setFieldPos(p => { const n = {...p}; delete n[key]; return n; }); }}>✕</button>
                </div>
              );
            })}
          </div>
          <div style={{ fontSize: 12, color: 'var(--snow3)', marginTop: 8 }}>
            Placed: {Object.keys(fieldPos).length > 0 ? Object.keys(fieldPos).map(k=>`{{${k}}}`).join(', ') : 'None yet'}
          </div>
        </div>
      )}

      {/* Step 3: Campaign settings */}
      <div className="card">
        <div className="step-hd"><div className="step-n">3</div><h3>Campaign Settings</h3></div>
        <div className="input-row">
          <div className="form-group">
            <label className="label">Campaign Name *</label>
            <input className="input" value={form.name} onChange={f('name')} placeholder="React Bootcamp July 2025" />
          </div>
          <div className="form-group">
            <label className="label">Certificate Format</label>
            <select className="input" value={form.certFormat} onChange={f('certFormat')}>
              <option value="pdf">PDF</option>
              <option value="png">PNG</option>
              <option value="both" disabled={!isPro}>PDF + PNG {!isPro ? '(Pro)' : ''}</option>
            </select>
          </div>
          <div className="form-group">
            <label className="label">Issue Date</label>
            <input className="input" type="date" value={form.issueDate} onChange={f('issueDate')} />
          </div>
          <div className="form-group">
            <label className="label">Cert ID Prefix</label>
            <input className="input" value={form.certPrefix} onChange={f('certPrefix')} placeholder="CF" maxLength={10} />
          </div>
        </div>

        <div className={`pro-box ${!isPro ? '' : ''}`}>
          <div className="pro-box-title">⚡ Pro Features</div>
          <div className="input-row">
            <div className="form-group">
              <label className="label">Expiry Date</label>
              <input className="input" type="date" disabled={!isPro} value={form.expiryDate} onChange={f('expiryDate')} />
            </div>
            <div className="form-group">
              <label className="label">Schedule At (optional)</label>
              <input className="input" type="datetime-local" disabled={!isPro} value={form.scheduledAt} onChange={f('scheduledAt')} />
            </div>
          </div>
          <div className="toggle-row">
            <span className="toggle-lbl">Include QR code on certificate</span>
            <button className={`tog ${form.includeQR ? 'on' : ''}`} disabled={!isPro}
              onClick={() => isPro && setForm(p => ({...p, includeQR: !p.includeQR}))} />
          </div>
          {!isPro && <div className="pro-lock">🔒 <a href="/app/upgrade" style={{ color: 'var(--amber2)' }}>Upgrade to Pro</a> for expiry dates, scheduling, and QR codes.</div>}
        </div>
      </div>

      {/* Step 4: Email */}
      <div className="card">
        <div className="step-hd"><div className="step-n">4</div><h3>Email Settings</h3></div>
        <div className="input-row">
          <div className="form-group">
            <label className="label">From Name</label>
            <input className="input" value={form.fromName} onChange={f('fromName')} />
          </div>
          <div className="form-group">
            <label className="label">From Email {!isPro && <span style={{ color: 'var(--snow3)', fontSize: 11 }}>(global SMTP on Free)</span>}</label>
            <input className="input" value={form.fromEmail} onChange={f('fromEmail')} readOnly={!isPro} placeholder={!isPro ? 'Uses global SMTP' : 'you@yourdomain.com'} />
          </div>
          <div className="form-group" style={{ gridColumn: '1/-1' }}>
            <label className="label">Subject line</label>
            <input className="input" value={form.emailSubject} onChange={f('emailSubject')} />
          </div>
          <div className="form-group" style={{ gridColumn: '1/-1' }}>
            <label className="label">Email body — use {`{{name}}`}, {`{{course}}`}, {`{{cert_id}}`}, {`{{verify_url}}`}</label>
            <textarea className="input" rows={6} value={form.emailBody} onChange={f('emailBody')} />
          </div>
        </div>
        {isPro && (
          <div className="pro-box">
            <div className="pro-box-title">Custom SMTP (optional — overrides global)</div>
            <div className="input-row">
              <div className="form-group"><label className="label">SMTP Host</label><input className="input" value={form.smtpHost} onChange={f('smtpHost')} placeholder="smtp.yourdomain.com" /></div>
              <div className="form-group"><label className="label">Port</label><input className="input" value={form.smtpPort} onChange={f('smtpPort')} /></div>
              <div className="form-group"><label className="label">Username</label><input className="input" value={form.smtpUser} onChange={f('smtpUser')} /></div>
              <div className="form-group"><label className="label">Password</label><input className="input" type="password" value={form.smtpPass} onChange={f('smtpPass')} /></div>
            </div>
          </div>
        )}
      </div>

      {/* Step 5: Generate */}
      <div className="card">
        <div className="step-hd"><div className="step-n">5</div><h3>Generate &amp; Send</h3></div>
        {csvPreview.length > 0 && (
          <div className="alert alert-info" style={{ marginBottom: 14 }}>
            Ready to generate certificates for <strong>{csvFile?.name}</strong>. Confirm field positions above before sending.
          </div>
        )}
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <button className="btn btn-primary btn-lg" onClick={handleGenerate} disabled={generating}>
            {generating ? '⏳ Starting campaign…' : '⚡ Generate & Send All Certificates'}
          </button>
        </div>
        {generating && (
          <div style={{ marginTop: 14 }}>
            <div style={{ fontSize: 13, color: 'var(--snow2)', marginBottom: 8 }}>Starting campaign — you'll be redirected to track progress…</div>
            <div className="prog-track"><div className="prog-fill" style={{ width: '40%', animation: 'shimmer 1.4s ease infinite' }} /></div>
          </div>
        )}
      </div>
    </div>
  );
}
