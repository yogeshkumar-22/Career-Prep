import React, { useEffect, useState, useCallback, useMemo } from 'react';
import { Check, FileCheck2, Building2 } from 'lucide-react';

import EdTechNavbar from './components/edtech/EdTechNavbar';
import EdTechHome from './components/edtech/EdTechHome';
import SemesterHub from './components/edtech/SemesterHub';
import TechDocsHub from './components/edtech/TechDocsHub';
import InterviewHub from './components/edtech/InterviewHub';
import GlobalSearchModal from './components/edtech/GlobalSearchModal';
import BookmarksDrawer from './components/edtech/BookmarksDrawer';
import EdTechFooter from './components/edtech/EdTechFooter';

import AtsAndFitStudio from './components/placement/AtsAndFitStudio';
import CampusCompanyVault from './components/placement/CampusCompanyVault';

import {
  SAMPLE_RESUMES,
  CAMPUS_COMPANIES,
  CODING_PROBLEMS,
} from './data/placementData';
import { analyzeResumeAndFit } from './utils/atsEngine';

export default function App() {
  // Light-first GeeksforGeeks-style EdTech default, with full Dark mode toggle
  const [theme, setTheme] = useState(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('campusstack-theme') || 'light';
    }
    return 'light';
  });

  // 5 Open-Access Portals: 'home' | 'semesters' | 'docs' | 'interview' | 'placement'
  const [activePortal, setActivePortal] = useState('home');

  // Deep-link states for SemesterHub, TechDocsHub, InterviewHub & PlacementStudio
  const [semState, setSemState] = useState({ semId: 'sem-1', subjectId: null, chapterId: null });
  const [docId, setDocId] = useState('lang-c');
  const [interviewSubTab, setInterviewSubTab] = useState('arena');
  const [interviewTopic, setInterviewTopic] = useState('All');
  const [placementSubTab, setPlacementSubTab] = useState('ats');

  // Modals / Drawers
  const [searchOpen, setSearchOpen] = useState(false);
  const [bookmarksOpen, setBookmarksOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState(null);

  // Student Engagement Persistence (Open Access, Zero Login Wall)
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

  // Placement Studio State
  const [resumeText, setResumeText] = useState(SAMPLE_RESUMES[0].text);
  const [cgpa, setCgpa] = useState(SAMPLE_RESUMES[0].cgpa);
  const [branch, setBranch] = useState(SAMPLE_RESUMES[0].branch);
  const [acceptedLineIds, setAcceptedLineIds] = useState([]);
  const [vaultCompanyId, setVaultCompanyId] = useState(CAMPUS_COMPANIES[0].id);
  const [arenaCompanyFilter, setArenaCompanyFilter] = useState('all');
  const [arenaProblemId, setArenaProblemId] = useState(CODING_PROBLEMS[0].id);

  // Theme sync
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') root.classList.add('dark');
    else root.classList.remove('dark');
    localStorage.setItem('campusstack-theme', theme);
  }, [theme]);

  // Persist engagement data
  useEffect(() => {
    localStorage.setItem('campusstack-chapters', JSON.stringify(completedChapterIds));
  }, [completedChapterIds]);

  useEffect(() => {
    localStorage.setItem('campusstack-bookmarks', JSON.stringify(bookmarks));
  }, [bookmarks]);

  useEffect(() => {
    localStorage.setItem('thelabgen-solved-problems', JSON.stringify(solvedProblemIds));
  }, [solvedProblemIds]);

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

  const xpPoints = completedChapterIds.length * 25 + solvedProblemIds.length * 50;
  const streakDays = Math.max(1, Math.min(30, 1 + Math.floor(xpPoints / 50)));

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
      triggerToast('Chapter marked complete (+25 XP)');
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

  // Unified Deep-Link Navigation across all portals
  const handleDeepNavigate = useCallback((target) => {
    if (target.portal === 'semesters') {
      setSemState({
        semId: target.semId || 'sem-1',
        subjectId: target.subjectId || null,
        chapterId: target.chapterId || null,
      });
      setActivePortal('semesters');
    } else if (target.portal === 'docs') {
      if (target.docId) setDocId(target.docId);
      setActivePortal('docs');
    } else if (target.portal === 'interview') {
      if (target.subTab) setInterviewSubTab(target.subTab);
      if (target.topic) setInterviewTopic(target.topic);
      if (target.problemId) setArenaProblemId(target.problemId);
      if (target.companyId) setArenaCompanyFilter(target.companyId);
      setActivePortal('interview');
    } else if (target.portal === 'placement') {
      if (target.subTab) setPlacementSubTab(target.subTab);
      if (target.companyId) setVaultCompanyId(target.companyId);
      setActivePortal('placement');
    } else {
      setActivePortal(target.portal || 'home');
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
        xpPoints={xpPoints}
        streakDays={streakDays}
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
            xpPoints={xpPoints}
            streakDays={streakDays}
          />
        )}

        {activePortal === 'semesters' && (
          <SemesterHub
            initialSemId={semState.semId}
            initialSubjectId={semState.subjectId}
            initialChapterId={semState.chapterId}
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
            {/* Placement Sub-Nav: ATS & Fit Studio vs Multi-Year Campus Vault */}
            <div className="border-b border-[var(--ed-border)] bg-[var(--ed-surface)]">
              <div className="mx-auto flex max-w-[1440px] flex-wrap items-center gap-2 px-4 py-3 sm:px-6">
                <button
                  type="button"
                  onClick={() => setPlacementSubTab('ats')}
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
                  onClick={() => setPlacementSubTab('vault')}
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
                onSelectCompanyId={setVaultCompanyId}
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
