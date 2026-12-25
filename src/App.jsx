import React, { useEffect, useState, useCallback, Suspense } from 'react';
import { Check, GraduationCap, BookOpen, Code2, MessageSquareText, Briefcase, FileCheck2, ArrowRight, Search } from 'lucide-react';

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
  useEffect(() => {
    if (!user) { setReadiness(null); return; }
    apiFetch('/me/profile').then((d) => setReadiness(d)).catch(() => {});
  }, [user]);

  const cards = [
    { id: 'academic', title: 'Academic Materials', icon: GraduationCap, desc: 'ITER B.Tech CSE semester-wise subjects, syllabus hierarchy, notes, PDFs, viva & quizzes.' },
    { id: 'docs', title: 'Tech Docs (19 Categories)', icon: BookOpen, desc: 'Learn from scratch — including a complete 16-topic Python Fundamentals path with highlighted code.' },
    { id: 'coding', title: 'Coding Practice Arena', icon: Code2, desc: '20 DSA & SQL challenges with live Web Worker JS execution and real in-memory SQLite SQL judging.' },
    { id: 'interview', title: 'Interview Preparation', icon: MessageSquareText, desc: '12 categories, cleaned Q&A bank, random drills, one-by-one mock interviews & 14 Drive PDFs.' },
    { id: 'placement', title: 'Placement Studio', icon: Briefcase, desc: 'Company directory, placement records, moderated experiences, and 10-point prep checklists.' },
    { id: 'ats', title: 'ATS Checker & Enhancer', icon: FileCheck2, desc: 'PDF/DOCX upload, honest 10-dimension report, non-fabricating enhancer & explainable company match.' },
  ];

  return (
    <div className="pb-12">
      <section className="border-b border-[var(--ed-border)] bg-[var(--ed-surface)]">
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 text-center space-y-5">
          <span className="inline-flex rounded-full border border-[var(--ed-green-border)] bg-[var(--ed-green-soft)] px-3.5 py-1 font-mono text-[11px] font-bold text-[var(--ed-green)]">
            ITER, SOA UNIVERSITY • B.TECH CSE LEARNING &amp; PLACEMENT ECOSYSTEM
          </span>
          <h1 className="text-3xl font-bold tracking-tight text-[var(--ed-text)] sm:text-5xl">
            Study Smarter. Code Daily. <span className="text-[var(--ed-green)]">Prepare With Clarity.</span>
          </h1>
          <p className="mx-auto max-w-2xl text-[15.5px] text-[var(--ed-text-secondary)]">
            One unified platform connecting semester-wise academic materials, beginner-to-advanced tech docs, interview prep, coding practice, placement studio, and honest resume analysis.
          </p>
          <div className="mx-auto max-w-xl">
            <button
              type="button"
              onClick={onOpenSearch}
              className="flex w-full cursor-pointer items-center justify-between rounded-[8px] border border-[var(--ed-border-strong)] bg-[var(--ed-bg)] px-4 py-3 text-left text-[14px] text-[var(--ed-text-muted)] hover:border-[var(--ed-green)]"
            >
              <span className="flex items-center gap-2.5"><Search className="h-4 w-4 text-[var(--ed-green)]" />Search all 11 branches, Python, OS, DBMS, companies...</span>
              <span className="rounded bg-[var(--ed-green)] px-2.5 py-0.5 font-mono text-[11px] font-bold text-white">Ctrl K</span>
            </button>
          </div>
          {!user && (
            <div>
              <button type="button" onClick={onOpenAuth} className="cursor-pointer rounded-[6px] bg-[var(--ed-green)] px-5 py-2.5 font-mono text-[12.5px] font-bold text-white hover:bg-[var(--ed-green-hover)]">
                Create Student Profile / Sign In
              </button>
            </div>
          )}
        </div>
      </section>

      <div className="mx-auto max-w-6xl px-4 pt-8 sm:px-6 space-y-8">
        {readiness && (
          <section className="ed-card flex flex-wrap items-center justify-between gap-4 p-5">
            <div>
              <div className="ed-eyebrow text-[var(--ed-green)]">WELCOME BACK, {user.fullName.toUpperCase()}</div>
              <div className="mt-1 text-sm text-[var(--ed-text-secondary)]">
                {readiness.academicProfile
                  ? `${readiness.academicProfile.programName} • Semester ${readiness.academicProfile.semesterNumber}`
                  : 'Complete your academic profile to auto-load your semester subjects.'}
              </div>
            </div>
            <div className="flex flex-wrap gap-6 font-mono text-[12px]">
              <div><div className="text-[var(--ed-text-muted)]">ACADEMIC</div><div className="font-bold">{readiness.readiness.academic.pct}%</div></div>
              <div><div className="text-[var(--ed-text-muted)]">DSA</div><div className="font-bold">{readiness.readiness.dsa.solved}/{readiness.readiness.dsa.total}</div></div>
              <div><div className="text-[var(--ed-text-muted)]">DOCS</div><div className="font-bold">{readiness.readiness.techDocs.completed}/{readiness.readiness.techDocs.total}</div></div>
              <div><div className="text-[var(--ed-text-muted)]">RESUME</div><div className="font-bold">{readiness.readiness.resume.latestScore ?? '—'}</div></div>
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
                className="ed-card-hover flex cursor-pointer flex-col justify-between p-6 text-left"
              >
                <div>
                  <div className="flex h-10 w-10 items-center justify-center rounded-[8px] bg-[var(--ed-green-soft)] text-[var(--ed-green)]">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h2 className="mt-4 text-[17px] font-bold text-[var(--ed-text)]">{c.title}</h2>
                  <p className="mt-1.5 text-[13.5px] text-[var(--ed-text-secondary)]">{c.desc}</p>
                </div>
                <div className="mt-4 inline-flex items-center gap-1 font-mono text-[12px] font-bold text-[var(--ed-green)]">
                  <span>Open Module</span><ArrowRight className="h-3.5 w-3.5" />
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
