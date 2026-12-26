import React, { useEffect, useState, useCallback, Suspense } from 'react';
import { Check, GraduationCap, BookOpen, Code2, MessageSquareText, Briefcase, FileCheck2, ArrowRight, Search, Eye, EyeOff } from 'lucide-react';

import { apiFetch, setAuthToken } from './api/client';
import EdTechNavbar from './components/edtech/EdTechNavbar';
import EdTechFooter from './components/edtech/EdTechFooter';
import GlobalSearchModal from './components/edtech/GlobalSearchModal';
import AuthModal from './components/auth/AuthModal';

const AcademicMaterialsView = React.lazy(() => import('./components/academic/AcademicMaterialsView'));
const TechDocsV2View = React.lazy(() => import('./components/docs/TechDocsV2View'));
const CodingArena = React.lazy(() => import('./components/placement/CodingArena'));
const InterviewPrepV2View = React.lazy(() => import('./components/interview/InterviewPrepV2View'));
const PlacementStudioView = React.lazy(() => import('./components/placement/PlacementStudioView'));
const StudentProfileView = React.lazy(() => import('./components/profile/StudentProfileView'));
const AdminDashboardView = React.lazy(() => import('./components/admin/AdminDashboardView'));

function LoadingModule() {
  return (
    <div className="mx-auto max-w-[1400px] px-4 py-8 sm:px-6 space-y-6" aria-busy="true" aria-label="Loading module">
      <div className="ed-card p-6 space-y-3">
        <div className="ed-skeleton h-3.5 w-36" />
        <div className="ed-skeleton h-7 w-72 max-w-full" />
        <div className="ed-skeleton h-4 w-96 max-w-full" />
      </div>
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="ed-card p-4 space-y-2.5 lg:col-span-3">
          <div className="ed-skeleton h-4 w-28" />
          <div className="ed-skeleton h-9 w-full" />
          <div className="ed-skeleton h-9 w-full" />
          <div className="ed-skeleton h-9 w-full" />
        </div>
        <div className="ed-card p-6 space-y-4 lg:col-span-9">
          <div className="ed-skeleton h-6 w-64 max-w-full" />
          <div className="ed-skeleton h-4 w-full" />
          <div className="ed-skeleton h-4 w-5/6" />
          <div className="ed-skeleton h-40 w-full" />
        </div>
      </div>
    </div>
  );
}

function DashboardHome({ user, onNavigate, onOpenSearch, onOpenAuth }) {
  const [readiness, setReadiness] = useState(null);
  const [snippetTab, setSnippetTab] = useState('sql');

  useEffect(() => {
    if (!user) { setReadiness(null); return; }
    apiFetch('/me/profile').then((d) => setReadiness(d)).catch(() => {});
  }, [user]);

  const cards = [
    { id: 'academic', title: 'Academic Materials', icon: GraduationCap, desc: 'Semester-wise subjects, syllabus hierarchy, notes, PDFs, viva & quizzes.' },
    { id: 'docs', title: 'Tech Docs (8 Languages)', icon: BookOpen, desc: 'Section-by-section tutorials for Python, C, C++, Java, JS, TS, SQL & Go.' },
    { id: 'coding', title: 'Coding Practice Arena', icon: Code2, desc: '20 DSA & SQL challenges with live Web Worker JS execution and SQL judging.' },
    { id: 'interview', title: 'Interview Preparation', icon: MessageSquareText, desc: '825+ Q&As across SQL, OS, DBMS, Java, Python, CN, DSA & HR mock drills.' },
    { id: 'placement', title: 'Placement Studio', icon: Briefcase, desc: 'Company directory, placement records, experiences, and prep checklists.' },
    { id: 'ats', title: 'ATS Checker & Enhancer', icon: FileCheck2, desc: 'PDF/DOCX upload, 10-dimension report, bullet enhancer & company match.' },
  ];

  const roadmapYears = [
    { yr: 'Year 1', sems: 'Sem 1–2', semNumber: 1, focus: 'C, Python & Math' },
    { yr: 'Year 2', sems: 'Sem 3–4', semNumber: 3, focus: 'DSA, OOP & OS' },
    { yr: 'Year 3', sems: 'Sem 5–6', semNumber: 5, focus: 'DBMS, SQL & CN' },
    { yr: 'Year 4', sems: 'Sem 7–8', semNumber: 7, focus: 'SysDesign & ML' },
  ];

  const quickCompanies = [
    { id: 'atlassian', name: 'Atlassian' },
    { id: 'amazon', name: 'Amazon' },
    { id: 'microsoft', name: 'Microsoft' },
    { id: 'razorpay', name: 'Razorpay' },
    { id: 'jpmorgan', name: 'JP Morgan' },
    { id: 'tcs-prime', name: 'TCS Prime' },
  ];

  return (
    <div className="pb-14">
      {/* Split Bento Hero */}
      <section className="border-b border-[var(--ed-border)] bg-[var(--ed-surface)]">
        <div className="mx-auto max-w-[1400px] px-4 py-10 sm:px-6 lg:py-14">
          <div className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-12">
            <div className="ed-card flex flex-col justify-between p-6 sm:p-8 lg:col-span-7">
              <div>
                <h1 className="text-3xl font-bold tracking-[-0.03em] text-[var(--ed-text)] sm:text-5xl">
                  Master engineering.{' '}
                  <span className="text-[var(--ed-green)]">Crack campus placements.</span>
                </h1>
                <p className="mt-4 max-w-[54ch] text-[15.5px] leading-relaxed text-[var(--ed-text-secondary)]">
                  Semesters 1–8 notes, 8-language section tutorials, 825+ interview Q&amp;As, live DSA &amp; SQL practice, and honest ATS resume feedback.
                </p>
              </div>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => onNavigate({ portal: 'interview' })}
                  className="inline-flex cursor-pointer items-center gap-2 rounded-[8px] bg-[var(--ed-green)] px-5 py-2.5 text-[14px] font-semibold text-white transition-colors duration-150 ease-out hover:bg-[var(--ed-green-hover)]"
                >
                  <span>Start Preparing</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate({ portal: 'docs' })}
                  className="inline-flex cursor-pointer items-center gap-2 rounded-[8px] border border-[var(--ed-border)] bg-[var(--ed-bg)] px-4 py-2.5 text-[14px] font-medium text-[var(--ed-text)] transition-colors duration-150 ease-out hover:border-[var(--ed-border-strong)] hover:bg-[var(--ed-hover)]"
                >
                  <BookOpen className="h-4 w-4 text-[var(--ed-text-muted)]" />
                  <span>Browse Tech Docs</span>
                </button>
                <button
                  type="button"
                  onClick={onOpenSearch}
                  aria-label="Open global search"
                  className="inline-flex cursor-pointer items-center gap-2 rounded-[8px] border border-[var(--ed-border)] bg-[var(--ed-surface)] px-3.5 py-2.5 font-mono text-[12px] text-[var(--ed-text-muted)] transition-colors duration-150 ease-out hover:border-[var(--ed-green)] hover:text-[var(--ed-text)]"
                >
                  <Search className="h-3.5 w-3.5" />
                  <span>Ctrl K</span>
                </button>
                {!user && (
                  <button
                    type="button"
                    onClick={onOpenAuth}
                    className="cursor-pointer font-mono text-[12px] font-semibold text-[var(--ed-green)] hover:underline"
                  >
                    Sign In →
                  </button>
                )}
              </div>
            </div>

            {/* Interactive Live Code Snippet Card */}
            <div className="flex flex-col justify-between overflow-hidden rounded-[12px] border border-[var(--ed-border)] bg-[var(--ed-code-bg)] p-5 text-[var(--ed-code-text)] lg:col-span-5">
              <div>
                <div className="flex items-center justify-between gap-2 border-b border-white/10 pb-3">
                  <div className="flex items-center gap-1.5 font-mono text-[11px] font-semibold text-[#4ADE80]">
                    <span className="h-2 w-2 rounded-full bg-[#22C55E]" />
                    <span>LIVE SNIPPET</span>
                  </div>
                  <div className="flex gap-1 rounded-[6px] bg-white/5 p-0.5 font-mono text-[11px]">
                    <button
                      type="button"
                      onClick={() => setSnippetTab('sql')}
                      className={`cursor-pointer rounded-[5px] px-2.5 py-1 transition-colors ${
                        snippetTab === 'sql' ? 'bg-[var(--ed-green)] text-white font-semibold' : 'text-zinc-400 hover:text-white'
                      }`}
                    >
                      SQL
                    </button>
                    <button
                      type="button"
                      onClick={() => setSnippetTab('python')}
                      className={`cursor-pointer rounded-[5px] px-2.5 py-1 transition-colors ${
                        snippetTab === 'python' ? 'bg-[var(--ed-green)] text-white font-semibold' : 'text-zinc-400 hover:text-white'
                      }`}
                    >
                      Python
                    </button>
                  </div>
                </div>

                {snippetTab === 'sql' ? (
                  <pre className="mt-4 overflow-x-auto font-mono text-[12px] leading-relaxed text-zinc-200">
                    <code>{`WITH Ranked AS (\n  SELECT name, salary,\n         DENSE_RANK() OVER (\n           ORDER BY salary DESC\n         ) AS rnk\n  FROM employees\n)\nSELECT * FROM Ranked WHERE rnk = 2;`}</code>
                  </pre>
                ) : (
                  <pre className="mt-4 overflow-x-auto font-mono text-[12px] leading-relaxed text-zinc-200">
                    <code>{`def fib_gen(limit):\n    a, b = 0, 1\n    for _ in range(limit):\n        yield a\n        a, b = b, a + b\n\nprint(list(fib_gen(6)))\n# [0, 1, 1, 2, 3, 5]`}</code>
                  </pre>
                )}
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-3 font-mono text-[11.5px]">
                <span className="text-zinc-400">
                  {snippetTab === 'sql' ? '✓ 2nd Highest Salary (CTE)' : '✓ O(1) Memory Generator'}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    onNavigate(
                      snippetTab === 'sql'
                        ? { portal: 'coding', problemSlug: 'sql-second-max-salary' }
                        : { portal: 'docs', techSlug: 'lang-python' }
                    )
                  }
                  className="cursor-pointer font-semibold text-[#4ADE80] hover:underline"
                >
                  {snippetTab === 'sql' ? 'Solve in Arena →' : 'Open Python Docs →'}
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-[1400px] px-4 pt-8 sm:px-6 space-y-8">
        {/* 4-Tile Telemetry KPI Strip */}
        <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {[
            { val: '825+', lbl: 'Interview Q&As', target: { portal: 'interview' } },
            { val: '8 Langs', lbl: 'Section-by-Section Docs', target: { portal: 'docs' } },
            { val: '20 OAs', lbl: 'DSA & SQL Challenges', target: { portal: 'coding' } },
            { val: '11 Branches', lbl: 'Semesters 1–8 Subjects', target: { portal: 'academic' } },
          ].map((kpi) => (
            <button
              key={kpi.lbl}
              type="button"
              onClick={() => onNavigate(kpi.target)}
              className="ed-card-hover cursor-pointer p-4 text-left"
            >
              <div className="ed-stat text-2xl text-[var(--ed-green)]">{kpi.val}</div>
              <div className="mt-0.5 text-[12.5px] font-medium text-[var(--ed-text-secondary)]">{kpi.lbl}</div>
            </button>
          ))}
        </section>

        {readiness && (
          <section className="ed-card p-5 sm:p-6">
            <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
              <div>
                <div className="ed-eyebrow text-[var(--ed-green)]">RESUME WHERE YOU LEFT OFF • {user.fullName.toUpperCase()}</div>
                <div className="mt-1 text-sm text-[var(--ed-text-secondary)]">
                  {readiness.academicProfile
                    ? `${readiness.academicProfile.programName} • Semester ${readiness.academicProfile.semesterNumber}`
                    : 'Complete your academic profile to auto-load your semester subjects.'}
                </div>
              </div>
              <div className="grid flex-1 grid-cols-2 gap-3 sm:grid-cols-4 lg:max-w-2xl">
                <div className="rounded-[8px] border border-[var(--ed-border)] bg-[var(--ed-bg)] p-3">
                  <div className="flex items-center justify-between font-mono text-[10.5px] text-[var(--ed-text-muted)]"><span>ACADEMIC</span><span className="font-bold text-[var(--ed-text)]">{readiness.readiness.academic.pct}%</span></div>
                  <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-[var(--ed-border)]"><div className="h-full rounded-full bg-[var(--ed-green)]" style={{ width: `${readiness.readiness.academic.pct}%` }} /></div>
                </div>
                <div className="rounded-[8px] border border-[var(--ed-border)] bg-[var(--ed-bg)] p-3">
                  <div className="flex items-center justify-between font-mono text-[10.5px] text-[var(--ed-text-muted)]"><span>DSA</span><span className="font-bold text-[var(--ed-text)]">{readiness.readiness.dsa.solved}/{readiness.readiness.dsa.total}</span></div>
                  <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-[var(--ed-border)]"><div className="h-full rounded-full bg-[var(--ed-green)]" style={{ width: `${readiness.readiness.dsa.total ? Math.round((readiness.readiness.dsa.solved / readiness.readiness.dsa.total) * 100) : 0}%` }} /></div>
                </div>
                <div className="rounded-[8px] border border-[var(--ed-border)] bg-[var(--ed-bg)] p-3">
                  <div className="flex items-center justify-between font-mono text-[10.5px] text-[var(--ed-text-muted)]"><span>DOCS</span><span className="font-bold text-[var(--ed-text)]">{readiness.readiness.techDocs.completed}/{readiness.readiness.techDocs.total}</span></div>
                  <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-[var(--ed-border)]"><div className="h-full rounded-full bg-[var(--ed-green)]" style={{ width: `${readiness.readiness.techDocs.total ? Math.round((readiness.readiness.techDocs.completed / readiness.readiness.techDocs.total) * 100) : 0}%` }} /></div>
                </div>
                <div className="rounded-[8px] border border-[var(--ed-border)] bg-[var(--ed-bg)] p-3">
                  <div className="flex items-center justify-between font-mono text-[10.5px] text-[var(--ed-text-muted)]"><span>RESUME</span><span className="font-bold text-[var(--ed-text)]">{readiness.readiness.resume.latestScore ?? '—'}</span></div>
                  <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-[var(--ed-border)]"><div className="h-full rounded-full bg-[var(--ed-green)]" style={{ width: `${readiness.readiness.resume.latestScore || 0}%` }} /></div>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* 4-Year Academic Roadmap + Interview Tomorrow Quick-Jump */}
        <section className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          <div className="ed-card p-5 lg:col-span-7">
            <div className="flex items-center justify-between">
              <div className="ed-eyebrow text-[var(--ed-text-muted)]">4-YEAR ACADEMIC ROADMAP</div>
              <button
                type="button"
                onClick={() => onNavigate({ portal: 'academic' })}
                className="cursor-pointer font-mono text-[11.5px] font-semibold text-[var(--ed-green)] hover:underline"
              >
                All 8 Semesters →
              </button>
            </div>
            <div className="mt-3.5 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              {roadmapYears.map((y) => (
                <button
                  key={y.yr}
                  type="button"
                  onClick={() => onNavigate({ portal: 'academic', semNumber: y.semNumber })}
                  className="cursor-pointer rounded-[8px] border border-[var(--ed-border)] bg-[var(--ed-bg)] p-3 text-left transition-colors duration-150 ease-out hover:border-[var(--ed-green)]"
                >
                  <div className="font-mono text-[10.5px] font-semibold text-[var(--ed-green)]">{y.sems}</div>
                  <div className="mt-1 text-[14px] font-bold text-[var(--ed-text)]">{y.yr}</div>
                  <div className="mt-0.5 text-[12px] text-[var(--ed-text-secondary)]">{y.focus}</div>
                </button>
              ))}
            </div>
          </div>

          <div className="ed-card flex flex-col justify-between p-5 lg:col-span-5">
            <div>
              <div className="flex items-center justify-between">
                <div className="ed-eyebrow text-[var(--ed-text-muted)]">INTERVIEW TOMORROW?</div>
                <span className="rounded-[6px] bg-[var(--ed-green-soft)] px-2 py-0.5 font-mono text-[10px] font-semibold text-[var(--ed-green)]">
                  COMPANY VAULT
                </span>
              </div>
              <p className="mt-1.5 text-[13px] text-[var(--ed-text-secondary)]">
                Jump directly to campus CTCs, CGPA cutoffs, and past interview rounds:
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                {quickCompanies.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => onNavigate({ portal: 'placement', placementTab: 'company', companySlug: c.id })}
                    className="cursor-pointer rounded-full border border-[var(--ed-border)] bg-[var(--ed-bg)] px-3 py-1 font-mono text-[11.5px] font-medium text-[var(--ed-text)] transition-colors duration-150 ease-out hover:border-[var(--ed-green)] hover:text-[var(--ed-green)]"
                  >
                    {c.name}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Core Platform Modules */}
        <section className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {cards.map((c) => {
            const Icon = c.icon;
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => onNavigate(c.id === 'ats' ? { portal: 'placement', placementTab: 'ats' } : { portal: c.id })}
                className="ed-card-hover group flex cursor-pointer flex-col justify-between p-6 text-left"
              >
                <div>
                  <div className="flex h-9 w-9 items-center justify-center rounded-[8px] border border-[var(--ed-green-border)] bg-[var(--ed-green-soft)] text-[var(--ed-green)]">
                    <Icon className="h-4.5 w-4.5" />
                  </div>
                  <h2 className="mt-4 text-[16.5px] font-bold text-[var(--ed-text)]">{c.title}</h2>
                  <p className="mt-1.5 text-[13.5px] leading-relaxed text-[var(--ed-text-secondary)]">{c.desc}</p>
                </div>
                <div className="mt-4 inline-flex items-center gap-1 font-mono text-[12px] font-semibold text-[var(--ed-green)]">
                  <span>Open Module</span>
                  <ArrowRight className="h-3.5 w-3.5 transition-transform duration-150 ease-out group-hover:translate-x-0.5" />
                </div>
              </button>
            );
          })}
        </section>
      </div>
    </div>
  );
}

export default function App() {
  const [theme, setTheme] = useState(() => {
    try { return localStorage.getItem('campusstack-theme') || 'light'; } catch { return 'light'; }
  });
  const [activePortal, setActivePortal] = useState('home');
  const [routeParams, setRouteParams] = useState({});
  const [user, setUser] = useState(null);
  const [authOpen, setAuthOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [toast, setToast] = useState(null);
  const [solvedProblemIds, setSolvedProblemIds] = useState(() => {
    try {
      const raw = localStorage.getItem('campusstack-solved-problems');
      return raw ? JSON.parse(raw) : [];
    } catch { return []; }
  });

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    try { localStorage.setItem('campusstack-theme', theme); } catch { /* ignore */ }
  }, [theme]);

  useEffect(() => {
    try { localStorage.setItem('campusstack-solved-problems', JSON.stringify(solvedProblemIds)); } catch { /* ignore */ }
  }, [solvedProblemIds]);

  // Restore session if cookie/token exists
  useEffect(() => {
    apiFetch('/auth/me').then((d) => setUser(d.user)).catch(() => setUser(null));
  }, []);

  useEffect(() => {
    const onKey = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((p) => !p);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const triggerToast = useCallback((msg) => setToast(msg), []);
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 3200);
    return () => clearTimeout(t);
  }, [toast]);

  const handleNavigate = useCallback((target) => {
    const portal = typeof target === 'string' ? target : (target?.portal || 'home');
    setActivePortal(portal);
    setRouteParams(typeof target === 'object' ? target : {});
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleLogout = async () => {
    try { await apiFetch('/auth/logout', { method: 'POST' }); } catch { /* ignore */ }
    setAuthToken(null);
    setUser(null);
    setActivePortal('home');
    triggerToast('Signed out');
  };

  return (
    <div className="min-h-screen bg-[var(--ed-bg)] text-[var(--ed-text)]">
      <EdTechNavbar
        activePortal={activePortal}
        onSelectPortal={(p) => handleNavigate({ portal: p })}
        onOpenSearch={() => setSearchOpen(true)}
        theme={theme}
        onToggleTheme={() => setTheme((p) => (p === 'dark' ? 'light' : 'dark'))}
        user={user}
        onOpenAuth={() => setAuthOpen(true)}
      />

      <main className="min-h-[calc(100vh-220px)]">
        {activePortal === 'home' && (
          <DashboardHome
            user={user}
            onNavigate={handleNavigate}
            onOpenSearch={() => setSearchOpen(true)}
            onOpenAuth={() => setAuthOpen(true)}
          />
        )}

        <Suspense fallback={<LoadingModule />}>
          {activePortal === 'academic' && (
            <AcademicMaterialsView
              user={user}
              initialSubjectId={routeParams.subjectId || null}
              initialSemNumber={routeParams.semNumber || null}
              onOpenProblem={(slug) => handleNavigate({ portal: 'coding', problemSlug: slug })}
              onOpenDoc={(techSlug, docTopicSlug = null) => handleNavigate({ portal: 'docs', techSlug, docTopicSlug })}
              onOpenInterviewTopic={(topic) => handleNavigate({ portal: 'interview', topic })}
              onRequireAuth={() => setAuthOpen(true)}
              onToast={triggerToast}
            />
          )}

          {activePortal === 'docs' && (
            <TechDocsV2View
              user={user}
              initialTechSlug={routeParams.techSlug || 'lang-python'}
              initialTopicSlug={routeParams.docTopicSlug || null}
              onOpenProblem={(slug) => handleNavigate({ portal: 'coding', problemSlug: slug })}
              onOpenSubject={(subjectId, semNumber) => handleNavigate({ portal: 'academic', subjectId, semNumber })}
              onRequireAuth={() => setAuthOpen(true)}
              onToast={triggerToast}
            />
          )}

          {activePortal === 'coding' && (
            <CodingArena
              initialProblemId={routeParams.problemSlug || undefined}
              solvedProblemIds={solvedProblemIds}
              onMarkProblemSolved={(pid) => setSolvedProblemIds((prev) => (prev.includes(pid) ? prev : [...prev, pid]))}
              onOpenCompanyInVault={(cid) => handleNavigate({ portal: 'placement', placementTab: 'company', companySlug: cid })}
              onToast={triggerToast}
            />
          )}

          {activePortal === 'interview' && (
            <InterviewPrepV2View
              user={user}
              initialTopic={routeParams.topic || ''}
              initialQuery={routeParams.q || ''}
              onRequireAuth={() => setAuthOpen(true)}
              onToast={triggerToast}
            />
          )}

          {activePortal === 'placement' && (
            <PlacementStudioView
              user={user}
              initialTab={routeParams.placementTab || 'directory'}
              initialCompanySlug={routeParams.companySlug || null}
              onOpenProblem={(slug) => handleNavigate({ portal: 'coding', problemSlug: slug })}
              onOpenDoc={(slug) => handleNavigate({ portal: 'docs', techSlug: slug })}
              onRequireAuth={() => setAuthOpen(true)}
              onToast={triggerToast}
            />
          )}

          {activePortal === 'profile' && (
            <StudentProfileView
              user={user}
              onRequireAuth={() => setAuthOpen(true)}
              onNavigate={handleNavigate}
              onLogout={handleLogout}
              onToast={triggerToast}
            />
          )}

          {activePortal === 'admin' && (
            <AdminDashboardView user={user} onToast={triggerToast} />
          )}
        </Suspense>
      </main>

      <EdTechFooter
        theme={theme}
        onToggleTheme={() => setTheme((p) => (p === 'dark' ? 'light' : 'dark'))}
        onSelectPortal={(p) => handleNavigate({ portal: p === 'semesters' ? 'academic' : p })}
      />

      <GlobalSearchModal isOpen={searchOpen} onClose={() => setSearchOpen(false)} onNavigate={handleNavigate} />
      <AuthModal isOpen={authOpen} onClose={() => setAuthOpen(false)} onAuthenticated={(u) => { setUser(u); triggerToast(`Signed in as ${u.fullName}`); }} />

      {toast && (
        <div role="status" aria-live="polite" className="fixed right-4 bottom-4 z-50 flex items-center gap-2.5 rounded-[8px] border border-[var(--ed-green-border)] bg-[var(--ed-surface)] px-4 py-2.5 font-mono text-xs font-bold text-[var(--ed-text)] shadow-lg">
          <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[var(--ed-green)] text-white">
            <Check className="h-3 w-3" />
          </span>
          <span>{toast}</span>
        </div>
      )}
    </div>
  );
}
