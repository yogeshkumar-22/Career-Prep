import React, { useEffect, useState, useCallback } from 'react';
import { Shield, CheckCircle2, XCircle, Building2, BookOpen, Settings, Flag } from 'lucide-react';
import { apiFetch } from '../../api/client';
import AdminTechDocsTab from './AdminTechDocsTab';

export default function AdminDashboardView({ user, onToast }) {
  const [tab, setTab] = useState('overview'); // overview | companies | moderation | tech | policy
  const [overview, setOverview] = useState(null);
  const [pendingExps, setPendingExps] = useState([]);
  const [reports, setReports] = useState([]);
  const [error, setError] = useState(null);

  // Forms
  const [compForm, setCompForm] = useState({ name: '', industry: 'Technology', tier: 'Campus Recruiter', minCgpa: '', eligibleBranches: 'CSE, CSIT, ECE', requiredSkills: 'dsa, sql, git', officialWebsite: '', sourceLabel: 'Official T&P Notice' });
  const [techForm, setTechForm] = useState({ name: '', category: '', badge: 'NEW', summary: '' });
  const [policyForm, setPolicyForm] = useState({ allowedExtensions: 'pdf, docx, txt', maxFileSizeMb: 5, retentionDays: 180, aiFeedbackEnabled: false });

  const isPrivileged = user && (user.roles.includes('admin') || user.roles.includes('moderator'));
  const isAdmin = user && user.roles.includes('admin');

  const loadAll = useCallback(async () => {
    if (!isPrivileged) return;
    try {
      setError(null);
      const [ov, ex, rep] = await Promise.all([
        apiFetch('/admin/overview'),
        apiFetch('/admin/experiences?status=PENDING'),
        apiFetch('/admin/reports'),
      ]);
      setOverview(ov);
      setPendingExps(ex.experiences || []);
      setReports(rep.reports || []);
      if (ov.resumePolicy) {
        setPolicyForm({
          allowedExtensions: (ov.resumePolicy.allowedExtensions || ['pdf', 'docx', 'txt']).join(', '),
          maxFileSizeMb: ov.resumePolicy.maxFileSizeMb || 5,
          retentionDays: ov.resumePolicy.retentionDays || 180,
          aiFeedbackEnabled: Boolean(ov.resumePolicy.aiFeedbackEnabled),
        });
      }
    } catch (err) {
      setError(err.message);
    }
  }, [isPrivileged]);

  useEffect(() => { loadAll(); }, [loadAll]);

  if (!isPrivileged) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <div className="ed-card p-8 space-y-2">
          <Shield className="mx-auto h-10 w-10 text-rose-500" />
          <h1 className="text-xl font-bold text-[var(--ed-text)]">Admin / Moderator Access Required</h1>
          <p className="text-sm text-[var(--ed-text-secondary)]">Sign in with an authorized administrator or moderator account to access management tools.</p>
        </div>
      </div>
    );
  }

  const handleModerate = async (id, moderationStatus, isVerified = false) => {
    try {
      await apiFetch(`/admin/experiences/${id}`, { method: 'PATCH', body: { moderationStatus, isVerified } });
      onToast(`Experience ${moderationStatus.toLowerCase()}`);
      loadAll();
    } catch (err) {
      onToast(err.message);
    }
  };

  const handleReportStatus = async (id, status) => {
    try {
      await apiFetch(`/admin/reports/${id}`, { method: 'PATCH', body: { status } });
      onToast(`Report marked ${status}`);
      loadAll();
    } catch (err) {
      onToast(err.message);
    }
  };

  const handleCreateCompany = async (e) => {
    e.preventDefault();
    try {
      await apiFetch('/admin/companies', {
        method: 'POST',
        body: {
          ...compForm,
          minCgpa: compForm.minCgpa === '' ? null : Number(compForm.minCgpa),
          eligibleBranches: compForm.eligibleBranches.split(',').map((s) => s.trim()).filter(Boolean),
          requiredSkills: compForm.requiredSkills.split(',').map((s) => s.trim()).filter(Boolean),
          verificationStatus: 'VERIFIED_OFFICIAL',
        },
      });
      onToast(`Added company: ${compForm.name}`);
      setCompForm({ name: '', industry: 'Technology', tier: 'Campus Recruiter', minCgpa: '', eligibleBranches: 'CSE, CSIT, ECE', requiredSkills: 'dsa, sql, git', officialWebsite: '', sourceLabel: 'Official T&P Notice' });
      loadAll();
    } catch (err) {
      onToast(err.message);
    }
  };

  const handleCreateTech = async (e) => {
    e.preventDefault();
    try {
      await apiFetch('/admin/technologies', { method: 'POST', body: techForm });
      onToast(`Created Tech Doc category: ${techForm.name}`);
      setTechForm({ name: '', category: '', badge: 'NEW', summary: '' });
      loadAll();
    } catch (err) {
      onToast(err.message);
    }
  };

  const handleSavePolicy = async (e) => {
    e.preventDefault();
    try {
      await apiFetch('/admin/resume-policy', {
        method: 'PUT',
        body: {
          allowedExtensions: policyForm.allowedExtensions.split(',').map((s) => s.trim()).filter(Boolean),
          maxFileSizeMb: Number(policyForm.maxFileSizeMb),
          retentionDays: Number(policyForm.retentionDays),
          aiFeedbackEnabled: policyForm.aiFeedbackEnabled,
        },
      });
      onToast('Resume policy saved');
      loadAll();
    } catch (err) {
      onToast(err.message);
    }
  };

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-6 sm:px-6 space-y-6">
      <section className="ed-card p-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="ed-eyebrow text-[var(--ed-green)]">MODULE 7 // ADMIN &amp; MODERATION DASHBOARD</div>
          <h1 className="mt-1 text-2xl font-bold text-[var(--ed-text)]">Platform Management Console</h1>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {[
            { id: 'overview', label: 'Overview & Audit' },
            { id: 'techdocs', label: 'Tech Docs CMS' },
            { id: 'moderation', label: `Moderation (${pendingExps.length})` },
            ...(isAdmin ? [
              { id: 'companies', label: 'Add Company' },
              { id: 'tech', label: 'Tech Categories' },
              { id: 'policy', label: 'Resume Policy' },
            ] : []),
          ].map((t) => (
            <button key={t.id} type="button" onClick={() => setTab(t.id)} className={`cursor-pointer rounded-[6px] px-3 py-1.5 font-mono text-[11.5px] font-bold ${tab === t.id ? 'bg-[var(--ed-green)] text-white' : 'border border-[var(--ed-border)] bg-[var(--ed-bg)] text-[var(--ed-text-secondary)]'}`}>
              {t.label}
            </button>
          ))}
        </div>
      </section>

      {error && <div className="ed-card border-rose-500/40 bg-rose-500/10 p-4 text-sm text-rose-500">{error}</div>}

      {tab === 'techdocs' && <AdminTechDocsTab isAdmin={isAdmin} onToast={onToast} />}

      {tab === 'overview' && overview && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            {Object.entries(overview.counts).map(([k, v]) => (
              <div key={k} className="ed-card p-4">
                <div className="font-mono text-[10.5px] font-bold text-[var(--ed-text-muted)] uppercase">{k}</div>
                <div className="mt-1 ed-stat text-2xl text-[var(--ed-green)]">{v}</div>
              </div>
            ))}
          </div>
          <section className="ed-card p-5">
            <div className="ed-eyebrow text-[var(--ed-green)]">RECENT AUDIT LOGS</div>
            <div className="mt-3 overflow-x-auto">
              <table className="w-full min-w-[600px] text-left font-mono text-[11.5px]">
                <thead className="border-b border-[var(--ed-border)] text-[var(--ed-text-muted)]">
                  <tr><th className="py-2">Time</th><th>Actor</th><th>Action</th><th>Entity</th></tr>
                </thead>
                <tbody className="divide-y divide-[var(--ed-border)]">
                  {overview.recentAuditLogs.map((l) => (
                    <tr key={l.id}>
                      <td className="py-2 pr-3">{l.created_at}</td>
                      <td className="pr-3">{l.actor_email || 'system'}</td>
                      <td className="pr-3 font-bold text-[var(--ed-green)]">{l.action}</td>
                      <td>{l.entity_type}:{l.entity_id || '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}

      {tab === 'moderation' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <section className="ed-card p-5 space-y-3">
            <h2 className="font-bold text-[var(--ed-text)]">Pending Student Experiences ({pendingExps.length})</h2>
            {pendingExps.length === 0 ? <p className="text-sm text-[var(--ed-text-muted)]">Queue is clear!</p> : pendingExps.map((exp) => (
              <div key={exp.id} className="rounded border border-[var(--ed-border)] bg-[var(--ed-bg)] p-4 space-y-2">
                <div className="font-bold text-[14px]">{exp.company_name} — {exp.role_offered} ({exp.placement_year})</div>
                <div className="text-[12.5px] text-[var(--ed-text-secondary)]">{exp.overall_experience}</div>
                <div className="flex flex-wrap gap-2">
                  <button type="button" onClick={() => handleModerate(exp.id, 'APPROVED', true)} className="inline-flex cursor-pointer items-center gap-1 rounded bg-[var(--ed-green)] px-3 py-1 font-mono text-[11px] font-bold text-white"><CheckCircle2 className="h-3 w-3" /> Approve &amp; Verify</button>
                  <button type="button" onClick={() => handleModerate(exp.id, 'APPROVED', false)} className="cursor-pointer rounded border border-[var(--ed-green)] px-3 py-1 font-mono text-[11px] font-bold text-[var(--ed-green)]">Approve (Unverified)</button>
                  <button type="button" onClick={() => handleModerate(exp.id, 'REJECTED', false)} className="inline-flex cursor-pointer items-center gap-1 rounded bg-rose-600 px-3 py-1 font-mono text-[11px] font-bold text-white"><XCircle className="h-3 w-3" /> Reject</button>
                </div>
              </div>
            ))}
          </section>

          <section className="ed-card p-5 space-y-3">
            <h2 className="flex items-center gap-2 font-bold text-[var(--ed-text)]"><Flag className="h-4 w-4 text-rose-500" /> Content Reports ({reports.length})</h2>
            {reports.length === 0 ? <p className="text-sm text-[var(--ed-text-muted)]">No reports submitted.</p> : reports.map((r) => (
              <div key={r.id} className="rounded border border-[var(--ed-border)] bg-[var(--ed-bg)] p-3 text-[12.5px] space-y-2">
                <div className="flex justify-between font-mono text-[11px]"><span>{r.entity_type}:{r.entity_id}</span><span className="font-bold">{r.status}</span></div>
                <div>{r.reason}</div>
                {r.status === 'OPEN' && (
                  <div className="flex gap-2">
                    <button type="button" onClick={() => handleReportStatus(r.id, 'RESOLVED')} className="cursor-pointer rounded bg-[var(--ed-green)] px-2.5 py-1 font-mono text-[10.5px] font-bold text-white">Resolve</button>
                    <button type="button" onClick={() => handleReportStatus(r.id, 'DISMISSED')} className="cursor-pointer rounded border border-[var(--ed-border)] px-2.5 py-1 font-mono text-[10.5px]">Dismiss</button>
                  </div>
                )}
              </div>
            ))}
          </section>
        </div>
      )}

      {tab === 'companies' && isAdmin && (
        <form onSubmit={handleCreateCompany} className="ed-card max-w-2xl p-6 space-y-3">
          <div className="flex items-center gap-2 font-bold text-lg"><Building2 className="h-5 w-5 text-[var(--ed-green)]" /> Add Verified Company</div>
          <input required value={compForm.name} onChange={(e) => setCompForm({ ...compForm, name: e.target.value })} placeholder="Company Name" className="h-9 w-full rounded border border-[var(--ed-border)] bg-[var(--ed-bg)] px-3 text-[13px]" />
          <div className="grid grid-cols-2 gap-3">
            <input value={compForm.industry} onChange={(e) => setCompForm({ ...compForm, industry: e.target.value })} placeholder="Industry" className="h-9 rounded border border-[var(--ed-border)] bg-[var(--ed-bg)] px-3 text-[13px]" />
            <input value={compForm.minCgpa} type="number" step="0.1" min="0" max="10" onChange={(e) => setCompForm({ ...compForm, minCgpa: e.target.value })} placeholder="Min CGPA (optional)" className="h-9 rounded border border-[var(--ed-border)] bg-[var(--ed-bg)] px-3 text-[13px]" />
          </div>
          <input value={compForm.eligibleBranches} onChange={(e) => setCompForm({ ...compForm, eligibleBranches: e.target.value })} placeholder="Eligible Branches (comma-separated)" className="h-9 w-full rounded border border-[var(--ed-border)] bg-[var(--ed-bg)] px-3 text-[13px]" />
          <input value={compForm.requiredSkills} onChange={(e) => setCompForm({ ...compForm, requiredSkills: e.target.value })} placeholder="Required Skills (comma-separated)" className="h-9 w-full rounded border border-[var(--ed-border)] bg-[var(--ed-bg)] px-3 text-[13px]" />
          <input value={compForm.officialWebsite} onChange={(e) => setCompForm({ ...compForm, officialWebsite: e.target.value })} placeholder="https://official-website.com" className="h-9 w-full rounded border border-[var(--ed-border)] bg-[var(--ed-bg)] px-3 text-[13px]" />
          <input value={compForm.sourceLabel} onChange={(e) => setCompForm({ ...compForm, sourceLabel: e.target.value })} placeholder="Source of verification" className="h-9 w-full rounded border border-[var(--ed-border)] bg-[var(--ed-bg)] px-3 text-[13px]" />
          <button type="submit" className="cursor-pointer rounded bg-[var(--ed-green)] px-5 py-2 font-mono text-xs font-bold text-white">Create Company</button>
        </form>
      )}

      {tab === 'tech' && isAdmin && (
        <form onSubmit={handleCreateTech} className="ed-card max-w-xl p-6 space-y-3">
          <div className="flex items-center gap-2 font-bold text-lg"><BookOpen className="h-5 w-5 text-[var(--ed-green)]" /> Add Tech Docs Category</div>
          <input required value={techForm.name} onChange={(e) => setTechForm({ ...techForm, name: e.target.value })} placeholder="Technology Name (e.g., Rust)" className="h-9 w-full rounded border border-[var(--ed-border)] bg-[var(--ed-bg)] px-3 text-[13px]" />
          <input required value={techForm.category} onChange={(e) => setTechForm({ ...techForm, category: e.target.value })} placeholder="Category Label" className="h-9 w-full rounded border border-[var(--ed-border)] bg-[var(--ed-bg)] px-3 text-[13px]" />
          <textarea value={techForm.summary} onChange={(e) => setTechForm({ ...techForm, summary: e.target.value })} placeholder="Summary..." className="w-full rounded border border-[var(--ed-border)] bg-[var(--ed-bg)] p-2.5 text-[13px]" />
          <button type="submit" className="cursor-pointer rounded bg-[var(--ed-green)] px-5 py-2 font-mono text-xs font-bold text-white">Add Category</button>
        </form>
      )}

      {tab === 'policy' && isAdmin && (
        <form onSubmit={handleSavePolicy} className="ed-card max-w-xl p-6 space-y-3">
          <div className="flex items-center gap-2 font-bold text-lg"><Settings className="h-5 w-5 text-[var(--ed-green)]" /> Resume Upload &amp; Retention Policy</div>
          <div>
            <label className="block font-mono text-[11px] font-bold text-[var(--ed-text-muted)]">ALLOWED EXTENSIONS</label>
            <input value={policyForm.allowedExtensions} onChange={(e) => setPolicyForm({ ...policyForm, allowedExtensions: e.target.value })} className="mt-1 h-9 w-full rounded border border-[var(--ed-border)] bg-[var(--ed-bg)] px-3 text-[13px]" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-mono text-[11px] font-bold text-[var(--ed-text-muted)]">MAX FILE SIZE (MB)</label>
              <input type="number" min="1" max="20" value={policyForm.maxFileSizeMb} onChange={(e) => setPolicyForm({ ...policyForm, maxFileSizeMb: e.target.value })} className="mt-1 h-9 w-full rounded border border-[var(--ed-border)] bg-[var(--ed-bg)] px-3 text-[13px]" />
            </div>
            <div>
              <label className="block font-mono text-[11px] font-bold text-[var(--ed-text-muted)]">RETENTION (DAYS)</label>
              <input type="number" min="7" max="730" value={policyForm.retentionDays} onChange={(e) => setPolicyForm({ ...policyForm, retentionDays: e.target.value })} className="mt-1 h-9 w-full rounded border border-[var(--ed-border)] bg-[var(--ed-bg)] px-3 text-[13px]" />
            </div>
          </div>
          <label className="flex items-center gap-2 text-[13px]">
            <input type="checkbox" checked={policyForm.aiFeedbackEnabled} onChange={(e) => setPolicyForm({ ...policyForm, aiFeedbackEnabled: e.target.checked })} />
            <span>Enable external AI feedback (requires provider API key &amp; student consent)</span>
          </label>
          <button type="submit" className="cursor-pointer rounded bg-[var(--ed-green)] px-5 py-2 font-mono text-xs font-bold text-white">Save Policy</button>
        </form>
      )}
    </div>
  );
}
