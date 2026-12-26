import React, { useEffect, useState, useCallback } from 'react';
import { CheckCircle2, XCircle, Send, Search, ShieldCheck, RefreshCw, Plus } from 'lucide-react';
import { apiFetch } from '../../api/client';

const WF_COLOR = {
  PUBLISHED: 'bg-[var(--ed-green-soft)] text-[var(--ed-green)]',
  APPROVED: 'bg-sky-500/10 text-sky-600 dark:text-sky-300',
  IN_REVIEW: 'bg-amber-500/10 text-amber-600 dark:text-amber-300',
  DRAFT: 'bg-neutral-500/15 text-[var(--ed-text-secondary)]',
  REJECTED: 'bg-rose-500/10 text-rose-500',
  ARCHIVED: 'bg-neutral-500/10 text-[var(--ed-text-muted)]',
};

export default function AdminTechDocsTab({ isAdmin, onToast }) {
  const [subTab, setSubTab] = useState('workflow'); // workflow | resources | create | quality
  const [topics, setTopics] = useState([]);
  const [chapters, setChapters] = useState([]);
  const [resources, setResources] = useState([]);
  const [sources, setSources] = useState([]);
  const [validationReport, setValidationReport] = useState(null);
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [searchQ, setSearchQ] = useState('');
  const [discoveryResult, setDiscoveryResult] = useState(null);

  const [newTopic, setNewTopic] = useState({
    title: '', chapterId: '', level: 'Beginner', explanation: '', codeLanguage: 'python', codeExample: '', expectedOutput: '', workflowStatus: 'DRAFT',
  });
  const [newRes, setNewRes] = useState({
    title: '', canonicalUrl: '', sourceId: 'src-geeksforgeeks', category: 'DSA', metadataDescription: '',
  });

  const loadData = useCallback(async () => {
    try {
      const [tRes, rRes, sRes] = await Promise.all([
        apiFetch(`/admin/tech-docs/topics?status=${encodeURIComponent(statusFilter)}&q=${encodeURIComponent(searchQ)}`),
        apiFetch('/admin/tech-docs/resources'),
        apiFetch('/admin/tech-docs/sources'),
      ]);
      setTopics(tRes.topics || []);
      setChapters(tRes.chapters || []);
      if (tRes.chapters?.length && !newTopic.chapterId) {
        setNewTopic((prev) => ({ ...prev, chapterId: prev.chapterId || tRes.chapters[0].id }));
      }
      setResources(rRes.resources || []);
      setSources(sRes.sources || []);
    } catch (err) {
      onToast(err.message);
    }
  }, [statusFilter, searchQ, onToast]);

  useEffect(() => { loadData(); }, [loadData]);

  const handleTransition = async (id, toStatus) => {
    try {
      await apiFetch(`/admin/tech-docs/topics/${encodeURIComponent(id)}/transition`, {
        method: 'POST',
        body: { toStatus, note: `Transitioned to ${toStatus} via Admin CMS` },
      });
      onToast(`Topic moved to ${toStatus}`);
      loadData();
    } catch (err) {
      onToast(err.message);
    }
  };

  const handleReviewResource = async (id, workflowStatus) => {
    try {
      await apiFetch(`/admin/tech-docs/resources/${encodeURIComponent(id)}/review`, {
        method: 'PATCH',
        body: { workflowStatus },
      });
      onToast(`Resource marked ${workflowStatus}`);
      loadData();
    } catch (err) {
      onToast(err.message);
    }
  };

  const handleCreateTopic = async (e) => {
    e.preventDefault();
    try {
      await apiFetch('/admin/tech-docs/topics', { method: 'POST', body: newTopic });
      onToast(`Created topic in ${newTopic.workflowStatus}`);
      setNewTopic({ title: '', chapterId: chapters[0]?.id || '', level: 'Beginner', explanation: '', codeLanguage: 'python', codeExample: '', expectedOutput: '', workflowStatus: 'DRAFT' });
      setSubTab('workflow');
      loadData();
    } catch (err) {
      onToast(err.message);
    }
  };

  const handleAddResource = async (e) => {
    e.preventDefault();
    try {
      await apiFetch('/admin/tech-docs/resources', { method: 'POST', body: newRes });
      onToast('External metadata reference added to review queue');
      setNewRes({ title: '', canonicalUrl: '', sourceId: 'src-geeksforgeeks', category: 'DSA', metadataDescription: '' });
      loadData();
    } catch (err) {
      onToast(err.message);
    }
  };

  const handleRunValidation = async () => {
    try {
      const report = await apiFetch('/admin/tech-docs/validation-report');
      setValidationReport(report);
      onToast('Quality validation report generated');
    } catch (err) {
      onToast(err.message);
    }
  };

  const handleRunDiscovery = async (mode) => {
    try {
      const res = await apiFetch('/admin/tech-docs/discover', {
        method: 'POST',
        body: { mode, maxCount: 10, limit: 60 },
      });
      setDiscoveryResult(res);
      onToast(`${mode} completed`);
      if (mode === 'LINK_VERIFICATION') loadData();
    } catch (err) {
      onToast(err.message);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-1.5">
        {[
          { id: 'workflow', label: `Topics Workflow (${topics.length})` },
          { id: 'resources', label: `External Refs (${resources.length})` },
          ...(isAdmin ? [{ id: 'create', label: 'Author Topic / Ref' }] : []),
          { id: 'quality', label: 'Discovery & Quality Audit' },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setSubTab(t.id)}
            className={`cursor-pointer rounded-[6px] px-3 py-1.5 font-mono text-[11.5px] font-bold ${
              subTab === t.id ? 'bg-[var(--ed-green)] text-white' : 'border border-[var(--ed-border)] bg-[var(--ed-surface)] text-[var(--ed-text-secondary)]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {subTab === 'workflow' && (
        <section className="ed-card p-5 space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative min-w-[200px] flex-1">
              <Search className="pointer-events-none absolute left-2.5 top-2.5 h-3.5 w-3.5 text-[var(--ed-text-muted)]" />
              <input value={searchQ} onChange={(e) => setSearchQ(e.target.value)} placeholder="Filter topics..." className="h-8 w-full rounded border border-[var(--ed-border)] bg-[var(--ed-bg)] pl-8 pr-2 text-[12.5px]" />
            </div>
            <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="h-8 rounded border border-[var(--ed-border)] bg-[var(--ed-bg)] px-2 font-mono text-[11.5px]">
              {['ALL', 'IN_REVIEW', 'DRAFT', 'APPROVED', 'PUBLISHED', 'REJECTED', 'ARCHIVED'].map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-[12.5px]">
              <thead className="border-b border-[var(--ed-border)] font-mono text-[11px] text-[var(--ed-text-muted)]">
                <tr><th className="py-2">Topic</th><th>Tech</th><th>Status</th><th>Ver</th><th>Subjects</th><th className="text-right">Actions</th></tr>
              </thead>
              <tbody className="divide-y divide-[var(--ed-border)]">
                {topics.slice(0, 60).map((t) => (
                  <tr key={t.id}>
                    <td className="py-2 pr-3 font-semibold text-[var(--ed-text)]">{t.title}</td>
                    <td className="pr-3 font-mono text-[11px] text-[var(--ed-text-muted)]">{t.technology_name}</td>
                    <td className="pr-3"><span className={`rounded px-2 py-0.5 font-mono text-[10.5px] font-bold ${WF_COLOR[t.workflow_status] || ''}`}>{t.workflow_status}</span></td>
                    <td className="pr-3 font-mono text-[11px]">v{t.version_number}</td>
                    <td className="pr-3 font-mono text-[11px]">{t.subject_count}</td>
                    <td className="text-right space-x-1">
                      {t.workflow_status === 'DRAFT' && <button type="button" onClick={() => handleTransition(t.id, 'IN_REVIEW')} className="cursor-pointer rounded border border-amber-500/40 px-2 py-0.5 font-mono text-[10px] font-bold text-amber-600">Submit Review</button>}
                      {t.workflow_status === 'IN_REVIEW' && (
                        <>
                          <button type="button" onClick={() => handleTransition(t.id, 'APPROVED')} className="cursor-pointer rounded bg-sky-600 px-2 py-0.5 font-mono text-[10px] font-bold text-white">Approve</button>
                          <button type="button" onClick={() => handleTransition(t.id, 'REJECTED')} className="cursor-pointer rounded bg-rose-600 px-2 py-0.5 font-mono text-[10px] font-bold text-white">Reject</button>
                        </>
                      )}
                      {t.workflow_status === 'APPROVED' && isAdmin && <button type="button" onClick={() => handleTransition(t.id, 'PUBLISHED')} className="cursor-pointer rounded bg-[var(--ed-green)] px-2 py-0.5 font-mono text-[10px] font-bold text-white">Publish</button>}
                      {t.workflow_status === 'PUBLISHED' && isAdmin && <button type="button" onClick={() => handleTransition(t.id, 'ARCHIVED')} className="cursor-pointer rounded border border-[var(--ed-border)] px-2 py-0.5 font-mono text-[10px]">Archive</button>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {subTab === 'resources' && (
        <section className="ed-card p-5 space-y-3">
          <div className="ed-eyebrow text-[var(--ed-green)]">EXTERNAL METADATA RESOURCES REVIEW QUEUE (ZERO COPIED ARTICLES)</div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[780px] text-left text-[12px]">
              <thead className="border-b border-[var(--ed-border)] font-mono text-[11px] text-[var(--ed-text-muted)]">
                <tr><th className="py-2">Title</th><th>Source</th><th>License</th><th>HTTP</th><th>Status</th><th className="text-right">Review</th></tr>
              </thead>
              <tbody className="divide-y divide-[var(--ed-border)]">
                {resources.map((r) => (
                  <tr key={r.id}>
                    <td className="py-2 pr-3"><a href={r.canonical_url} target="_blank" rel="noopener noreferrer" className="font-semibold text-[var(--ed-green)] hover:underline">{r.title}</a></td>
                    <td className="pr-3 font-mono text-[10.5px]">{r.source_name}</td>
                    <td className="pr-3 font-mono text-[10.5px]">{r.license_spdx}</td>
                    <td className="pr-3 font-mono text-[10.5px]">{r.http_status || '—'}</td>
                    <td className="pr-3"><span className={`rounded px-2 py-0.5 font-mono text-[10px] font-bold ${WF_COLOR[r.workflow_status] || ''}`}>{r.workflow_status}</span></td>
                    <td className="text-right space-x-1">
                      {r.workflow_status !== 'PUBLISHED' && (
                        <button type="button" onClick={() => handleReviewResource(r.id, 'PUBLISHED')} className="inline-flex cursor-pointer items-center gap-1 rounded bg-[var(--ed-green)] px-2 py-0.5 font-mono text-[10px] font-bold text-white"><CheckCircle2 className="h-3 w-3" /> Publish</button>
                      )}
                      {r.workflow_status !== 'REJECTED' && (
                        <button type="button" onClick={() => handleReviewResource(r.id, 'REJECTED')} className="inline-flex cursor-pointer items-center gap-1 rounded bg-rose-600 px-2 py-0.5 font-mono text-[10px] font-bold text-white"><XCircle className="h-3 w-3" /> Reject</button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {subTab === 'create' && isAdmin && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <form onSubmit={handleCreateTopic} className="ed-card p-5 space-y-3">
            <div className="flex items-center gap-2 font-bold"><Plus className="h-4 w-4 text-[var(--ed-green)]" /> Author New Canonical Topic</div>
            <input required value={newTopic.title} onChange={(e) => setNewTopic({ ...newTopic, title: e.target.value })} placeholder="Topic Title" className="h-9 w-full rounded border border-[var(--ed-border)] bg-[var(--ed-bg)] px-3 text-[13px]" />
            <select value={newTopic.chapterId} onChange={(e) => setNewTopic({ ...newTopic, chapterId: e.target.value })} className="h-9 w-full rounded border border-[var(--ed-border)] bg-[var(--ed-bg)] px-2 text-[12.5px]">
              {chapters.map((c) => <option key={c.id} value={c.id}>{c.tech_name} — {c.title}</option>)}
            </select>
            <div className="grid grid-cols-2 gap-2">
              <select value={newTopic.level} onChange={(e) => setNewTopic({ ...newTopic, level: e.target.value })} className="h-9 rounded border border-[var(--ed-border)] bg-[var(--ed-bg)] px-2 text-[12.5px]">
                <option value="Beginner">Beginner</option><option value="Intermediate">Intermediate</option><option value="Advanced">Advanced</option>
              </select>
              <select value={newTopic.workflowStatus} onChange={(e) => setNewTopic({ ...newTopic, workflowStatus: e.target.value })} className="h-9 rounded border border-[var(--ed-border)] bg-[var(--ed-bg)] px-2 text-[12.5px]">
                <option value="DRAFT">Save as DRAFT</option><option value="IN_REVIEW">Submit IN_REVIEW</option>
              </select>
            </div>
            <textarea required rows={3} value={newTopic.explanation} onChange={(e) => setNewTopic({ ...newTopic, explanation: e.target.value })} placeholder="Original explanation..." className="w-full rounded border border-[var(--ed-border)] bg-[var(--ed-bg)] p-2.5 text-[13px]" />
            <textarea rows={3} value={newTopic.codeExample} onChange={(e) => setNewTopic({ ...newTopic, codeExample: e.target.value })} placeholder="Optional original code example..." className="w-full rounded border border-[var(--ed-border)] bg-[var(--ed-bg)] p-2.5 font-mono text-[12px]" />
            <button type="submit" className="cursor-pointer rounded bg-[var(--ed-green)] px-4 py-2 font-mono text-xs font-bold text-white">Create Topic</button>
          </form>

          <form onSubmit={handleAddResource} className="ed-card p-5 space-y-3">
            <div className="flex items-center gap-2 font-bold"><Send className="h-4 w-4 text-[var(--ed-green)]" /> Register External Metadata Link</div>
            <input required value={newRes.title} onChange={(e) => setNewRes({ ...newRes, title: e.target.value })} placeholder="Article / Doc Title" className="h-9 w-full rounded border border-[var(--ed-border)] bg-[var(--ed-bg)] px-3 text-[13px]" />
            <input required type="url" value={newRes.canonicalUrl} onChange={(e) => setNewRes({ ...newRes, canonicalUrl: e.target.value })} placeholder="https://..." className="h-9 w-full rounded border border-[var(--ed-border)] bg-[var(--ed-bg)] px-3 text-[13px]" />
            <select value={newRes.sourceId} onChange={(e) => setNewRes({ ...newRes, sourceId: e.target.value })} className="h-9 w-full rounded border border-[var(--ed-border)] bg-[var(--ed-bg)] px-2 text-[12.5px]">
              {sources.map((s) => <option key={s.id} value={s.id}>{s.name} ({s.collection_mode})</option>)}
            </select>
            <textarea rows={2} value={newRes.metadataDescription} onChange={(e) => setNewRes({ ...newRes, metadataDescription: e.target.value })} placeholder="Brief factual description (no copied text)..." className="w-full rounded border border-[var(--ed-border)] bg-[var(--ed-bg)] p-2.5 text-[13px]" />
            <button type="submit" className="cursor-pointer rounded bg-[var(--ed-green)] px-4 py-2 font-mono text-xs font-bold text-white">Queue For Review</button>
          </form>
        </div>
      )}

      {subTab === 'quality' && (
        <div className="space-y-4">
          <div className="ed-card flex flex-wrap gap-2 p-5">
            <button type="button" onClick={handleRunValidation} className="inline-flex cursor-pointer items-center gap-1.5 rounded bg-[var(--ed-green)] px-4 py-2 font-mono text-xs font-bold text-white"><ShieldCheck className="h-4 w-4" /> Run Quality Validation Report</button>
            {isAdmin && (
              <>
                <button type="button" onClick={() => handleRunDiscovery('QUERY_GENERATION')} className="inline-flex cursor-pointer items-center gap-1.5 rounded border border-[var(--ed-border)] bg-[var(--ed-bg)] px-4 py-2 font-mono text-xs font-bold"><Search className="h-3.5 w-3.5" /> Generate Curriculum Queries</button>
                <button type="button" onClick={() => handleRunDiscovery('LINK_VERIFICATION')} className="inline-flex cursor-pointer items-center gap-1.5 rounded border border-[var(--ed-border)] bg-[var(--ed-bg)] px-4 py-2 font-mono text-xs font-bold"><RefreshCw className="h-3.5 w-3.5" /> Verify 10 Resource URLs</button>
              </>
            )}
          </div>

          {validationReport && (
            <section className="ed-card p-5 space-y-3">
              <div className="ed-eyebrow text-[var(--ed-green)]">LIVE QUALITY AUDIT ({validationReport.generatedAt})</div>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-5 font-mono text-[11px]">
                {Object.entries(validationReport.summary).map(([k, v]) => (
                  <div key={k} className="rounded border border-[var(--ed-border)] bg-[var(--ed-bg)] p-2.5">
                    <div className="truncate text-[var(--ed-text-muted)]">{k}</div>
                    <div className="mt-1 text-lg font-bold text-[var(--ed-green)]">{String(v)}</div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {discoveryResult && (
            <section className="ed-card p-5 font-mono text-[11.5px] space-y-2">
              <div className="font-bold text-[var(--ed-green)]">Last Discovery Run: {discoveryResult.runType}</div>
              <pre className="max-h-60 overflow-auto rounded bg-[var(--ed-bg)] p-3 text-[11px]">{JSON.stringify(discoveryResult.summary, null, 2)}</pre>
            </section>
          )}
        </div>
      )}
    </div>
  );
}
