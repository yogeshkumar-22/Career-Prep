import React, { useEffect, useState, useCallback, useMemo } from 'react';
import { Check } from 'lucide-react';

import PlacementNavbar from './components/placement/PlacementNavbar';
import PlacementOverview from './components/placement/PlacementOverview';
import AtsAndFitStudio from './components/placement/AtsAndFitStudio';
import CampusCompanyVault from './components/placement/CampusCompanyVault';
import CodingArena from './components/placement/CodingArena';
import PlacementFooter from './components/placement/PlacementFooter';

import {
  SAMPLE_RESUMES,
  CAMPUS_COMPANIES,
  CODING_PROBLEMS,
} from './data/placementData';
import { analyzeResumeAndFit } from './utils/atsEngine';

export default function App() {
  // Default to Warm Paper ('light') — exact Option 05 Neo-Brutalist Startup look!
  const [theme, setTheme] = useState(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('careerprep-nb-theme') || 'light';
    }
    return 'light';
  });

  const [activeTab, setActiveTab] = useState('overview');
  const [studentYear, setStudentYear] = useState('3rd');
  const [resumeText, setResumeText] = useState(SAMPLE_RESUMES[0].text);
  const [cgpa, setCgpa] = useState(SAMPLE_RESUMES[0].cgpa);
  const [branch, setBranch] = useState(SAMPLE_RESUMES[0].branch);
  const [acceptedLineIds, setAcceptedLineIds] = useState([]);

  const [solvedProblemIds, setSolvedProblemIds] = useState(() => {
    try {
      const raw = localStorage.getItem('thelabgen-solved-problems');
      return raw ? JSON.parse(raw) : ['two-sum-ledger'];
    } catch {
      return ['two-sum-ledger'];
    }
  });

  const [vaultCompanyId, setVaultCompanyId] = useState(CAMPUS_COMPANIES[0].id);
  const [arenaCompanyFilter, setArenaCompanyFilter] = useState('all');
  const [arenaProblemId, setArenaProblemId] = useState(CODING_PROBLEMS[0].id);
  const [toastMessage, setToastMessage] = useState(null);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    localStorage.setItem('careerprep-nb-theme', theme);
  }, [theme]);

  useEffect(() => {
    localStorage.setItem(
      'thelabgen-solved-problems',
      JSON.stringify(solvedProblemIds)
    );
  }, [solvedProblemIds]);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  const triggerToast = useCallback((msg) => {
    setToastMessage(msg);
  }, []);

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

  const handleOpenCompanyInVault = (companyId) => {
    setVaultCompanyId(companyId);
    setActiveTab('vault');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handlePracticeCompanyInArena = (companyId) => {
    setArenaCompanyFilter(companyId);
    const firstProb = CODING_PROBLEMS.find((p) => p.companies.includes(companyId));
    if (firstProb) setArenaProblemId(firstProb.id);
    setActiveTab('arena');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenProblemInArena = (problemId) => {
    setArenaCompanyFilter('all');
    setArenaProblemId(problemId);
    setActiveTab('arena');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectTab = (tabId) => {
    setActiveTab(tabId);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-nb-paper text-[var(--nb-ink)]">
      <PlacementNavbar
        activeTab={activeTab}
        onSelectTab={handleSelectTab}
        studentYear={studentYear}
        onChangeYear={setStudentYear}
        theme={theme}
        onToggleTheme={toggleTheme}
        solvedCount={solvedProblemIds.length}
        totalProblems={CODING_PROBLEMS.length}
      />

      <main>
        {activeTab === 'overview' && (
          <PlacementOverview
            studentYear={studentYear}
            onChangeYear={setStudentYear}
            onSelectTab={handleSelectTab}
            onOpenCompanyInVault={handleOpenCompanyInVault}
            atsAnalysis={atsAnalysis}
            acceptedFixesCount={acceptedLineIds.length}
            solvedCount={solvedProblemIds.length}
            totalProblems={CODING_PROBLEMS.length}
          />
        )}

        {activeTab === 'ats' && (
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
            onOpenCompanyInVault={handleOpenCompanyInVault}
            onPracticeCompanyInArena={handlePracticeCompanyInArena}
            onToast={triggerToast}
          />
        )}

        {activeTab === 'vault' && (
          <CampusCompanyVault
            selectedCompanyId={vaultCompanyId}
            onSelectCompanyId={setVaultCompanyId}
            atsAnalysis={atsAnalysis}
            onOpenProblemInArena={handleOpenProblemInArena}
            onPracticeCompanyInArena={handlePracticeCompanyInArena}
          />
        )}

        {activeTab === 'arena' && (
          <CodingArena
            initialCompanyFilter={arenaCompanyFilter}
            initialProblemId={arenaProblemId}
            solvedProblemIds={solvedProblemIds}
            onMarkProblemSolved={handleMarkProblemSolved}
            onOpenCompanyInVault={handleOpenCompanyInVault}
            onToast={triggerToast}
          />
        )}
      </main>

      <PlacementFooter
        theme={theme}
        onToggleTheme={toggleTheme}
        onSelectTab={handleSelectTab}
      />

      {/* Tactile Neo-Brutalist Toast Notification */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed right-4 bottom-4 z-50 flex items-center gap-2.5 border-2 border-[#111111] bg-[#A3E635] px-4 py-2.5 font-mono text-xs font-bold text-[#111111] shadow-[4px_4px_0px_#111111]"
        >
          <span className="flex h-5 w-5 items-center justify-center border border-[#111111] bg-white">
            <Check className="h-3.5 w-3.5" />
          </span>
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
}
