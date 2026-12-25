import React, { useEffect, useState, useCallback, useRef, useMemo } from 'react';
import {
  Search,
  Building2,
  Calendar,
  AlertTriangle,
  CheckCircle2,
  Upload,
  FileText,
  Download,
  Trash2,
  Flag,
  Code2,
  BookOpen,
  Printer,
  Send,
  GitCompare,
} from 'lucide-react';
import { apiFetch } from '../../api/client';
import { CAMPUS_COMPANIES, SAMPLE_RESUMES } from '../../data/placementData';
import { analyzeResumeAndFit } from '../../utils/atsEngine';
import CampusCompanyVault from './CampusCompanyVault';
import AtsAndFitStudio from './AtsAndFitStudio';

const ELIG_BADGE = {
  ELIGIBLE: { label: 'Eligible', cls: 'bg-[var(--ed-green-soft)] text-[var(--ed-green)] border-[var(--ed-green-border)]' },
  POTENTIALLY_ELIGIBLE: { label: 'Potentially Eligible', cls: 'bg-sky-500/10 text-sky-600 dark:text-sky-300 border-sky-500/30' },
  NOT_ELIGIBLE: { label: 'Not Eligible', cls: 'bg-rose-500/10 text-rose-500 border-rose-500/30' },
  INSUFFICIENT_INFORMATION: { label: 'Insufficient Info', cls: 'bg-amber-500/10 text-amber-600 dark:text-amber-300 border-amber-500/30' },
};

export default function PlacementStudioView({
  user,
  initialTab = 'directory',
  initialCompanySlug = null,
  onOpenProblem,
  onOpenDoc,
  onRequireAuth,
  onToast,
}) {
  const [subTab, setSubTab] = useState(initialTab); // directory | records | experiences | company | ats
  const [companies, setCompanies] = useState([]);
  const [searchQ, setSearchQ] = useState('');
  const [branchFilter, setBranchFilter] = useState('');
  const [companyDetail, setCompanyDetail] = useState(null);
  const [experiences, setExperiences] = useState([]);
  const [expForm, setExpForm] = useState({
    companyName: '', placementYear: 2026, roleOffered: '', interviewRounds: '',
    aptitudeQuestions: '', codingQuestions: '', technicalQuestions: '', hrQuestions: '',
    overallExperience: '', difficulty: 'Medium', preparationSuggestions: '',
  });
  const [reportModal, setReportModal] = useState(null);
  const [reportReason, setReportReason] = useState('');

  // ATS Resume state
  const [resumes, setResumes] = useState([]);
  const [activeResumeDetail, setActiveResumeDetail] = useState(null);
  const [resumeTitle, setResumeTitle] = useState('My B.Tech CSE Resume');
  const [editorText, setEditorText] = useState('');
  const [cgpaInput, setCgpaInput] = useState('');
  const [branchInput, setBranchInput] = useState('CSE');
  const [previewReport, setPreviewReport] = useState(null);
  const [previewMatches, setPreviewMatches] = useState([]);
  const [parseWarning, setParseWarning] = useState(null);
  const [compareIds, setCompareIds] = useState([null, null]);
  const [uploading, setUploading] = useState(false);
  const [useStaticFallback, setUseStaticFallback] = useState(false);
  const [staticResumeText, setStaticResumeText] = useState(SAMPLE_RESUMES[0].text);
  const [staticCgpa, setStaticCgpa] = useState(SAMPLE_RESUMES[0].cgpa);
  const [staticBranch, setStaticBranch] = useState(SAMPLE_RESUMES[0].branch);
  const [staticAcceptedIds, setStaticAcceptedIds] = useState([]);
  const [staticCompanyId, setStaticCompanyId] = useState(initialCompanySlug || CAMPUS_COMPANIES[0].id);
  const fileRef = useRef(null);

  const staticAtsAnalysis = useMemo(
    () =>
      analyzeResumeAndFit({
        resumeText: staticResumeText,
        cgpa: staticCgpa,
        branch: staticBranch,
        solvedProblemIds: [],
      }),
    [staticResumeText, staticCgpa, staticBranch]
  );

  const loadCompanies = useCallback(async () => {
    const params = new URLSearchParams();
    if (searchQ.trim()) params.set('q', searchQ.trim());
    if (branchFilter) params.set('branch', branchFilter);
    const d = await apiFetch(`/placement/companies?${params.toString()}`);
    setCompanies(d.companies || []);
    setUseStaticFallback(false);
  }, [searchQ, branchFilter]);

  const openCompany = useCallback(async (slug) => {
    try {
      const d = await apiFetch(`/placement/companies/${encodeURIComponent(slug)}`);
      setCompanyDetail(d);
      setSubTab('company');
    } catch (err) {
      onToast(err.message);
    }
  }, [onToast]);

  const loadExperiences = useCallback(async () => {
    const d = await apiFetch('/placement/experiences');
    setExperiences(d.experiences || []);
  }, []);

  const loadResumes = useCallback(async () => {
    if (!user) return;
    try {
      const d = await apiFetch('/resumes');
      setResumes(d.resumes || []);
    } catch {
      // ignore
    }
  }, [user]);

  useEffect(() => { loadCompanies().catch(() => setUseStaticFallback(true)); }, [loadCompanies]);
  useEffect(() => { if (initialCompanySlug) openCompany(initialCompanySlug); }, [initialCompanySlug, openCompany]);
  useEffect(() => { if (subTab === 'experiences') loadExperiences().catch(() => {}); }, [subTab, loadExperiences]);
  useEffect(() => { if (subTab === 'ats' && user) loadResumes(); }, [subTab, user, loadResumes]);

  const handleToggleChecklist = async (itemId) => {
    if (!companyDetail) return;
    if (!user) { onRequireAuth(); return; }
    const current = companyDetail.completedChecklistIds || [];
    const next = current.includes(itemId) ? current.filter((x) => x !== itemId) : [...current, itemId];
    try {
      await apiFetch(`/placement/companies/${encodeURIComponent(companyDetail.company.slug)}/checklist`, {
        method: 'PUT',
        body: { completedIds: next },
      });
      setCompanyDetail((p) => ({ ...p, completedChecklistIds: next }));
    } catch (err) {
      onToast(err.message);
    }
  };

  const handleSubmitExperience = async (e) => {
    e.preventDefault();
    if (!user) { onRequireAuth(); return; }
    try {
      const res = await apiFetch('/placement/experiences', { method: 'POST', body: expForm });
      onToast(res.message);
      setExpForm({
        companyName: '', placementYear: 2026, roleOffered: '', interviewRounds: '',
        aptitudeQuestions: '', codingQuestions: '', technicalQuestions: '', hrQuestions: '',
        overallExperience: '', difficulty: 'Medium', preparationSuggestions: '',
      });
    } catch (err) {
      onToast(err.message);
    }
  };

  const handleSendReport = async () => {
    if (!user) { onRequireAuth(); return; }
    if (!reportModal || reportReason.trim().length < 5) { onToast('Please provide a short reason (min 5 chars).'); return; }
    try {
      await apiFetch('/placement/reports', {
        method: 'POST',
        body: { entityType: reportModal.type, entityId: reportModal.id, reason: reportReason },
      });
      setReportModal(null);
      setReportReason('');
      onToast('Content report submitted for moderator review.');
    } catch (err) {
      onToast(err.message);
    }
  };

  // ATS Resume Upload (real PDF / DOCX / TXT server parsing!)
  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!user) { onRequireAuth(); return; }
    setUploading(true);
    setParseWarning(null);
    try {
      const fd = new FormData();
      fd.append('file', file);
      fd.append('title', resumeTitle || file.name);
      const res = await apiFetch('/resumes/upload', { method: 'POST', body: fd });
      setEditorText(res.rawText || '');
      setPreviewReport(res.report);
      setPreviewMatches(res.companyMatches || []);
      setParseWarning(res.parseWarning);
      await loadResumes();
      const det = await apiFetch(`/resumes/${res.resumeId}`);
      setActiveResumeDetail(det);
      onToast(`Uploaded & analyzed ${file.name} (v${res.versionNumber})`);
    } catch (err) {
      setParseWarning(err.message);
      onToast(err.message);
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleAnalyzePreview = async () => {
    if (!editorText.trim()) { onToast('Paste or upload resume text first.'); return; }
    try {
      const res = await apiFetch('/resumes/analyze-preview', {
        method: 'POST',
        body: { rawText: editorText, cgpa: cgpaInput === '' ? null : Number(cgpaInput), branch: branchInput },
      });
      setPreviewReport(res.report);
      setPreviewMatches(res.companyMatches || []);
      onToast('Resume quality report & explainable matches updated');
    } catch (err) {
      onToast(err.message);
    }
  };

  const handleSaveNewVersion = async () => {
    if (!user) { onRequireAuth(); return; }
    if (!editorText.trim()) return;
    try {
      if (activeResumeDetail?.resume?.id) {
        const res = await apiFetch(`/resumes/${activeResumeDetail.resume.id}/versions`, {
          method: 'POST',
          body: { rawText: editorText, extractedProfileOverride: { cgpa: cgpaInput ? Number(cgpaInput) : null, branch: branchInput } },
        });
        setPreviewReport(res.report);
        setPreviewMatches(res.companyMatches || []);
        const det = await apiFetch(`/resumes/${activeResumeDetail.resume.id}`);
        setActiveResumeDetail(det);
        onToast(`Saved version v${res.versionNumber}`);
      } else {
        const res = await apiFetch('/resumes/upload', {
          method: 'POST',
          body: { title: resumeTitle, rawText: editorText },
        });
        setPreviewReport(res.report);
        setPreviewMatches(res.companyMatches || []);
        const det = await apiFetch(`/resumes/${res.resumeId}`);
        setActiveResumeDetail(det);
        onToast('Saved new resume');
      }
      loadResumes();
    } catch (err) {
      onToast(err.message);
    }
  };

  const handleOpenResume = async (id) => {
    try {
      const det = await apiFetch(`/resumes/${id}`);
      setActiveResumeDetail(det);
      const latest = det.versions?.[0];
      if (latest) {
        setEditorText(latest.rawText || '');
        setPreviewReport(latest.analysis ? { ...latest.analysis, extractedProfile: latest.extractedProfile } : null);
        setPreviewMatches(latest.companyMatches || []);
        setParseWarning(latest.parseWarning);
        if (det.versions.length >= 2) setCompareIds([det.versions[1].id, det.versions[0].id]);
      }
    } catch (err) {
      onToast(err.message);
    }
  };

  const handleDeleteResume = async (id) => {
    try {
      await apiFetch(`/resumes/${id}`, { method: 'DELETE' });
      if (activeResumeDetail?.resume?.id === id) setActiveResumeDetail(null);
      loadResumes();
      onToast('Resume and extracted data deleted');
    } catch (err) {
      onToast(err.message);
    }
  };

  const handleDownloadTxt = () => {
    const blob = new Blob([editorText], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'enhanced_resume.txt';
    a.click();
    URL.revokeObjectURL(url);
  };

  const applyBulletSuggestion = (orig, suggested) => {
    setEditorText((prev) => prev.replace(orig, suggested));
    onToast('Suggestion inserted — replace any [bracketed placeholders] with your real details.');
  };

  const compareOld = activeResumeDetail?.versions?.find((v) => v.id === compareIds[0]);
  const compareNew = activeResumeDetail?.versions?.find((v) => v.id === compareIds[1]);

  if (useStaticFallback) {
    const isAts = subTab === 'ats';
    return (
      <div className="mx-auto max-w-[1400px] px-4 py-6 sm:px-6 space-y-5">
        <div className="ed-card flex flex-wrap items-center justify-between gap-3 p-4 sm:p-5">
          <div>
            <div className="ed-eyebrow text-[var(--ed-green)]">PLACEMENT STUDIO</div>
            <h1 className="mt-1 text-xl font-bold text-[var(--ed-text)]">
              Company Vault &amp; ATS Resume Studio
            </h1>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setSubTab('directory')}
              className={`cursor-pointer rounded-[8px] px-3.5 py-2 font-mono text-[12px] font-semibold transition-colors duration-150 ease-out ${
                !isAts
                  ? 'bg-[var(--ed-green)] text-white'
                  : 'border border-[var(--ed-border)] bg-[var(--ed-bg)] text-[var(--ed-text-secondary)]'
              }`}
            >
              Company Vault
            </button>
            <button
              type="button"
              onClick={() => setSubTab('ats')}
              className={`cursor-pointer rounded-[8px] px-3.5 py-2 font-mono text-[12px] font-semibold transition-colors duration-150 ease-out ${
                isAts
                  ? 'bg-[var(--ed-green)] text-white'
                  : 'border border-[var(--ed-border)] bg-[var(--ed-bg)] text-[var(--ed-text-secondary)]'
              }`}
            >
              ATS Checker &amp; Enhancer
            </button>
          </div>
        </div>

        {isAts ? (
          <AtsAndFitStudio
            resumeText={staticResumeText}
            onChangeResumeText={setStaticResumeText}
            cgpa={staticCgpa}
            onChangeCgpa={setStaticCgpa}
            branch={staticBranch}
            onChangeBranch={setStaticBranch}
            atsAnalysis={staticAtsAnalysis}
            acceptedLineIds={staticAcceptedIds}
            onToggleAcceptLine={(id) =>
              setStaticAcceptedIds((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]))
            }
            onAcceptAllFixes={() =>
              setStaticAcceptedIds(
                staticAtsAnalysis.lineDiffs.filter((l) => l.isBullet && !l.isStrong).map((l) => l.id)
              )
            }
            onResetFixes={() => setStaticAcceptedIds([])}
            onOpenCompanyInVault={(cid) => {
              setStaticCompanyId(cid);
              setSubTab('directory');
            }}
            onPracticeCompanyInArena={() => onOpenProblem('')}
            onOpenStudyPathForGap={() => onOpenDoc('lang-sql')}
            onToast={onToast}
          />
        ) : (
          <CampusCompanyVault
            selectedCompanyId={staticCompanyId}
            onSelectCompanyId={setStaticCompanyId}
            atsAnalysis={staticAtsAnalysis}
            onOpenProblemInArena={(pid) => onOpenProblem(pid)}
            onPracticeCompanyInArena={() => onOpenProblem('')}
          />
        )}
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-6 sm:px-6 space-y-5">
      <section className="ed-card p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="ed-eyebrow text-[var(--ed-green)]">MODULES 4 &amp; 5 // PLACEMENT STUDIO &amp; ATS RESUME ENHANCER</div>
            <h1 className="mt-1 text-2xl font-bold text-[var(--ed-text)]">Companies, Placement Records, Experiences &amp; Resume Studio</h1>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {[
              { id: 'directory', label: 'Company Directory' },
              { id: 'records', label: 'Placement Records' },
              { id: 'experiences', label: 'Interview Experiences' },
              ...(companyDetail ? [{ id: 'company', label: `Prep: ${companyDetail.company.name}` }] : []),
              { id: 'ats', label: 'ATS Checker & Enhancer' },
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setSubTab(t.id)}
                className={`cursor-pointer rounded-[6px] px-3 py-1.5 font-mono text-[11.5px] font-bold ${
                  subTab === t.id ? 'bg-[var(--ed-green)] text-white' : 'border border-[var(--ed-border)] bg-[var(--ed-bg)] text-[var(--ed-text-secondary)]'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* DIRECTORY */}
      {subTab === 'directory' && (
        <div className="space-y-4">
          <div className="ed-card flex flex-wrap gap-3 p-4">
            <div className="relative flex-1 min-w-[220px]">
              <Search className="pointer-events-none absolute top-2.5 left-3 h-4 w-4 text-[var(--ed-text-muted)]" />
              <input
                type="text"
                value={searchQ}
                onChange={(e) => setSearchQ(e.target.value)}
                placeholder="Search company, industry, or tier..."
                className="h-9 w-full rounded-[6px] border border-[var(--ed-border)] bg-[var(--ed-bg)] pr-3 pl-9 text-[13px] outline-none focus:border-[var(--ed-green)]"
              />
            </div>
            <select value={branchFilter} onChange={(e) => setBranchFilter(e.target.value)} className="h-9 rounded-[6px] border border-[var(--ed-border)] bg-[var(--ed-bg)] px-3 font-mono text-[12px]">
              <option value="">All Branches</option>
              {['CSE', 'CSIT', 'ECE', 'EEE', 'ME', 'CE'].map((b) => <option key={b} value={b}>{b}</option>)}
            </select>
          </div>

          <div className="rounded-[8px] border border-amber-500/35 bg-amber-500/10 p-3 text-[12.5px] text-[var(--ed-text)]">
            <AlertTriangle className="mr-1.5 inline h-4 w-4 text-amber-500" />
            <strong>Verification Notice:</strong> Seeded company records below carry <code>UNVERIFIED_SAMPLE_SEED</code> status from the initial repo dataset. Always verify eligibility, packages, and visit dates against official ITER T&amp;P placement circulars. Highest listed package is <strong>never</strong> presented as average package.
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {companies.map((c) => (
              <button
                key={c.slug}
                type="button"
                onClick={() => openCompany(c.slug)}
                className="ed-card-hover flex cursor-pointer flex-col justify-between p-5 text-left"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <span className="rounded bg-[var(--ed-green-soft)] px-2 py-0.5 font-mono text-[10.5px] font-bold text-[var(--ed-green)]">{c.shortCode}</span>
                    <span className="rounded border border-amber-500/30 bg-amber-500/10 px-2 py-0.5 font-mono text-[10px] font-bold text-amber-600 dark:text-amber-300">
                      {c.verificationStatus}
                    </span>
                  </div>
                  <h2 className="mt-2.5 text-[18px] font-bold text-[var(--ed-text)]">{c.name}</h2>
                  <div className="font-mono text-[11px] text-[var(--ed-text-muted)]">{c.industry} • {c.tier}</div>
                  <p className="mt-2 line-clamp-2 text-[13px] text-[var(--ed-text-secondary)]">{c.description}</p>
                </div>
                <div className="mt-4 flex flex-wrap justify-between gap-2 border-t border-[var(--ed-border)] pt-3 font-mono text-[11px] text-[var(--ed-text-secondary)]">
                  <span>Min CGPA: {c.minCgpa ?? 'N/A'}</span>
                  <span>Last Seen: {c.lastKnownVisitYear ?? 'N/A'}</span>
                  {c.highestReportedPackageLpa != null && <span>Highest Listed: ₹{c.highestReportedPackageLpa}L</span>}
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* PLACEMENT RECORDS */}
      {subTab === 'records' && (
        <div className="ed-card overflow-x-auto">
          <table className="w-full min-w-[780px] text-left text-[13px]">
            <thead className="border-b border-[var(--ed-border)] bg-[var(--ed-subtle)] font-mono text-[11px] text-[var(--ed-text-muted)] uppercase">
              <tr>
                <th className="px-4 py-3">Company</th>
                <th className="px-4 py-3">Last Visit</th>
                <th className="px-4 py-3">Highest Listed CTC*</th>
                <th className="px-4 py-3">Min CGPA</th>
                <th className="px-4 py-3">Eligible Branches</th>
                <th className="px-4 py-3">Verification</th>
                <th className="px-4 py-3">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--ed-border)]">
              {companies.map((c) => (
                <tr key={c.slug} className="hover:bg-[var(--ed-hover)]">
                  <td className="px-4 py-3 font-bold text-[var(--ed-text)]">{c.name}</td>
                  <td className="px-4 py-3 font-mono">{c.lastKnownVisitYear ?? '—'}</td>
                  <td className="px-4 py-3 font-mono text-[var(--ed-green)]">{c.highestReportedPackageLpa != null ? `₹${c.highestReportedPackageLpa} LPA` : '—'}</td>
                  <td className="px-4 py-3 font-mono">{c.minCgpa ?? '—'}</td>
                  <td className="px-4 py-3 text-[12px] text-[var(--ed-text-secondary)]">{c.eligibleBranches.join(', ')}</td>
                  <td className="px-4 py-3 font-mono text-[10.5px] text-amber-600 dark:text-amber-300">{c.verificationStatus}</td>
                  <td className="px-4 py-3">
                    <button type="button" onClick={() => openCompany(c.slug)} className="cursor-pointer font-mono text-[11.5px] font-bold text-[var(--ed-green)] hover:underline">Open Prep →</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="border-t border-[var(--ed-border)] bg-[var(--ed-bg)] px-4 py-2.5 text-[11.5px] text-[var(--ed-text-muted)]">
            *Highest listed package is NOT an average package. Records flagged UNVERIFIED_SAMPLE_SEED must be verified against official ITER placement reports.
          </div>
        </div>
      )}

      {/* INTERVIEW EXPERIENCES */}
      {subTab === 'experiences' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="lg:col-span-7 space-y-4">
            <h2 className="text-lg font-bold text-[var(--ed-text)]">Approved Student Interview Experiences ({experiences.length})</h2>
            {experiences.length === 0 ? (
              <div className="ed-card p-8 text-center text-sm text-[var(--ed-text-muted)]">
                No moderator-approved student experiences yet. Submit yours using the form — all submissions pass moderation before public display.
              </div>
            ) : (
              experiences.map((exp) => (
                <div key={exp.id} className="ed-card p-5 space-y-2.5">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <h3 className="text-[16px] font-bold text-[var(--ed-text)]">{exp.companyName} — {exp.roleOffered} ({exp.placementYear})</h3>
                      <div className="font-mono text-[11px] text-[var(--ed-text-muted)]">
                        {exp.difficulty} • {exp.isVerified ? 'Verified Experience' : 'Community Approved (Unverified)'}
                      </div>
                    </div>
                    <button type="button" onClick={() => setReportModal({ type: 'placement_experience', id: exp.id })} className="inline-flex cursor-pointer items-center gap-1 font-mono text-[11px] text-[var(--ed-text-muted)] hover:text-rose-500">
                      <Flag className="h-3 w-3" /> Report
                    </button>
                  </div>
                  <p className="text-[13.5px] text-[var(--ed-text-secondary)] whitespace-pre-line">{exp.overallExperience}</p>
                  {exp.questions?.length > 0 && (
                    <div className="rounded bg-[var(--ed-bg)] p-3 text-[12.5px] space-y-1">
                      {exp.questions.map((q, i) => (
                        <div key={i}><strong className="font-mono text-[10.5px] text-[var(--ed-green)]">[{q.question_type}]</strong> {q.question_text}</div>
                      ))}
                    </div>
                  )}
                </div>
              ))
            )}
          </div>

          <form onSubmit={handleSubmitExperience} className="ed-card p-5 lg:col-span-5 self-start space-y-3">
            <h2 className="text-lg font-bold text-[var(--ed-text)]">Contribute Your Experience</h2>
            <p className="text-[12.5px] text-[var(--ed-text-muted)]">Submissions enter the moderation queue before appearing publicly.</p>
            <input required value={expForm.companyName} onChange={(e) => setExpForm({ ...expForm, companyName: e.target.value })} placeholder="Company name" className="h-9 w-full rounded-[6px] border border-[var(--ed-border)] bg-[var(--ed-bg)] px-3 text-[13px]" />
            <div className="grid grid-cols-2 gap-2">
              <input required type="number" min="2010" max="2030" value={expForm.placementYear} onChange={(e) => setExpForm({ ...expForm, placementYear: Number(e.target.value) })} placeholder="Year" className="h-9 rounded-[6px] border border-[var(--ed-border)] bg-[var(--ed-bg)] px-3 text-[13px]" />
              <select value={expForm.difficulty} onChange={(e) => setExpForm({ ...expForm, difficulty: e.target.value })} className="h-9 rounded-[6px] border border-[var(--ed-border)] bg-[var(--ed-bg)] px-2 text-[13px]">
                <option value="Easy">Easy</option><option value="Medium">Medium</option><option value="Hard">Hard</option>
              </select>
            </div>
            <input required value={expForm.roleOffered} onChange={(e) => setExpForm({ ...expForm, roleOffered: e.target.value })} placeholder="Role offered" className="h-9 w-full rounded-[6px] border border-[var(--ed-border)] bg-[var(--ed-bg)] px-3 text-[13px]" />
            <textarea rows={2} value={expForm.interviewRounds} onChange={(e) => setExpForm({ ...expForm, interviewRounds: e.target.value })} placeholder="Interview rounds (one per line)" className="w-full rounded-[6px] border border-[var(--ed-border)] bg-[var(--ed-bg)] p-2.5 text-[13px]" />
            <textarea rows={2} value={expForm.codingQuestions} onChange={(e) => setExpForm({ ...expForm, codingQuestions: e.target.value })} placeholder="Coding questions asked (one per line)" className="w-full rounded-[6px] border border-[var(--ed-border)] bg-[var(--ed-bg)] p-2.5 text-[13px]" />
            <textarea rows={2} value={expForm.technicalQuestions} onChange={(e) => setExpForm({ ...expForm, technicalQuestions: e.target.value })} placeholder="Technical questions asked (one per line)" className="w-full rounded-[6px] border border-[var(--ed-border)] bg-[var(--ed-bg)] p-2.5 text-[13px]" />
            <textarea rows={2} value={expForm.hrQuestions} onChange={(e) => setExpForm({ ...expForm, hrQuestions: e.target.value })} placeholder="HR questions asked (one per line)" className="w-full rounded-[6px] border border-[var(--ed-border)] bg-[var(--ed-bg)] p-2.5 text-[13px]" />
            <textarea required rows={3} value={expForm.overallExperience} onChange={(e) => setExpForm({ ...expForm, overallExperience: e.target.value })} placeholder="Overall experience & advice..." className="w-full rounded-[6px] border border-[var(--ed-border)] bg-[var(--ed-bg)] p-2.5 text-[13px]" />
            <button type="submit" className="flex h-10 w-full cursor-pointer items-center justify-center gap-2 rounded-[6px] bg-[var(--ed-green)] font-mono text-[12px] font-bold text-white">
              <Send className="h-3.5 w-3.5" /> Submit for Moderation
            </button>
          </form>
        </div>
      )}

      {/* 10-POINT COMPANY PREPARATION */}
      {subTab === 'company' && companyDetail && (
        <div className="space-y-5">
          <section className="ed-card p-6 space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <Building2 className="h-5 w-5 text-[var(--ed-green)]" />
                  <h2 className="text-2xl font-bold text-[var(--ed-text)]">{companyDetail.company.name}</h2>
                  <span className="rounded border border-amber-500/30 bg-amber-500/10 px-2 py-0.5 font-mono text-[10.5px] font-bold text-amber-600 dark:text-amber-300">{companyDetail.company.verificationStatus}</span>
                </div>
                <p className="mt-2 max-w-3xl text-[14px] text-[var(--ed-text-secondary)]">{companyDetail.company.description}</p>
              </div>
              <button type="button" onClick={() => setReportModal({ type: 'company', id: companyDetail.company.id })} className="inline-flex cursor-pointer items-center gap-1 rounded border border-[var(--ed-border)] px-3 py-1.5 font-mono text-[11px] text-[var(--ed-text-secondary)] hover:text-rose-500">
                <Flag className="h-3 w-3" /> Report Inaccuracy
              </button>
            </div>
            <div className="flex flex-wrap gap-2">
              {companyDetail.skills.map((s) => (
                <span key={s.skill_name} className="rounded bg-[var(--ed-green-soft)] px-2.5 py-1 font-mono text-[11px] font-bold text-[var(--ed-green)]">
                  {s.skill_name} ({s.requirement_type})
                </span>
              ))}
            </div>
          </section>

          <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
            <div className="lg:col-span-8 space-y-5">
              <section className="ed-card p-5 space-y-3">
                <div className="flex items-center gap-2 ed-eyebrow text-[var(--ed-green)]"><Calendar className="h-4 w-4" /> Hiring History &amp; Selection Rounds</div>
                {companyDetail.records.map((r) => (
                  <div key={r.id} className="rounded-[8px] border border-[var(--ed-border)] bg-[var(--ed-bg)] p-4 space-y-1.5">
                    <div className="flex flex-wrap justify-between font-mono text-[12px] font-bold">
                      <span>{r.placementYear} • {r.roles.join(', ')}</span>
                      <span className="text-[var(--ed-green)]">{r.compensationType}: {r.packageBreakdown}</span>
                    </div>
                    <div className="text-[12.5px] text-[var(--ed-text-secondary)]">Cutoff: {r.cgpaCutoff ?? 'N/A'} CGPA • Stipend: {r.internStipend || 'N/A'}</div>
                    <ul className="list-disc pl-5 text-[12.5px] text-[var(--ed-text-secondary)]">
                      {r.rounds.map((rnd, i) => <li key={i}>{rnd}</li>)}
                    </ul>
                  </div>
                ))}
              </section>

              <section className="ed-card p-5 space-y-3">
                <div className="ed-eyebrow text-[var(--ed-green)]">Recorded Questions ({companyDetail.questions.length})</div>
                {companyDetail.questions.map((q) => (
                  <div key={q.id} className="rounded-[6px] border border-[var(--ed-border)] bg-[var(--ed-bg)] p-3 text-[13.5px]">
                    <div className="flex items-center justify-between font-mono text-[10.5px] text-[var(--ed-green)] font-bold">
                      <span>{q.question_type} • {q.round_name}</span>
                      {q.linked_problem_slug && (
                        <button type="button" onClick={() => onOpenProblem(q.linked_problem_slug)} className="cursor-pointer hover:underline">Solve Problem →</button>
                      )}
                    </div>
                    <div className="mt-1 text-[var(--ed-text)]">{q.question_text}</div>
                  </div>
                ))}
              </section>
            </div>

            <aside className="lg:col-span-4 space-y-5">
              <section className="ed-card p-5">
                <div className="ed-eyebrow text-[var(--ed-green)]">PREPARATION CHECKLIST</div>
                <div className="mt-3 space-y-2">
                  {companyDetail.prepChecklist.map((item) => {
                    const checked = (companyDetail.completedChecklistIds || []).includes(item.id);
                    if (useStaticFallback) {
    const isAts = subTab === 'ats';
    return (
      <div className="mx-auto max-w-[1400px] px-4 py-6 sm:px-6 space-y-5">
        <div className="ed-card flex flex-wrap items-center justify-between gap-3 p-4 sm:p-5">
          <div>
            <div className="ed-eyebrow text-[var(--ed-green)]">PLACEMENT STUDIO</div>
            <h1 className="mt-1 text-xl font-bold text-[var(--ed-text)]">
              Company Vault &amp; ATS Resume Studio
            </h1>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setSubTab('directory')}
              className={`cursor-pointer rounded-[8px] px-3.5 py-2 font-mono text-[12px] font-semibold transition-colors duration-150 ease-out ${
                !isAts
                  ? 'bg-[var(--ed-green)] text-white'
                  : 'border border-[var(--ed-border)] bg-[var(--ed-bg)] text-[var(--ed-text-secondary)]'
              }`}
            >
              Company Vault
            </button>
            <button
              type="button"
              onClick={() => setSubTab('ats')}
              className={`cursor-pointer rounded-[8px] px-3.5 py-2 font-mono text-[12px] font-semibold transition-colors duration-150 ease-out ${
                isAts
                  ? 'bg-[var(--ed-green)] text-white'
                  : 'border border-[var(--ed-border)] bg-[var(--ed-bg)] text-[var(--ed-text-secondary)]'
              }`}
            >
              ATS Checker &amp; Enhancer
            </button>
          </div>
        </div>

        {isAts ? (
          <AtsAndFitStudio
            resumeText={staticResumeText}
            onChangeResumeText={setStaticResumeText}
            cgpa={staticCgpa}
            onChangeCgpa={setStaticCgpa}
            branch={staticBranch}
            onChangeBranch={setStaticBranch}
            atsAnalysis={staticAtsAnalysis}
            acceptedLineIds={staticAcceptedIds}
            onToggleAcceptLine={(id) =>
              setStaticAcceptedIds((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]))
            }
            onAcceptAllFixes={() =>
              setStaticAcceptedIds(
                staticAtsAnalysis.lineDiffs.filter((l) => l.isBullet && !l.isStrong).map((l) => l.id)
              )
            }
            onResetFixes={() => setStaticAcceptedIds([])}
            onOpenCompanyInVault={(cid) => {
              setStaticCompanyId(cid);
              setSubTab('directory');
            }}
            onPracticeCompanyInArena={() => onOpenProblem('')}
            onOpenStudyPathForGap={() => onOpenDoc('lang-sql')}
            onToast={onToast}
          />
        ) : (
          <CampusCompanyVault
            selectedCompanyId={staticCompanyId}
            onSelectCompanyId={setStaticCompanyId}
            atsAnalysis={staticAtsAnalysis}
            onOpenProblemInArena={(pid) => onOpenProblem(pid)}
            onPracticeCompanyInArena={() => onOpenProblem('')}
          />
        )}
      </div>
    );
  }

  return (
                      <label key={item.id} className="flex cursor-pointer items-start gap-2.5 text-[13px] text-[var(--ed-text)]">
                        <input type="checkbox" checked={checked} onChange={() => handleToggleChecklist(item.id)} className="mt-1 accent-[#2F8D46]" />
                        <span className={checked ? 'line-through text-[var(--ed-text-muted)]' : ''}>{item.label}</span>
                      </label>
                    );
                  })}
                </div>
              </section>

              <section className="ed-card p-5 space-y-2">
                <div className="flex items-center gap-1.5 ed-eyebrow text-[var(--ed-green)]"><BookOpen className="h-3.5 w-3.5" /> Recommended Tech Docs</div>
                {companyDetail.recommendedDocs.map((d) => (
                  <button key={d.slug} type="button" onClick={() => onOpenDoc(d.slug)} className="flex w-full cursor-pointer justify-between rounded border border-[var(--ed-border)] bg-[var(--ed-bg)] px-3 py-2 text-[12.5px] font-semibold hover:border-[var(--ed-green)]">
                    <span>{d.name}</span><span className="font-mono text-[10px] text-[var(--ed-green)]">OPEN</span>
                  </button>
                ))}
              </section>

              <section className="ed-card p-5 space-y-2">
                <div className="flex items-center gap-1.5 ed-eyebrow text-[var(--ed-green)]"><Code2 className="h-3.5 w-3.5" /> Linked Coding Problems</div>
                {companyDetail.codingProblems.map((p) => (
                  <button key={p.slug} type="button" onClick={() => onOpenProblem(p.slug)} className="flex w-full cursor-pointer justify-between rounded border border-[var(--ed-border)] bg-[var(--ed-bg)] px-3 py-2 text-[12.5px] font-semibold hover:border-[var(--ed-green)]">
                    <span className="truncate">{p.title}</span><span className="font-mono text-[10px] text-[var(--ed-green)]">{p.difficulty}</span>
                  </button>
                ))}
              </section>
            </aside>
          </div>
        </div>
      )}

      {/* MODULE 5: ATS RESUME CHECKER, ENHANCER & COMPANY MATCHING */}
      {subTab === 'ats' && (
        <div className="space-y-6">
          <div className="rounded-[8px] border border-sky-500/35 bg-sky-500/10 p-3.5 text-[12.5px] text-[var(--ed-text)]">
            <strong>Honest Heuristic Notice:</strong> This is an <strong>internal resume-quality estimate</strong>, not any commercial ATS platform&apos;s proprietary algorithm. Our Resume Enhancer <strong>never invents</strong> metrics, internships, projects, or technologies — it only improves phrasing from your text and inserts <code>[bracketed placeholders]</code> where real metrics are optional.
          </div>

          <section className="ed-card p-6 space-y-4">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div className="flex-1 min-w-[220px]">
                <label className="block font-mono text-[10.5px] font-bold text-[var(--ed-text-muted)]">RESUME TITLE</label>
                <input value={resumeTitle} onChange={(e) => setResumeTitle(e.target.value)} className="mt-1 h-9 w-full max-w-sm rounded-[6px] border border-[var(--ed-border)] bg-[var(--ed-bg)] px-3 text-[13px]" />
              </div>
              <div className="flex flex-wrap gap-2">
                <input ref={fileRef} type="file" accept=".pdf,.docx,.txt,.md" onChange={handleFileUpload} className="hidden" />
                <button type="button" disabled={uploading} onClick={() => fileRef.current?.click()} className="inline-flex h-9 cursor-pointer items-center gap-2 rounded-[6px] bg-[var(--ed-green)] px-4 font-mono text-[12px] font-bold text-white">
                  <Upload className="h-4 w-4" /> {uploading ? 'Parsing...' : 'Upload PDF / DOCX / TXT'}
                </button>
                <button type="button" onClick={handleAnalyzePreview} className="h-9 cursor-pointer rounded-[6px] border border-[var(--ed-green)] bg-[var(--ed-green-soft)] px-3.5 font-mono text-[12px] font-bold text-[var(--ed-green)]">
                  Analyze Text
                </button>
                <button type="button" onClick={handleSaveNewVersion} className="h-9 cursor-pointer rounded-[6px] border border-[var(--ed-border)] bg-[var(--ed-bg)] px-3.5 font-mono text-[12px] font-bold text-[var(--ed-text)]">
                  Save Version
                </button>
                <button type="button" onClick={handleDownloadTxt} className="inline-flex h-9 cursor-pointer items-center gap-1 rounded-[6px] border border-[var(--ed-border)] px-3 font-mono text-[12px] font-bold">
                  <Download className="h-3.5 w-3.5" /> .TXT
                </button>
                <button type="button" onClick={() => window.print()} className="inline-flex h-9 cursor-pointer items-center gap-1 rounded-[6px] border border-[var(--ed-border)] px-3 font-mono text-[12px] font-bold">
                  <Printer className="h-3.5 w-3.5" /> PDF
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:max-w-sm">
              <div>
                <label className="block font-mono text-[10.5px] font-bold text-[var(--ed-text-muted)]">BRANCH</label>
                <select value={branchInput} onChange={(e) => setBranchInput(e.target.value)} className="mt-1 h-9 w-full rounded-[6px] border border-[var(--ed-border)] bg-[var(--ed-bg)] px-2 text-[12.5px]">
                  {['CSE', 'CSIT', 'CSE-AIML', 'CSE-DS', 'CSE-CYS', 'CSE-IOT', 'ECE', 'EEE', 'EE', 'ME', 'CE'].map((b) => <option key={b} value={b}>{b}</option>)}
                </select>
              </div>
              <div>
                <label className="block font-mono text-[10.5px] font-bold text-[var(--ed-text-muted)]">CGPA</label>
                <input type="number" step="0.01" min="0" max="10" value={cgpaInput} onChange={(e) => setCgpaInput(e.target.value)} placeholder="8.2" className="mt-1 h-9 w-full rounded-[6px] border border-[var(--ed-border)] bg-[var(--ed-bg)] px-3 text-[12.5px]" />
              </div>
            </div>

            {parseWarning && (
              <div className="rounded-[6px] border border-amber-500/40 bg-amber-500/10 p-3 text-[12.5px] text-amber-600 dark:text-amber-300">
                <AlertTriangle className="mr-1.5 inline h-4 w-4" />{parseWarning}
              </div>
            )}

            <textarea
              rows={9}
              value={editorText}
              onChange={(e) => setEditorText(e.target.value)}
              placeholder="Upload a PDF/DOCX or paste your real resume text here to analyze, manually correct extracted details, and enhance bullets without inventing facts..."
              className="w-full rounded-[8px] border border-[var(--ed-border)] bg-[var(--ed-bg)] p-3 font-mono text-[12.5px] leading-relaxed text-[var(--ed-text)] outline-none focus:border-[var(--ed-green)]"
            />
          </section>

          {/* Saved Resumes & Version Comparison */}
          {user && resumes.length > 0 && (
            <section className="ed-card p-5 space-y-4">
              <div className="ed-eyebrow text-[var(--ed-green)]">MY SAVED RESUMES (PRIVATE — OWNER ONLY)</div>
              <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
                {resumes.map((r) => (
                  <div key={r.id} className="flex items-center justify-between gap-2 rounded-[8px] border border-[var(--ed-border)] bg-[var(--ed-bg)] p-3">
                    <button type="button" onClick={() => handleOpenResume(r.id)} className="min-w-0 flex-1 cursor-pointer text-left">
                      <div className="flex items-center gap-1.5 font-bold text-[13.5px] text-[var(--ed-text)]"><FileText className="h-3.5 w-3.5 text-[var(--ed-green)]" /><span className="truncate">{r.title}</span></div>
                      <div className="font-mono text-[10.5px] text-[var(--ed-text-muted)]">v{r.latestVersion?.version_number || 1} • Score: {r.latestVersion?.latest_score ?? '—'}/100</div>
                    </button>
                    <button type="button" aria-label="Delete resume" onClick={() => handleDeleteResume(r.id)} className="cursor-pointer p-1 text-[var(--ed-text-muted)] hover:text-rose-500">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>

              {activeResumeDetail?.versions?.length >= 2 && (
                <div className="border-t border-[var(--ed-border)] pt-4 space-y-3">
                  <div className="flex flex-wrap items-center gap-2 font-mono text-[11.5px] font-bold">
                    <GitCompare className="h-4 w-4 text-[var(--ed-green)]" />
                    <span>COMPARE VERSIONS:</span>
                    <select value={compareIds[0] || ''} onChange={(e) => setCompareIds([e.target.value, compareIds[1]])} className="h-8 rounded border border-[var(--ed-border)] bg-[var(--ed-bg)] px-2">
                      {activeResumeDetail.versions.map((v) => <option key={v.id} value={v.id}>v{v.versionNumber} ({v.analysis?.overallScore ?? '—'}/100)</option>)}
                    </select>
                    <span>vs</span>
                    <select value={compareIds[1] || ''} onChange={(e) => setCompareIds([compareIds[0], e.target.value])} className="h-8 rounded border border-[var(--ed-border)] bg-[var(--ed-bg)] px-2">
                      {activeResumeDetail.versions.map((v) => <option key={v.id} value={v.id}>v{v.versionNumber} ({v.analysis?.overallScore ?? '—'}/100)</option>)}
                    </select>
                  </div>
                  {compareOld && compareNew && (
                    <div className="grid grid-cols-1 gap-3 md:grid-cols-2 font-mono text-[11.5px]">
                      <div className="rounded border border-[var(--ed-border)] bg-[var(--ed-bg)] p-3">
                        <div className="font-bold">v{compareOld.versionNumber} — {compareOld.analysis?.overallScore ?? '—'}/100</div>
                        <pre className="mt-2 max-h-40 overflow-auto whitespace-pre-wrap text-[11px]">{compareOld.rawText}</pre>
                      </div>
                      <div className="rounded border border-[var(--ed-green-border)] bg-[var(--ed-green-soft)] p-3">
                        <div className="font-bold text-[var(--ed-green)]">v{compareNew.versionNumber} — {compareNew.analysis?.overallScore ?? '—'}/100</div>
                        <pre className="mt-2 max-h-40 overflow-auto whitespace-pre-wrap text-[11px]">{compareNew.rawText}</pre>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </section>
          )}

          {/* Analysis Report & Non-Fabricating Enhancer */}
          {previewReport && (
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              <section className="ed-card p-6 lg:col-span-5 space-y-4">
                <div className="ed-eyebrow text-[var(--ed-green)]">INTERNAL RESUME QUALITY ESTIMATE</div>
                <div className="flex items-baseline gap-2">
                  <span className="ed-stat text-5xl text-[var(--ed-green)]">{previewReport.overallScore}</span>
                  <span className="font-mono text-sm text-[var(--ed-text-muted)]">/ 100</span>
                </div>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {(previewReport.sectionScores || []).map((s) => (
                    <div key={s.key} className="rounded border border-[var(--ed-border)] bg-[var(--ed-bg)] p-2.5">
                      <div className="flex justify-between font-mono text-[11px] font-bold">
                        <span>{s.label}</span><span className="text-[var(--ed-green)]">{s.score}/{s.max}</span>
                      </div>
                      <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-[var(--ed-border)]">
                        <div className="h-full bg-[var(--ed-green)]" style={{ width: `${(s.score / s.max) * 100}%` }} />
                      </div>
                    </div>
                  ))}
                </div>
                {(previewReport.recommendations || []).length > 0 && (
                  <div className="space-y-2 border-t border-[var(--ed-border)] pt-3">
                    <div className="font-mono text-[11px] font-bold text-[var(--ed-text-muted)]">RECOMMENDATIONS</div>
                    {previewReport.recommendations.map((rec, i) => (
                      <div key={i} className="rounded border border-[var(--ed-border)] bg-[var(--ed-bg)] p-2.5 text-[12.5px]">
                        <strong className="font-mono text-[10.5px] uppercase text-[var(--ed-green)]">[{rec.category}] </strong>{rec.message}
                      </div>
                    ))}
                  </div>
                )}
              </section>

              <section className="ed-card p-6 lg:col-span-7 space-y-5">
                <div>
                  <div className="ed-eyebrow text-[var(--ed-green)]">NON-FABRICATING BULLET ENHANCER</div>
                  <div className="mt-2 space-y-2.5">
                    {(previewReport.weakBullets || []).length === 0 ? (
                      <div className="flex items-center gap-2 text-sm text-[var(--ed-green)]"><CheckCircle2 className="h-4 w-4" /> All bullet points look clear and well-structured!</div>
                    ) : (
                      (previewReport.weakBullets || []).map((wb) => (
                        <div key={wb.id} className="rounded border border-[var(--ed-border)] bg-[var(--ed-bg)] p-3 text-[12.5px] space-y-1.5">
                          <div className="font-mono text-[10.5px] font-bold text-amber-600 dark:text-amber-300">{wb.issues.join(' • ')}</div>
                          <div className="text-[var(--ed-text-secondary)]">Before: {wb.original}</div>
                          <div className="font-medium text-[var(--ed-text)]">Suggested: {wb.suggested}</div>
                          <button type="button" onClick={() => applyBulletSuggestion(wb.original, wb.suggested)} className="cursor-pointer rounded bg-[var(--ed-green)] px-2.5 py-1 font-mono text-[10.5px] font-bold text-white">
                            Insert Suggestion for Review
                          </button>
                        </div>
                      ))
                    )}
                  </div>
                </div>

                {/* Explainable Company Matching */}
                <div className="border-t border-[var(--ed-border)] pt-4">
                  <div className="ed-eyebrow text-[var(--ed-green)]">EXPLAINABLE COMPANY MATCHING</div>
                  <p className="mt-1 text-[12px] text-[var(--ed-text-muted)]">Match % is a transparent alignment estimate (45% required skills, 20% preferred, 15% projects/experience, 20% academic eligibility) — never a selection guarantee.</p>
                  <div className="mt-3 space-y-3">
                    {previewMatches.map((m) => {
                      const eb = ELIG_BADGE[m.eligibilityStatus] || ELIG_BADGE.INSUFFICIENT_INFORMATION;
                      if (useStaticFallback) {
    const isAts = subTab === 'ats';
    return (
      <div className="mx-auto max-w-[1400px] px-4 py-6 sm:px-6 space-y-5">
        <div className="ed-card flex flex-wrap items-center justify-between gap-3 p-4 sm:p-5">
          <div>
            <div className="ed-eyebrow text-[var(--ed-green)]">PLACEMENT STUDIO</div>
            <h1 className="mt-1 text-xl font-bold text-[var(--ed-text)]">
              Company Vault &amp; ATS Resume Studio
            </h1>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setSubTab('directory')}
              className={`cursor-pointer rounded-[8px] px-3.5 py-2 font-mono text-[12px] font-semibold transition-colors duration-150 ease-out ${
                !isAts
                  ? 'bg-[var(--ed-green)] text-white'
                  : 'border border-[var(--ed-border)] bg-[var(--ed-bg)] text-[var(--ed-text-secondary)]'
              }`}
            >
              Company Vault
            </button>
            <button
              type="button"
              onClick={() => setSubTab('ats')}
              className={`cursor-pointer rounded-[8px] px-3.5 py-2 font-mono text-[12px] font-semibold transition-colors duration-150 ease-out ${
                isAts
                  ? 'bg-[var(--ed-green)] text-white'
                  : 'border border-[var(--ed-border)] bg-[var(--ed-bg)] text-[var(--ed-text-secondary)]'
              }`}
            >
              ATS Checker &amp; Enhancer
            </button>
          </div>
        </div>

        {isAts ? (
          <AtsAndFitStudio
            resumeText={staticResumeText}
            onChangeResumeText={setStaticResumeText}
            cgpa={staticCgpa}
            onChangeCgpa={setStaticCgpa}
            branch={staticBranch}
            onChangeBranch={setStaticBranch}
            atsAnalysis={staticAtsAnalysis}
            acceptedLineIds={staticAcceptedIds}
            onToggleAcceptLine={(id) =>
              setStaticAcceptedIds((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]))
            }
            onAcceptAllFixes={() =>
              setStaticAcceptedIds(
                staticAtsAnalysis.lineDiffs.filter((l) => l.isBullet && !l.isStrong).map((l) => l.id)
              )
            }
            onResetFixes={() => setStaticAcceptedIds([])}
            onOpenCompanyInVault={(cid) => {
              setStaticCompanyId(cid);
              setSubTab('directory');
            }}
            onPracticeCompanyInArena={() => onOpenProblem('')}
            onOpenStudyPathForGap={() => onOpenDoc('lang-sql')}
            onToast={onToast}
          />
        ) : (
          <CampusCompanyVault
            selectedCompanyId={staticCompanyId}
            onSelectCompanyId={setStaticCompanyId}
            atsAnalysis={staticAtsAnalysis}
            onOpenProblemInArena={(pid) => onOpenProblem(pid)}
            onPracticeCompanyInArena={() => onOpenProblem('')}
          />
        )}
      </div>
    );
  }

  return (
                        <div key={m.companySlug} className="rounded-[8px] border border-[var(--ed-border)] bg-[var(--ed-bg)] p-3.5 space-y-2">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div>
                              <span className="font-bold text-[15px] text-[var(--ed-text)]">{m.companyName}</span>
                              <span className={`ml-2 rounded border px-2 py-0.5 font-mono text-[10px] font-bold ${eb.cls}`}>{eb.label}</span>
                            </div>
                            <span className="font-mono text-xl font-bold text-[var(--ed-green)]">{m.matchPercentage}%</span>
                          </div>
                          <div className="text-[12px] text-[var(--ed-text-secondary)]">
                            {m.eligibilityReasons.join(' ')}
                          </div>
                          <div className="flex flex-wrap gap-1.5 font-mono text-[10.5px]">
                            {m.matchingSkills.map((sk) => <span key={`m-${sk}`} className="rounded bg-[var(--ed-green-soft)] px-1.5 py-0.5 text-[var(--ed-green)]">✓ {sk}</span>)}
                            {m.missingSkills.map((sk) => <span key={`x-${sk}`} className="rounded border border-[var(--ed-border)] px-1.5 py-0.5 text-[var(--ed-text-muted)]">+{sk}</span>)}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </section>
            </div>
          )}

          {/* Print-to-PDF sheet */}
          <div className="ats-print-sheet" aria-hidden="true">
            {editorText.split(/\r?\n/).map((line, i) => <div key={i}>{line || '\u00A0'}</div>)}
          </div>
        </div>
      )}

      {/* Report Modal */}
      {reportModal && (
        <div role="dialog" aria-modal="true" className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 px-4" onClick={() => setReportModal(null)}>
          <div className="w-full max-w-md rounded-[10px] border border-[var(--ed-border)] bg-[var(--ed-surface)] p-5 space-y-3" onClick={(e) => e.stopPropagation()}>
            <h3 className="font-bold text-[var(--ed-text)]">Report Inaccurate or Inappropriate Content</h3>
            <textarea rows={3} value={reportReason} onChange={(e) => setReportReason(e.target.value)} placeholder="Describe what looks inaccurate or inappropriate..." className="w-full rounded border border-[var(--ed-border)] bg-[var(--ed-bg)] p-2.5 text-[13px]" />
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setReportModal(null)} className="cursor-pointer rounded border border-[var(--ed-border)] px-3 py-1.5 font-mono text-xs">Cancel</button>
              <button type="button" onClick={handleSendReport} className="cursor-pointer rounded bg-rose-600 px-3 py-1.5 font-mono text-xs font-bold text-white">Submit Report</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
