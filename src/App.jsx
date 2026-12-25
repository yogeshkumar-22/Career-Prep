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
  const [revealPreview, setRevealPreview] = useState(false);

  useEffect(() => {
    if (!user) { setReadiness(null); return; }
    apiFetch('/me/profile').then((d) => setReadiness(d)).catch(() => {});
  }, [user]);

  const cards = [
    { id: 'academic', title: 'Academic Materials', icon: GraduationCap, desc: 'Semester-wise subjects, syllabus hierarchy, notes, PDFs, viva & quizzes.' },
    { id: 'docs', title: 'Tech Docs (19 Categories)', icon: BookOpen, desc: 'Beginner-to-advanced guides with highlighted code and common pitfalls.' },
    { id: 'coding', title: 'Coding Practice Arena', icon: Code2, desc: '20 DSA & SQL challenges with live Web Worker JS execution and SQL judging.' },
    { id: 'interview', title: 'Interview Preparation', icon: MessageSquareText, desc: '800+ Q&As across SQL, OS, DBMS, Java, Python, CN, DSA & HR mock drills.' },
    { id: 'placement', title: 'Placement Studio', icon: Briefcase, desc: 'Company directory, placement records, experiences, and prep checklists.' },
    { id: 'ats', title: 'ATS Checker & Enhancer', icon: FileCheck2, desc: 'PDF/DOCX upload, 10-dimension report, bullet enhancer & company match.' },
  ];

  return (
    <div className="pb-14">
      <section className="border-b border-[var(--ed-border)] bg-[var(--ed-surface)]">
        <div className="mx-auto max-w-[1400px] px-4 py-12 sm:px-6 lg:py-16">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <h1 className="text-3xl font-bold tracking-[-0.03em] text-[var(--ed-text)] sm:text-5xl">
                Study smarter. Code daily.{' '}
                <span className="text-[var(--ed-green)]">Crack placements.</span>
              </h1>
              <p className="mt-4 max-w-[54ch] text-[15.5px] leading-relaxed text-[var(--ed-text-secondary)]">
                One unified platform for semester notes, tech docs, 800+ interview Q&amp;As, live DSA &amp; SQL practice, and honest ATS resume feedback.
              </p>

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

            <div className="lg:col-span-5">
              <div className="ed-card overflow-hidden">
                <div className="flex items-center justify-between border-b border-[var(--ed-border)] bg-[var(--ed-bg)] px-4 py-2.5">
                  <div className="flex items-center gap-2 font-mono text-[11px] font-semibold text-[var(--ed-text-muted)]">
                    <span className="h-2 w-2 rounded-full bg-[var(--ed-green)]" />
                    <span>LIVE INTERVIEW SNIPPET • SQL #37</span>
                  </div>
                  <span className="rounded-[6px] border border-[var(--ed-green-border)] bg-[var(--ed-green-soft)] px-2 py-0.5 font-mono text-[10px] font-semibold text-[var(--ed-green)]">
                    AMAZON • MICROSOFT
                  </span>
                </div>
                <div className="p-5 space-y-4">
                  <div className="text-[14.5px] font-semibold leading-snug text-[var(--ed-text)]">
                    What does <code className="rounded bg-[var(--ed-subtle)] px-1.5 py-0.5 text-[12.5px]">NOT IN (SELECT winner_id FROM races)</code> return if <code className="rounded bg-[var(--ed-subtle)] px-1.5 py-0.5 text-[12.5px]">winner_id</code> has a NULL?
                  </div>
                  {revealPreview ? (
                    <div className="rounded-[8px] border border-[var(--ed-green-border)] bg-[var(--ed-green-soft)] p-3.5 text-[13px] leading-relaxed text-[var(--ed-text)]">
                      <strong>Empty set (0 rows).</strong> SQL three-valued logic evaluates <code className="font-mono text-[12px]">id != NULL</code> as <code className="font-mono text-[12px]">UNKNOWN</code>. Fix with <code className="font-mono text-[12px]">WHERE winner_id IS NOT NULL</code> or <code className="font-mono text-[12px]">NOT EXISTS</code>.
                    </div>
                  ) : (
                    <div className="rounded-[8px] border border-dashed border-[var(--ed-border)] bg-[var(--ed-bg)] p-3.5 font-mono text-[12px] text-[var(--ed-text-muted)]">
                      Click reveal to test your intuition before checking the answer.
                    </div>
                  )}
                  <div className="flex items-center justify-between pt-1">
                    <button
                      type="button"
                      onClick={() => setRevealPreview((p) => !p)}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-[8px] border border-[var(--ed-border)] bg-[var(--ed-bg)] px-3 py-1.5 font-mono text-[11.5px] font-semibold text-[var(--ed-text)] transition-colors duration-150 ease-out hover:border-[var(--ed-green)]"
                    >
                      {revealPreview ? <><EyeOff className="h-3.5 w-3.5" /><span>Hide Answer</span></> : <><Eye className="h-3.5 w-3.5 text-[var(--ed-green)]" /><span>Reveal Answer</span></>}
                    </button>
                    <button
                      type="button"
                      onClick={() => onNavigate({ portal: 'interview' })}
                      className="inline-flex cursor-pointer items-center gap-1 font-mono text-[11.5px] font-semibold text-[var(--ed-green)] hover:underline"
                    >
                      <span>Open Interview Bank</span>
                      <ArrowRight className="h-3 w-3" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-[1400px] px-4 pt-8 sm:px-6 space-y-8">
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
