import React, { useEffect, useState, useCallback, useMemo } from 'react';
import { Check, GraduationCap } from 'lucide-react';

// Placement OS Components
import PlacementNavbar from './components/placement/PlacementNavbar';
import PlacementOverview from './components/placement/PlacementOverview';
import AtsAndFitStudio from './components/placement/AtsAndFitStudio';
import CampusCompanyVault from './components/placement/CampusCompanyVault';
import CodingArena from './components/placement/CodingArena';
import PlacementFooter from './components/placement/PlacementFooter';

// Original AI Cloud Landing Components (preserved & toggleable)
import Navbar from './components/Navbar';
import HeroSection from './components/HeroSection';
import CorePillarsBento from './components/CorePillarsBento';
import WorkflowVisualizer from './components/WorkflowVisualizer';
import PricingEstimator from './components/PricingEstimator';
import LiveMetricsStrip from './components/LiveMetricsStrip';
import Footer from './components/Footer';
import QuickDeployModal from './components/QuickDeployModal';

import {
  SAMPLE_RESUMES,
  CAMPUS_COMPANIES,
  CODING_PROBLEMS,
} from './data/placementData';
import { analyzeResumeAndFit } from './utils/atsEngine';

export default function App() {
  const [theme, setTheme] = useState(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('thelabgen-theme') || 'dark';
    }
    return 'dark';
  });

  // Top-level experience mode ('placement' default, 'cloud' preserved)
  const [siteMode, setSiteMode] = useState('placement');

  // Placement OS State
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

  // Toast & Cloud Modal State
  const [toastMessage, setToastMessage] = useState(null);
  const [modalMode, setModalMode] = useState(null);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    localStorage.setItem('thelabgen-theme', theme);
  }, [theme]);

  useEffect(() => {
    localStorage.setItem(
      'thelabgen-solved-problems',
      JSON.stringify(solvedProblemIds)
    );
  }, [solvedProblemIds]);

  // Scroll reveal for AI Cloud mode
  useEffect(() => {
    if (siteMode !== 'cloud') return;
    const items = document.querySelectorAll('.reveal-item');
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1 }
    );
    items.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [siteMode]);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  const triggerToast = useCallback((msg) => {
    setToastMessage(msg);
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const t = setTimeout(() => setToastMessage(null), 3000);
    return () => clearTimeout(t);
  }, [toastMessage]);

  // Real-time ATS & Company-Fit Intelligence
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
    <div className="min-h-screen bg-[var(--bg-primary)] text-[var(--text-primary)]">
      {siteMode === 'placement' ? (
        <>
          <PlacementNavbar
            activeTab={activeTab}
            onSelectTab={handleSelectTab}
            studentYear={studentYear}
            onChangeYear={setStudentYear}
            theme={theme}
            onToggleTheme={toggleTheme}
            solvedCount={solvedProblemIds.length}
            totalProblems={CODING_PROBLEMS.length}
            onSwitchToCloudLanding={() => setSiteMode('cloud')}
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
            onSwitchToCloudLanding={() => setSiteMode('cloud')}
          />
        </>
      ) : (
        <>
          {/* Floating Banner to return to Placement OS */}
          <div className="border-b border-[var(--border-subtle)] bg-[var(--bg-secondary)] px-4 py-1.5 text-center font-mono text-[11.5px]">
            <button
              type="button"
              onClick={() => setSiteMode('placement')}
              className="inline-flex cursor-pointer items-center gap-2 text-[var(--accent)] hover:underline"
            >
              <GraduationCap className="h-3.5 w-3.5" />
              <span>&lt;- Switch back to University Placement OS (ATS Fixer, Vault &amp; Coding Arena)</span>
            </button>
          </div>

          <Navbar
            theme={theme}
            onToggleTheme={toggleTheme}
            onOpenModal={(mode) => setModalMode(mode)}
          />
          <main>
            <HeroSection
              onCopyToast={triggerToast}
              onOpenModal={(mode) => setModalMode(mode)}
            />
            <CorePillarsBento onCopyToast={triggerToast} />
            <WorkflowVisualizer onCopyToast={triggerToast} />
            <PricingEstimator onOpenModal={(mode) => setModalMode(mode)} />
            <LiveMetricsStrip />
          </main>
          <Footer
            theme={theme}
            onToggleTheme={toggleTheme}
            onOpenModal={(mode) => setModalMode(mode)}
          />
          <QuickDeployModal
            mode={modalMode}
            onClose={() => setModalMode(null)}
            onSubmittedToast={triggerToast}
          />
        </>
      )}

      {/* Monospace Action Toast */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed right-4 bottom-4 z-50 flex items-center gap-2.5 rounded-[4px] border border-[#2E2E2E] bg-[#111111] px-3.5 py-2.5 font-mono text-xs text-[#FAFAFA] shadow-xl"
        >
          <span className="flex h-4 w-4 items-center justify-center rounded-[2px] bg-[#10B981]/20 text-[#10B981]">
            <Check className="h-3 w-3" />
          </span>
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
}
