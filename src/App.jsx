import React, { useEffect, useState, useCallback, Suspense } from 'react';
import { Check } from 'lucide-react';

import { apiFetch, setAuthToken } from './api/client';
import EdTechNavbar from './components/edtech/EdTechNavbar';
import EdTechFooter from './components/edtech/EdTechFooter';
import GlobalSearchModal from './components/edtech/GlobalSearchModal';
import AuthModal from './components/auth/AuthModal';
import LandingHome from './components/edtech/LandingHome';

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
          <LandingHome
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
