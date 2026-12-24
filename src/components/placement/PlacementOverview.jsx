import React from 'react';
import {
  ArrowRight,
  FileCheck2,
  Compass,
  Building2,
  Code2,
  Zap,
  GraduationCap,
} from 'lucide-react';
import { CAMPUS_COMPANIES } from '../../data/placementData';

export default function PlacementOverview({
  studentYear,
  onChangeYear,
  onSelectTab,
  onOpenCompanyInVault,
  atsAnalysis,
  acceptedFixesCount,
  solvedCount,
  totalProblems,
}) {
  const topFit = atsAnalysis.companyMatches[0];
  const currentLiveAts = Math.min(
    atsAnalysis.projectedAfterFixes,
    atsAnalysis.atsScoreBefore + acceptedFixesCount * 6
  );

  const isSecondYear = studentYear === '2nd';

  return (
    <div>
      {/* Hero Command Header */}
      <section className="relative border-b border-[var(--border-subtle)] bg-engineering-grid">
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at 50% 35%, transparent 0%, var(--bg-primary) 78%)',
          }}
        />

        <div className="relative mx-auto max-w-7xl border-x border-[var(--border-subtle)] px-4 py-14 sm:px-8 md:py-20 lg:px-12">
          <span className="pointer-events-none absolute top-3 left-3 font-mono text-[11px] tracking-[0.06em] text-[var(--text-muted)] select-none">
            + CAMPUS.OS // v2.4
          </span>
          <span className="pointer-events-none absolute top-3 right-3 font-mono text-[11px] tracking-[0.06em] text-[var(--text-muted)] select-none">
            ARCHIVE: 2012..2025 VERIFIED
          </span>

          {/* Year Mode Pill */}
          <div className="inline-flex flex-wrap items-center gap-2.5 rounded-[4px] border border-[var(--border-strong)] bg-[var(--bg-secondary)] px-3 py-1 font-mono text-[12px]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#10B981]" />
            <span className="text-[var(--accent)]">
              {isSecondYear ? '2ND YEAR TRACK' : '3RD / 4TH YEAR PLACEMENT HEAT'}
            </span>
            <span className="text-[var(--text-muted)]">•</span>
            <span className="text-[var(--text-secondary)]">
              {isSecondYear
                ? 'Company-Wise Easy -> Hard Coding Foundation'
                : 'ATS Auto-Fixer • Company Fit • Historical Interview Vault'}
            </span>
          </div>

          <h1 className="oc-hero-h1 mt-6 max-w-[54rem] text-[var(--text-primary)]">
            {isSecondYear ? (
              <>
                Build company-grade DSA stamina{' '}
                <span className="underline decoration-[#10B981]/75 decoration-1 underline-offset-[0.15em]">
                  before placement season hits.
                </span>
              </>
            ) : (
              <>
                Fix your ATS resume, know where you fit,{' '}
                <span className="underline decoration-[#10B981]/75 decoration-1 underline-offset-[0.15em]">
                  crack tomorrow&apos;s interview.
                </span>
              </>
            )}
          </h1>

          <p className="oc-lead mt-5 max-w-[40rem] text-[var(--text-secondary)]">
            {isSecondYear
              ? 'Practice real campus OA coding problems tagged by recruiter, level up systematically from Easy to Hard, and watch your company-readiness score unlock top tiers.'
              : 'Upload your resume for side-by-side ATS bullet auto-correction, discover which recruiters match your strengths, and inspect every year of campus roles, packages, and questions.'}
          </p>

          {/* Primary Action Buttons */}
          <div className="mt-8 flex flex-wrap items-center gap-3">
            {isSecondYear ? (
              <>
                <button
                  type="button"
                  onClick={() => onSelectTab('arena')}
                  className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-[4px] bg-[var(--btn-primary-bg)] px-5 font-sans text-[14px] font-medium text-[var(--btn-primary-fg)] transition-colors hover:bg-[var(--btn-primary-hover)]"
                >
                  <span>Enter Company Coding Arena</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onSelectTab('vault')}
                  className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-[4px] border border-[var(--border-strong)] bg-[var(--bg-secondary)] px-5 font-sans text-[14px] font-medium text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-hover)]"
                >
                  <span>Explore Past Campus Packages &amp; OAs</span>
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => onSelectTab('ats')}
                  className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-[4px] bg-[var(--btn-primary-bg)] px-5 font-sans text-[14px] font-medium text-[var(--btn-primary-fg)] transition-colors hover:bg-[var(--btn-primary-hover)]"
                >
                  <span>Check &amp; Fix My Resume (ATS)</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onSelectTab('vault')}
                  className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-[4px] border border-[var(--border-strong)] bg-[var(--bg-secondary)] px-5 font-sans text-[14px] font-medium text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-hover)]"
                >
                  <Zap className="h-4 w-4 text-[#10B981]" />
                  <span>Interview Tomorrow? Open Company Vault</span>
                </button>
              </>
            )}

            <button
              type="button"
              onClick={() => onChangeYear(isSecondYear ? '3rd' : '2nd')}
              className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-[4px] border border-dashed border-[var(--border-strong)] px-4 font-mono text-[12px] text-[var(--text-secondary)] transition-colors hover:border-[#10B981] hover:text-[var(--text-primary)]"
            >
              <GraduationCap className="h-3.5 w-3.5 text-[var(--accent)]" />
              <span>
                Switch to {isSecondYear ? '3rd/4th Year Placement Mode' : '2nd Year Prep Mode'}
              </span>
            </button>
          </div>

          {/* Urgent "Interview Tomorrow?" Quick-Jump Company Strip */}
          <div className="mt-10 rounded-[5px] border border-[var(--border-subtle)] bg-[var(--bg-secondary)]/75 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="oc-eyebrow text-[var(--accent)]">
                // INTERVIEW TOMORROW? JUMP TO FULL MULTI-YEAR UNIVERSITY RECORD:
              </span>
              <span className="font-mono text-[11px] text-[var(--text-muted)]">
                Roles • CTC • Cutoffs • Actual Past Questions (2012–2025)
              </span>
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              {CAMPUS_COMPANIES.map((comp) => (
                <button
                  key={comp.id}
                  type="button"
                  onClick={() => onOpenCompanyInVault(comp.id)}
                  className="group inline-flex cursor-pointer items-center gap-2 rounded-[4px] border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-3 py-1.5 font-mono text-[12px] text-[var(--text-primary)] transition-colors hover:border-[#10B981]"
                >
                  <span>{comp.name}</span>
                  <span className="text-[11px] text-[var(--accent)] tabular-nums">
                    ₹{comp.latestCtcLpa}L
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Live Student Readiness Telemetry Strip */}
      <section className="border-b border-[var(--border-subtle)] bg-[var(--bg-primary)]">
        <div className="mx-auto max-w-7xl border-x border-[var(--border-subtle)]">
          <div className="grid grid-cols-1 divide-y divide-[var(--border-subtle)] sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4 lg:divide-x">
            <button
              type="button"
              onClick={() => onSelectTab('ats')}
              className="cursor-pointer p-6 text-left transition-colors hover:bg-[var(--bg-secondary)]/50 sm:p-7"
            >
              <div className="oc-eyebrow text-[var(--text-muted)]">
                01 // LIVE ATS SCORE
              </div>
              <div className="oc-stat-value mt-3 text-[34px] text-[var(--text-primary)]">
                {currentLiveAts}
                <span className="text-[18px] text-[var(--text-muted)]">/100</span>
              </div>
              <div className="mt-1.5 font-mono text-[12px] text-[var(--accent)]">
                {atsAnalysis.weakBulletCount} weak bullets flagged -&gt; fix now
              </div>
            </button>

            <button
              type="button"
              onClick={() => onSelectTab('ats')}
              className="cursor-pointer p-6 text-left transition-colors hover:bg-[var(--bg-secondary)]/50 sm:p-7"
            >
              <div className="oc-eyebrow text-[var(--text-muted)]">
                02 // TOP COMPANY FIT
              </div>
              <div className="oc-stat-value mt-3 truncate text-[26px] text-[var(--text-primary)]">
                {topFit ? topFit.company.name : 'Analyze'}
              </div>
              <div className="mt-1.5 font-mono text-[12px] text-[var(--accent)] tabular-nums">
                {topFit ? `${topFit.fitScore}% Profile Match • ₹${topFit.company.latestCtcLpa} LPA` : ''}
              </div>
            </button>

            <button
              type="button"
              onClick={() => onSelectTab('vault')}
              className="cursor-pointer p-6 text-left transition-colors hover:bg-[var(--bg-secondary)]/50 sm:p-7"
            >
              <div className="oc-eyebrow text-[var(--text-muted)]">
                03 // CAMPUS ARCHIVE
              </div>
              <div className="oc-stat-value mt-3 text-[34px] text-[var(--text-primary)]">
                {CAMPUS_COMPANIES.length}{' '}
                <span className="text-[16px] text-[var(--text-muted)]">RECRUITERS</span>
              </div>
              <div className="mt-1.5 font-mono text-[12px] text-[var(--text-secondary)]">
                Every year since first university drive
              </div>
            </button>

            <button
              type="button"
              onClick={() => onSelectTab('arena')}
              className="cursor-pointer p-6 text-left transition-colors hover:bg-[var(--bg-secondary)]/50 sm:p-7"
            >
              <div className="oc-eyebrow text-[var(--text-muted)]">
                04 // CODING ARENA
              </div>
              <div className="oc-stat-value mt-3 text-[34px] text-[var(--text-primary)]">
                {solvedCount}
                <span className="text-[18px] text-[var(--text-muted)]">
                  /{totalProblems}
                </span>
              </div>
              <div className="mt-1.5 font-mono text-[12px] text-[var(--accent)]">
                Easy -&gt; Medium -&gt; Hard Company OAs
              </div>
            </button>
          </div>
        </div>
      </section>

      {/* 4-Module Bento Architecture Map */}
      <section className="border-b border-[var(--border-subtle)] bg-[var(--bg-primary)]">
        <div className="mx-auto max-w-7xl border-x border-[var(--border-subtle)]">
          <div className="border-b border-[var(--border-subtle)] px-4 py-10 sm:px-8 lg:px-12">
            <div className="oc-eyebrow text-[var(--accent)]">
              // END-TO-END PLACEMENT WORKFLOW
            </div>
            <h2 className="oc-h2 mt-3 text-[var(--text-primary)]">
              Four connected modules from 2nd-year prep to final offer.
            </h2>
          </div>

          <div className="grid grid-cols-1 divide-y divide-[var(--border-subtle)] md:grid-cols-2 md:divide-y-0">
            {/* Card 1 */}
            <div className="group flex flex-col justify-between border-b border-[var(--border-subtle)] p-6 transition-colors hover:bg-[var(--bg-secondary)]/45 sm:p-8 md:border-r">
              <div>
                <div className="flex items-center justify-between">
                  <span className="oc-eyebrow text-[var(--accent)]">
                    MODULE_01 // 3RD &amp; 4TH YEAR
                  </span>
                  <FileCheck2 className="h-4 w-4 text-[var(--text-secondary)] group-hover:text-[var(--accent)]" />
                </div>
                <h3 className="oc-h3 mt-4 text-[var(--text-primary)]">
                  ATS Resume Checker &amp; Side-by-Side Auto-Corrector
                </h3>
                <p className="mt-2.5 font-sans text-[14.5px] leading-relaxed text-[var(--text-secondary)]">
                  Upload your `.pdf` or `.txt` resume. Instantly inspect your 0–100 ATS score, flag passive verbs (`&quot;Worked on&quot;`, `&quot;Helped in&quot;`) and missing metrics, and accept AI-rewritten engineering bullets side by side.
                </p>
              </div>
              <button
                type="button"
                onClick={() => onSelectTab('ats')}
                className="mt-6 inline-flex cursor-pointer items-center gap-2 font-mono text-[12.5px] text-[var(--text-primary)] hover:text-[var(--accent)]"
              >
                <span>Open ATS Resume Studio</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>

            {/* Card 2 */}
            <div className="group flex flex-col justify-between border-b border-[var(--border-subtle)] p-6 transition-colors hover:bg-[var(--bg-secondary)]/45 sm:p-8">
              <div>
                <div className="flex items-center justify-between">
                  <span className="oc-eyebrow text-[var(--accent)]">
                    MODULE_02 // SWOT &amp; FIT MATCHER
                  </span>
                  <Compass className="h-4 w-4 text-[var(--text-secondary)] group-hover:text-[var(--accent)]" />
                </div>
                <h3 className="oc-h3 mt-4 text-[var(--text-primary)]">
                  Strengths, Weaknesses &amp; &quot;Where You Actually Fit&quot;
                </h3>
                <p className="mt-2.5 font-sans text-[14.5px] leading-relaxed text-[var(--text-secondary)]">
                  Combines your resume stack, CGPA/branch eligibility, and Coding Arena progress to map your 5-axis skill radar and rank which visiting recruiters fit your strengths right now—plus exact gaps to fix.
                </p>
              </div>
              <button
                type="button"
                onClick={() => onSelectTab('ats')}
                className="mt-6 inline-flex cursor-pointer items-center gap-2 font-mono text-[12.5px] text-[var(--text-primary)] hover:text-[var(--accent)]"
              >
                <span>Inspect My Company Fit Ranking</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>

            {/* Card 3 */}
            <div className="group flex flex-col justify-between p-6 transition-colors hover:bg-[var(--bg-secondary)]/45 sm:p-8 md:border-r md:border-[var(--border-subtle)]">
              <div>
                <div className="flex items-center justify-between">
                  <span className="oc-eyebrow text-[var(--accent)]">
                    MODULE_03 // INTERVIEW TOMORROW
                  </span>
                  <Building2 className="h-4 w-4 text-[var(--text-secondary)] group-hover:text-[var(--accent)]" />
                </div>
                <h3 className="oc-h3 mt-4 text-[var(--text-primary)]">
                  Multi-Year University Company Historical Vault
                </h3>
                <p className="mt-2.5 font-sans text-[14.5px] leading-relaxed text-[var(--text-secondary)]">
                  Every hiring cycle from last year back to the very first year each company visited campus: exact roles, base vs. CTC packages, CGPA cutoffs, round structures, and actual OA/interview questions asked.
                </p>
              </div>
              <button
                type="button"
                onClick={() => onSelectTab('vault')}
                className="mt-6 inline-flex cursor-pointer items-center gap-2 font-mono text-[12.5px] text-[var(--text-primary)] hover:text-[var(--accent)]"
              >
                <span>Browse Multi-Year Company Records</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>

            {/* Card 4 */}
            <div className="group flex flex-col justify-between p-6 transition-colors hover:bg-[var(--bg-secondary)]/45 sm:p-8">
              <div>
                <div className="flex items-center justify-between">
                  <span className="oc-eyebrow text-[var(--accent)]">
                    MODULE_04 // 2ND YEAR -&gt; FINAL YEAR
                  </span>
                  <Code2 className="h-4 w-4 text-[var(--text-secondary)] group-hover:text-[var(--accent)]" />
                </div>
                <h3 className="oc-h3 mt-4 text-[var(--text-primary)]">
                  Company-Wise Coding Arena (Easy -&gt; Medium -&gt; Hard)
                </h3>
                <p className="mt-2.5 font-sans text-[14.5px] leading-relaxed text-[var(--text-secondary)]">
                  LeetCode-style in-browser coding workspace filtered by campus recruiter and difficulty ladder. Run live test suites, unlock harder tiers, and automatically boost your Company Fit score as you solve.
                </p>
              </div>
              <button
                type="button"
                onClick={() => onSelectTab('arena')}
                className="mt-6 inline-flex cursor-pointer items-center gap-2 font-mono text-[12.5px] text-[var(--text-primary)] hover:text-[var(--accent)]"
              >
                <span>Launch Coding Workspace</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
