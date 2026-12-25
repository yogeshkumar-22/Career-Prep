import React, { useEffect, useState, useCallback } from 'react';
import { User, Bookmark, Trash2, ArrowRight, Save, ShieldCheck } from 'lucide-react';
import { apiFetch } from '../../api/client';

export default function StudentProfileView({ user, onRequireAuth, onNavigate, onLogout, onToast }) {
  const [data, setData] = useState(null);
  const [skillsInput, setSkillsInput] = useState('');
  const [cgpaInput, setCgpaInput] = useState('');
  const [semInput, setSemInput] = useState(1);
  const [error, setError] = useState(null);

  const load = useCallback(async () => {
    if (!user) return;
    try {
      const res = await apiFetch('/me/profile');
      setData(res);
      setSkillsInput((res.skills || []).map((s) => s.skill_name).join(', '));
      setCgpaInput(res.academicProfile?.cgpa ?? '');
      setSemInput(res.academicProfile?.semesterNumber || 1);
    } catch (err) {
      setError(err.message);
    }
  }, [user]);

  useEffect(() => { load(); }, [load]);

  if (!user) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center">
        <div className="ed-card p-10 space-y-4">
          <User className="mx-auto h-10 w-10 text-[var(--ed-green)]" />
          <h1 className="text-2xl font-bold text-[var(--ed-text)]">Unified Student Profile</h1>
          <p className="text-[14.5px] text-[var(--ed-text-secondary)]">
            Sign in or create an account to connect Academic progress, Tech Docs, Coding Arena, Mock Interviews, Resume History, and Company Prep in one private dashboard.
          </p>
          <button type="button" onClick={onRequireAuth} className="cursor-pointer rounded-[6px] bg-[var(--ed-green)] px-5 py-2.5 font-mono text-[12.5px] font-bold text-white">
            Sign In / Register
          </button>
        </div>
      </div>
    );
  }

  const handleSaveSkills = async () => {
    const list = skillsInput.split(',').map((s) => s.trim()).filter(Boolean);
    try {
      await apiFetch('/me/skills', { method: 'PUT', body: { skills: list } });
      onToast('Skills updated');
      load();
    } catch (err) {
      onToast(err.message);
    }
  };

  const handleSaveAcademic = async () => {
    if (!data?.academicProfile) return;
    try {
      await apiFetch('/me/academic-profile', {
        method: 'PUT',
        body: {
          programId: data.academicProfile.programId,
          regulationId: data.academicProfile.regulationId,
          semesterNumber: Number(semInput),
          cgpa: cgpaInput === '' ? null : Number(cgpaInput),
        },
      });
      onToast('Academic profile saved');
      load();
    } catch (err) {
      onToast(err.message);
    }
  };

  const handleRemoveBookmark = async (id) => {
    try {
      await apiFetch(`/me/bookmarks/${encodeURIComponent(id)}`, { method: 'DELETE' });
      load();
    } catch (err) {
      onToast(err.message);
    }
  };

  const r = data?.readiness;

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 space-y-6">
      {error && <div className="ed-card border-rose-500/40 bg-rose-500/10 p-4 text-sm text-rose-500">{error}</div>}

      <section className="ed-card flex flex-wrap items-center justify-between gap-4 p-6">
        <div>
          <div className="ed-eyebrow text-[var(--ed-green)]">MODULE 6 // UNIFIED STUDENT PROFILE</div>
          <h1 className="mt-1 text-2xl font-bold text-[var(--ed-text)]">{user.fullName}</h1>
          <div className="mt-1 flex flex-wrap items-center gap-2 font-mono text-[12px] text-[var(--ed-text-secondary)]">
            <span>{user.email}</span>
            <span className="inline-flex items-center gap-1 rounded bg-[var(--ed-green-soft)] px-2 py-0.5 text-[10.5px] font-bold text-[var(--ed-green)]">
              <ShieldCheck className="h-3 w-3" /> {user.roles.join(', ')}
            </span>
          </div>
          {data?.academicProfile && (
            <div className="mt-1.5 text-[13px] text-[var(--ed-text-muted)]">
              {data.academicProfile.programName} • Semester {data.academicProfile.semesterNumber}
            </div>
          )}
        </div>
        <button type="button" onClick={onLogout} className="cursor-pointer rounded-[6px] border border-[var(--ed-border)] bg-[var(--ed-bg)] px-4 py-2 font-mono text-[12px] font-bold text-[var(--ed-text-secondary)] hover:text-rose-500">
          Sign Out
        </button>
      </section>

      {/* Placement Readiness Dashboard */}
      {r && (
        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[
            { label: 'Academic Progress (Current Sem)', val: `${r.academic.pct}%`, sub: `${r.academic.completed}/${r.academic.total} topics completed`, pct: r.academic.pct },
            { label: 'DSA Coding Practice', val: `${r.dsa.pct}%`, sub: `${r.dsa.solved}/${r.dsa.total} problems accepted`, pct: r.dsa.pct },
            { label: 'Tech Docs Progress', val: `${r.techDocs.pct}%`, sub: `${r.techDocs.completed}/${r.techDocs.total} topics completed`, pct: r.techDocs.pct },
            { label: 'Interview Practice', val: `${r.interview.mockSessionsCompleted}`, sub: 'Mock interview sessions started/done', pct: Math.min(100, r.interview.mockSessionsCompleted * 20) },
            { label: 'Resume Quality (Internal Est.)', val: r.resume.latestScore != null ? `${r.resume.latestScore}/100` : '—', sub: r.resume.lastAnalyzedAt ? `Last scan: ${r.resume.lastAnalyzedAt}` : 'Upload resume in Placement Studio', pct: r.resume.latestScore || 0 },
            { label: 'Company Prep Started', val: `${r.companyPrep.companiesStarted}/${r.companyPrep.totalCompanies}`, sub: 'Companies with checklist items done', pct: r.companyPrep.totalCompanies ? Math.round((r.companyPrep.companiesStarted / r.companyPrep.totalCompanies) * 100) : 0 },
          ].map((card) => (
            <div key={card.label} className="ed-card p-5">
              <div className="font-mono text-[11px] font-bold text-[var(--ed-text-muted)] uppercase">{card.label}</div>
              <div className="mt-1.5 ed-stat text-3xl text-[var(--ed-green)]">{card.val}</div>
              <div className="mt-1 text-[12.5px] text-[var(--ed-text-secondary)]">{card.sub}</div>
              <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-[var(--ed-border)]">
                <div className="h-full bg-[var(--ed-green)]" style={{ width: `${card.pct}%` }} />
              </div>
            </div>
          ))}
        </section>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Academic & Skills Editor */}
        <section className="ed-card p-6 space-y-4">
          <h2 className="text-lg font-bold text-[var(--ed-text)]">Academic Settings &amp; Technical Skills</h2>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-mono text-[11px] font-bold text-[var(--ed-text-muted)]">CURRENT SEMESTER</label>
              <select value={semInput} onChange={(e) => setSemInput(Number(e.target.value))} className="mt-1 h-9 w-full rounded-[6px] border border-[var(--ed-border)] bg-[var(--ed-bg)] px-2.5 text-[13px]">
                {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => <option key={n} value={n}>Semester {n}</option>)}
              </select>
            </div>
            <div>
              <label className="block font-mono text-[11px] font-bold text-[var(--ed-text-muted)]">CGPA (OPTIONAL)</label>
              <input type="number" step="0.01" min="0" max="10" value={cgpaInput} onChange={(e) => setCgpaInput(e.target.value)} className="mt-1 h-9 w-full rounded-[6px] border border-[var(--ed-border)] bg-[var(--ed-bg)] px-3 text-[13px]" />
            </div>
          </div>
          <button type="button" onClick={handleSaveAcademic} className="inline-flex cursor-pointer items-center gap-1.5 rounded-[6px] bg-[var(--ed-green)] px-3.5 py-1.5 font-mono text-[12px] font-bold text-white">
            <Save className="h-3.5 w-3.5" />
            <span>Save Academic Profile</span>
          </button>

          <div className="border-t border-[var(--ed-border)] pt-4">
            <label className="block font-mono text-[11px] font-bold text-[var(--ed-text-muted)]">SKILLS &amp; LANGUAGES (COMMA-SEPARATED)</label>
            <textarea rows={2} value={skillsInput} onChange={(e) => setSkillsInput(e.target.value)} placeholder="Python, C++, SQL, React, Docker..." className="mt-1 w-full rounded-[6px] border border-[var(--ed-border)] bg-[var(--ed-bg)] p-2.5 text-[13px]" />
            <button type="button" onClick={handleSaveSkills} className="mt-2 inline-flex cursor-pointer items-center gap-1.5 rounded-[6px] border border-[var(--ed-green)] bg-[var(--ed-green-soft)] px-3.5 py-1.5 font-mono text-[12px] font-bold text-[var(--ed-green)]">
              Save Skills
            </button>
          </div>
        </section>

        {/* Resume History & Bookmarks */}
        <section className="ed-card p-6 space-y-5">
          <div>
            <h2 className="text-lg font-bold text-[var(--ed-text)]">Resume Analysis History</h2>
            {(r?.resume?.history || []).length === 0 ? (
              <p className="mt-2 text-[13px] text-[var(--ed-text-muted)]">No saved scans yet.</p>
            ) : (
              <ul className="mt-2 divide-y divide-[var(--ed-border)] text-[13px]">
                {r.resume.history.map((h) => (
                  <li key={h.id} className="flex justify-between py-2">
                    <span>{h.resume_title} (v{h.version_number})</span>
                    <span className="font-mono font-bold text-[var(--ed-green)]">{h.overall_score}/100</span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="border-t border-[var(--ed-border)] pt-4">
            <div className="flex items-center gap-2 font-bold text-[var(--ed-text)]">
              <Bookmark className="h-4 w-4 text-[var(--ed-green)]" />
              <span>Saved Bookmarks ({(data?.bookmarks || []).length})</span>
            </div>
            <div className="mt-2 max-h-48 divide-y divide-[var(--ed-border)] overflow-y-auto">
              {(data?.bookmarks || []).map((bm) => (
                <div key={bm.id} className="flex items-center justify-between gap-2 py-2 text-[13px]">
                  <button type="button" onClick={() => onNavigate(bm.route)} className="min-w-0 flex-1 cursor-pointer text-left hover:text-[var(--ed-green)]">
                    <div className="truncate font-medium">{bm.title}</div>
                    <div className="font-mono text-[10.5px] text-[var(--ed-text-muted)]">{bm.bookmark_type} • {bm.meta}</div>
                  </button>
                  <button type="button" aria-label="Delete bookmark" onClick={() => handleRemoveBookmark(bm.id)} className="cursor-pointer p-1 text-[var(--ed-text-muted)] hover:text-rose-500">
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                  <ArrowRight className="h-3.5 w-3.5 text-[var(--ed-text-muted)]" />
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
