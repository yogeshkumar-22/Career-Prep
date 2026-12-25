import React, { useEffect, useState, useCallback, useMemo, Suspense } from 'react';
import { Check, FileCheck2, Building2 } from 'lucide-react';

import EdTechNavbar from './components/edtech/EdTechNavbar';
import EdTechHome from './components/edtech/EdTechHome';
import GlobalSearchModal from './components/edtech/GlobalSearchModal';
import BookmarksDrawer from './components/edtech/BookmarksDrawer';
import EdTechFooter from './components/edtech/EdTechFooter';

import {
  SAMPLE_RESUMES,
  CAMPUS_COMPANIES,
  CODING_PROBLEMS,
} from './data/placementData';
import { analyzeResumeAndFit } from './utils/atsEngine';
import { readRouteFromUrl, writeRouteToUrl } from './utils/urlSync';

// Route-level React.lazy code splitting for heavy portals
const SemesterHub = React.lazy(() => import('./components/edtech/SemesterHub'));
const TechDocsHub = React.lazy(() => import('./components/edtech/TechDocsHub'));
const InterviewHub = React.lazy(() => import('./components/edtech/InterviewHub'));
const AtsAndFitStudio = React.lazy(() => import('./components/placement/AtsAndFitStudio'));
const CampusCompanyVault = React.lazy(() => import('./components/placement/CampusCompanyVault'));

function PortalFallback() {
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
  const initialRoute = useMemo(() => readRouteFromUrl(), []);

  const [theme, setTheme] = useState(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('campusstack-theme') || 'light';
    }
    return 'light';
  });

  const [activePortal, setActivePortal] = useState(initialRoute.portal);

  const [semState, setSemState] = useState({
    branchId: initialRoute.branchId || 'CSE',
    semId: initialRoute.semId || 'sem-1',
    subjectId: initialRoute.subjectId || null,
    chapterId: initialRoute.chapterId || null,
  });
  const [docId, setDocId] = useState(initialRoute.docId || 'lang-c');
  const [interviewSubTab, setInterviewSubTab] = useState(initialRoute.subTab || 'arena');
  const [interviewTopic, setInterviewTopic] = useState(initialRoute.topic || 'All');
  const [placementSubTab, setPlacementSubTab] = useState(
    initialRoute.portal === 'placement' && initialRoute.subTab ? initialRoute.subTab : 'ats'
  );

  const [searchOpen, setSearchOpen] = useState(false);
  const [bookmarksOpen, setBookmarksOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState(null);

  const [completedChapterIds, setCompletedChapterIds] = useState(() => {
    try {
      const raw = localStorage.getItem('campusstack-chapters');
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  const [bookmarks, setBookmarks] = useState(() => {
    try {
      const raw = localStorage.getItem('campusstack-bookmarks');
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  const [solvedProblemIds, setSolvedProblemIds] = useState(() => {
    try {
      const raw = localStorage.getItem('thelabgen-solved-problems');
      return raw ? JSON.parse(raw) : ['two-sum-ledger'];
    } catch {
      return ['two-sum-ledger'];
    }
  });

  const [resumeText, setResumeText] = useState(SAMPLE_RESUMES[0].text);
  const [cgpa, setCgpa] = useState(SAMPLE_RESUMES[0].cgpa);
  const [branch, setBranch] = useState(SAMPLE_RESUMES[0].branch);
  const [acceptedLineIds, setAcceptedLineIds] = useState([]);
  const [vaultCompanyId, setVaultCompanyId] = useState(
    initialRoute.companyId || CAMPUS_COMPANIES[0].id
  );
  const [arenaCompanyFilter, setArenaCompanyFilter] = useState('all');
  const [arenaProblemId, setArenaProblemId] = useState(
    initialRoute.problemId || CODING_PROBLEMS[0].id
  );

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') root.classList.add('dark');
    else root.classList.remove('dark');
    localStorage.setItem('campusstack-theme', theme);
  }, [theme]);

  useEffect(() => {
    localStorage.setItem('campusstack-chapters', JSON.stringify(completedChapterIds));
  }, [completedChapterIds]);

  useEffect(() => {
    localStorage.setItem('campusstack-bookmarks', JSON.stringify(bookmarks));
  }, [bookmarks]);

  useEffect(() => {
    localStorage.setItem('thelabgen-solved-problems', JSON.stringify(solvedProblemIds));
  }, [solvedProblemIds]);

  // Sync browser Back/Forward (popstate)
  useEffect(() => {
    const onPopState = () => {
      const r = readRouteFromUrl();
      setActivePortal(r.portal);
      if (r.semId || r.branchId) {
        setSemState({
          branchId: r.branchId || 'CSE',
          semId: r.semId || 'sem-1',
          subjectId: r.subjectId || null,
          chapterId: r.chapterId || null,
        });
      }
      if (r.docId) setDocId(r.docId);
      if (r.portal === 'interview') {
        if (r.subTab) setInterviewSubTab(r.subTab);
        if (r.topic) setInterviewTopic(r.topic);
        if (r.problemId) setArenaProblemId(r.problemId);
      }
      if (r.portal === 'placement') {
        if (r.subTab) setPlacementSubTab(r.subTab);
        if (r.companyId) setVaultCompanyId(r.companyId);
      }
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  // Global Ctrl+K / Cmd+K shortcut
  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((p) => !p);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const triggerToast = useCallback((msg) => setToastMessage(msg), []);

  useEffect(() => {
    if (!toastMessage) return;
    const t = setTimeout(() => setToastMessage(null), 3200);
    return () => clearTimeout(t);
  }, [toastMessage]);

  const atsAnalysis = useMemo(
    () =>
      analyzeResumeAndFit({
        resumeText,
        cgpa,
        branch,
        solvedProblemIds,
      }),
    [resumeText, cgpa, branch, solvedProblemIds]
  );

  const handleToggleCompleteChapter = (chapterId) => {
    setCompletedChapterIds((prev) => {
      if (prev.includes(chapterId)) return prev.filter((id) => id !== chapterId);
      triggerToast('Chapter marked complete');
      return [...prev, chapterId];
    });
  };

  const handleToggleBookmark = (bmObj) => {
    setBookmarks((prev) => {
      const exists = prev.some((b) => b.id === bmObj.id);
      if (exists) {
        triggerToast('Removed from revision bookmarks');
        return prev.filter((b) => b.id !== bmObj.id);
      }
      triggerToast('Saved to revision bookmarks');
      return [bmObj, ...prev];
    });
  };

  const handleToggleAcceptLine = (lineId) => {
    setAcceptedLineIds((prev) =>
      prev.includes(lineId) ? prev.filter((x) => x !== lineId) : [...prev, lineId]
    );
  };

  const handleAcceptAllFixes = () => {
    const allWeakIds = atsAnalysis.lineDiffs
      .filter((l) => l.isBullet && !l.isStrong)
      .map((l) => l.id);
    setAcceptedLineIds(allWeakIds);
    triggerToast(`Applied all ${allWeakIds.length} ATS bullet improvements`);
  };

  const handleMarkProblemSolved = (problemId) => {
    setSolvedProblemIds((prev) =>
      prev.includes(problemId) ? prev : [...prev, problemId]
    );
  };

  const handleDeepNavigate = useCallback((target) => {
    const portal = target.portal || 'home';
    if (portal === 'semesters') {
      const nextSem = {
        branchId: target.branchId || semState.branchId || 'CSE',
        semId: target.semId || 'sem-1',
        subjectId: target.subjectId || null,
        chapterId: target.chapterId || null,
      };
      setSemState(nextSem);
      setActivePortal('semesters');
      writeRouteToUrl({ portal: 'semesters', ...nextSem });
    } else if (portal === 'docs') {
      const nextDoc = target.docId || 'lang-c';
      setDocId(nextDoc);
      setActivePortal('docs');
      writeRouteToUrl({ portal: 'docs', docId: nextDoc });
    } else if (portal === 'interview') {
      const nextSub = target.subTab || 'arena';
      setInterviewSubTab(nextSub);
      if (target.topic) setInterviewTopic(target.topic);
      if (target.problemId) setArenaProblemId(target.problemId);
      if (target.companyId) setArenaCompanyFilter(target.companyId);
      setActivePortal('interview');
      writeRouteToUrl({
        portal: 'interview',
        subTab: nextSub,
        topic: target.topic,
        problemId: target.problemId,
      });
    } else if (portal === 'placement') {
      const nextSub = target.subTab || 'ats';
      setPlacementSubTab(nextSub);
      if (target.companyId) setVaultCompanyId(target.companyId);
      setActivePortal('placement');
      writeRouteToUrl({
        portal: 'placement',
        subTab: nextSub,
        companyId: target.companyId,
      });
    } else {
      setActivePortal('home');
      writeRouteToUrl({ portal: 'home' });
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleOpenStudyPathForGap = (gapKey) => {
    if (gapKey === 'arena') {
      handleDeepNavigate({ portal: 'interview', subTab: 'arena' });
    } else if (gapKey === 'sem-4') {
      handleDeepNavigate({ portal: 'semesters', semId: 'sem-4' });
    } else if (gapKey === 'lang-sql') {
      handleDeepNavigate({ portal: 'docs', docId: 'lang-sql' });
    }
  };

  return (
    <div className="min-h-screen bg-[var(--ed-bg)] text-[var(--ed-text)]">
      <EdTechNavbar
        activePortal={activePortal}
        onSelectPortal={(p) => handleDeepNavigate({ portal: p })}
        onOpenSearch={() => setSearchOpen(true)}
        onOpenBookmarks={() => setBookmarksOpen(true)}
        bookmarkCount={bookmarks.length}
        theme={theme}
        onToggleTheme={() => setTheme((p) => (p === 'dark' ? 'light' : 'dark'))}
      />

      <main className="min-h-[calc(100vh-220px)]">
        {activePortal === 'home' && (
          <EdTechHome
            onSelectPortal={(p) => handleDeepNavigate({ portal: p })}
            onOpenSemester={(semId) => handleDeepNavigate({ portal: 'semesters', semId })}
            onOpenDoc={(id) => handleDeepNavigate({ portal: 'docs', docId: id })}
            onOpenCompanyInVault={(cid) =>
              handleDeepNavigate({ portal: 'placement', subTab: 'vault', companyId: cid })
            }
            onOpenSearch={() => setSearchOpen(true)}
            completedChapterIds={completedChapterIds}
            solvedProblemIds={solvedProblemIds}
          />
        )}

        <Suspense fallback={<PortalFallback />}>
          {activePortal === 'semesters' && (
            <SemesterHub
              initialBranchId={semState.branchId}
              initialSemId={semState.semId}
              initialSubjectId={semState.subjectId}
              initialChapterId={semState.chapterId}
              onBranchChange={(bId, sId) => {
                setSemState((prev) => ({ ...prev, branchId: bId, semId: sId }));
                writeRouteToUrl({ portal: 'semesters', branchId: bId, semId: sId });
              }}
              completedChapterIds={completedChapterIds}
              onToggleCompleteChapter={handleToggleCompleteChapter}
              bookmarkedIds={bookmarks.map((b) => b.id)}
              onToggleBookmark={handleToggleBookmark}
              onOpenDoc={(id) => handleDeepNavigate({ portal: 'docs', docId: id })}
              onOpenProblem={(pid) =>
                handleDeepNavigate({ portal: 'interview', subTab: 'arena', problemId: pid })
              }
              onOpenInterviewTopic={(topic) =>
                handleDeepNavigate({ portal: 'interview', subTab: 'questions', topic })
              }
              onToast={triggerToast}
            />
          )}

          {activePortal === 'docs' && (
            <TechDocsHub
              initialDocId={docId}
              bookmarkedIds={bookmarks.map((b) => b.id)}
              onToggleBookmark={handleToggleBookmark}
              onGoToArena={() =>
                handleDeepNavigate({ portal: 'interview', subTab: 'arena' })
              }
              onToast={triggerToast}
            />
          )}

          {activePortal === 'interview' && (
            <InterviewHub
              initialSubTab={interviewSubTab}
              initialTopic={interviewTopic}
              initialCompanyFilter={arenaCompanyFilter}
              initialProblemId={arenaProblemId}
              solvedProblemIds={solvedProblemIds}
              onMarkProblemSolved={handleMarkProblemSolved}
              onOpenCompanyInVault={(cid) =>
                handleDeepNavigate({ portal: 'placement', subTab: 'vault', companyId: cid })
              }
              bookmarkedIds={bookmarks.map((b) => b.id)}
              onToggleBookmark={handleToggleBookmark}
              onToast={triggerToast}
            />
          )}

          {activePortal === 'placement' && (
            <div>
              <div className="border-b border-[var(--ed-border)] bg-[var(--ed-surface)]">
                <div className="mx-auto flex max-w-[1440px] flex-wrap items-center gap-2 px-4 py-3 sm:px-6">
                  <button
                    type="button"
                    onClick={() => {
                      setPlacementSubTab('ats');
                      writeRouteToUrl({ portal: 'placement', subTab: 'ats' });
                    }}
                    className={`inline-flex cursor-pointer items-center gap-2 rounded-[6px] px-4 py-2 font-mono text-[12.5px] font-bold transition-colors ${
                      placementSubTab === 'ats'
                        ? 'bg-[var(--ed-green)] text-white'
                        : 'border border-[var(--ed-border)] bg-[var(--ed-bg)] text-[var(--ed-text-secondary)] hover:text-[var(--ed-text)]'
                    }`}
                  >
                    <FileCheck2 className="h-4 w-4" />
                    <span>ATS Resume Fixer &amp; Company Fit</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setPlacementSubTab('vault');
                      writeRouteToUrl({
                        portal: 'placement',
                        subTab: 'vault',
                        companyId: vaultCompanyId,
                      });
                    }}
                    className={`inline-flex cursor-pointer items-center gap-2 rounded-[6px] px-4 py-2 font-mono text-[12.5px] font-bold transition-colors ${
                      placementSubTab === 'vault'
                        ? 'bg-[var(--ed-green)] text-white'
                        : 'border border-[var(--ed-border)] bg-[var(--ed-bg)] text-[var(--ed-text-secondary)] hover:text-[var(--ed-text)]'
                    }`}
                  >
                    <Building2 className="h-4 w-4" />
                    <span>Multi-Year Campus Vault (2012–2025)</span>
                  </button>
                </div>
              </div>

              {placementSubTab === 'ats' ? (
                <AtsAndFitStudio
                  resumeText={resumeText}
                  onChangeResumeText={setResumeText}
                  cgpa={cgpa}
                  onChangeCgpa={setCgpa}
                  branch={branch}
                  onChangeBranch={setBranch}
                  atsAnalysis={atsAnalysis}
                  acceptedLineIds={acceptedLineIds}
                  onToggleAcceptLine={handleToggleAcceptLine}
                  onAcceptAllFixes={handleAcceptAllFixes}
                  onResetFixes={() => setAcceptedLineIds([])}
                  onOpenCompanyInVault={(cid) => {
                    setVaultCompanyId(cid);
                    setPlacementSubTab('vault');
                    writeRouteToUrl({ portal: 'placement', subTab: 'vault', companyId: cid });
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  onPracticeCompanyInArena={(cid) => {
                    const firstProb = CODING_PROBLEMS.find((p) => p.companies.includes(cid));
                    handleDeepNavigate({
                      portal: 'interview',
                      subTab: 'arena',
                      companyId: cid,
                      problemId: firstProb?.id,
                    });
                  }}
                  onOpenStudyPathForGap={handleOpenStudyPathForGap}
                  onToast={triggerToast}
                />
              ) : (
                <CampusCompanyVault
                  selectedCompanyId={vaultCompanyId}
                  onSelectCompanyId={(cid) => {
                    setVaultCompanyId(cid);
                    writeRouteToUrl({ portal: 'placement', subTab: 'vault', companyId: cid });
                  }}
                  atsAnalysis={atsAnalysis}
                  onOpenProblemInArena={(pid) =>
                    handleDeepNavigate({ portal: 'interview', subTab: 'arena', problemId: pid })
                  }
                  onPracticeCompanyInArena={(cid) => {
                    const firstProb = CODING_PROBLEMS.find((p) => p.companies.includes(cid));
                    handleDeepNavigate({
                      portal: 'interview',
                      subTab: 'arena',
                      companyId: cid,
                      problemId: firstProb?.id,
                    });
                  }}
                />
              )}
            </div>
          )}
        </Suspense>
      </main>

      <EdTechFooter
        theme={theme}
        onToggleTheme={() => setTheme((p) => (p === 'dark' ? 'light' : 'dark'))}
        onSelectPortal={(p) => handleDeepNavigate({ portal: p })}
      />

      <GlobalSearchModal
        isOpen={searchOpen}
        onClose={() => setSearchOpen(false)}
        onNavigate={handleDeepNavigate}
      />

      <BookmarksDrawer
        isOpen={bookmarksOpen}
        onClose={() => setBookmarksOpen(false)}
        bookmarks={bookmarks}
        onRemoveBookmark={(id) => setBookmarks((prev) => prev.filter((b) => b.id !== id))}
        onNavigateBookmark={(bm) => handleDeepNavigate(bm)}
      />

      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed right-4 bottom-4 z-50 flex items-center gap-2.5 rounded-[8px] border border-[var(--ed-green-border)] bg-[var(--ed-surface)] px-4 py-2.5 font-mono text-xs font-bold text-[var(--ed-text)] shadow-lg"
        >
          <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[var(--ed-green)] text-white">
            <Check className="h-3 w-3" />
          </span>
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
}
