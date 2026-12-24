import React, { useState } from 'react';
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
  const [spotlightId, setSpotlightId] = useState('amazon');

  const topFit = atsAnalysis.companyMatches[0];
  const weakTotal = atsAnalysis.lineDiffs.filter(
    (l) => l.isBullet && !l.isStrong
  ).length;
  const currentLiveAts =
    weakTotal === 0
      ? atsAnalysis.atsScoreBefore
      : Math.min(
          atsAnalysis.projectedAfterFixes,
          Math.round(
            atsAnalysis.atsScoreBefore +
              (acceptedFixesCount / weakTotal) *
                (atsAnalysis.projectedAfterFixes - atsAnalysis.atsScoreBefore)
          )
        );

  const isSecondYear = studentYear === '2nd';
  const spotlightComp =
    CAMPUS_COMPANIES.find((c) => c.id === spotlightId) || CAMPUS_COMPANIES[1];
  const spotlightLatest = spotlightComp.visitHistory[0];
  const spotlightFit = atsAnalysis.companyMatches.find(
    (m) => m.company.id === spotlightComp.id
  );

  return (
    <div className="mx-auto max-w-7xl px-3 py-6 sm:px-6 sm:py-8">
      {/* ASYMMETRIC 7/5 NEO-BRUTALIST STARTUP HERO */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left 7 Cols: Bold Startup Value Pitch Box */}
        <div className="nb-card-lg flex flex-col justify-between p-6 sm:p-9 lg:col-span-7">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span
                className="nb-sticker"
                style={{
                  backgroundColor: isSecondYear ? '#7DD3FC' : '#FDE047',
                }}
              >
                {isSecondYear
                  ? '2ND YEAR TRACK // BUILD EARLY'
                  : 'NO MORE BLIND PLACEMENT PREP'}
              </span>
              <span className="nb-sticker bg-[#A3E635]">
                2012–2025 CAMPUS RECORDS
              </span>
            </div>

            <h1 className="oc-hero-h1 mt-5 text-[var(--nb-ink)]">
              {isSecondYear ? (
                <>
                  Master company-tagged OAs before 3rd year begins.
                </>
              ) : (
                <>
                  Fix your resume. See where you fit. Crack tomorrow&apos;s OA.
                </>
              )}
            </h1>

            <p className="mt-4 max-w-xl font-sans text-[15.5px] leading-relaxed text-[var(--nb-muted)]">
              {isSecondYear
                ? 'Stop solving random problems without direction. Pick a campus recruiter, climb from Level 1 Easy to Level 3 Hard in our browser coding arena, and build verified placement readiness.'
                : 'Built for engineering students facing placement heat: side-by-side ATS resume bullet correction, honest strength/weakness company fit matching, and every year of past campus packages & questions.'}
            </p>
          </div>

          <div className="mt-7">
            <div className="flex flex-wrap items-center gap-3">
              {isSecondYear ? (
                <>
                  <button
                    type="button"
                    onClick={() => onSelectTab('arena')}
                    className="nb-btn inline-flex cursor-pointer items-center gap-2 bg-[#A3E635] px-5 py-3 font-mono text-[13px] font-bold text-[#111111]"
                  >
                    <span>ENTER CODING ARENA (EASY → HARD)</span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onSelectTab('vault')}
                    className="nb-btn inline-flex cursor-pointer items-center gap-2 bg-[var(--nb-card)] px-5 py-3 font-mono text-[13px] font-bold text-[var(--nb-ink)]"
                  >
                    <span>BROWSE CAMPUS PACKAGES</span>
                  </button>
                </>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => onSelectTab('ats')}
                    className="nb-btn inline-flex cursor-pointer items-center gap-2 bg-[#A3E635] px-5 py-3 font-mono text-[13px] font-bold text-[#111111]"
                  >
                    <span>UPLOAD &amp; FIX RESUME (.PDF)</span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onSelectTab('vault')}
                    className="nb-btn inline-flex cursor-pointer items-center gap-2 bg-[#FDE047] px-5 py-3 font-mono text-[13px] font-bold text-[#111111]"
                  >
                    <Zap className="h-4 w-4" />
                    <span>INTERVIEW TOMORROW?</span>
                  </button>
                </>
              )}
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t-2 border-dashed border-[var(--nb-border)]/30 pt-4 font-mono text-[11.5px] text-[var(--nb-muted)]">
              <span>
                Currently in{' '}
                <strong className="text-[var(--nb-ink)]">
                  {isSecondYear ? '2nd-Year Foundation Mode' : '3rd/4th-Year Placement Mode'}
                </strong>
              </span>
              <button
                type="button"
                onClick={() => onChangeYear(isSecondYear ? '3rd' : '2nd')}
                className="inline-flex cursor-pointer items-center gap-1.5 font-bold underline decoration-2 underline-offset-4 hover:text-[#059669]"
              >
                <GraduationCap className="h-3.5 w-3.5" />
                <span>
                  Switch to {isSecondYear ? '3rd/4th Year Mode' : '2nd Year Mode'}
                </span>
              </button>
            </div>
          </div>
        </div>

        {/* Right 5 Cols: Iconic Jet-Black Boarding-Pass Campus Dossier Card */}
        <div className="flex flex-col justify-between border-2 border-[#111111] bg-[#111111] p-6 text-white shadow-[6px_6px_0px_#A3E635] sm:p-7 lg:col-span-5">
          <div>
            {/* Mini Recruiter Tabs on Boarding Pass */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-dashed border-white/25 pb-3 font-mono text-[11px]">
              <span className="font-bold text-[#A3E635]">
                CAMPUS_DOSSIER // SINCE {spotlightComp.firstVisitedYear}
              </span>
              <span className="bg-white/10 px-2 py-0.5 text-white tabular-nums">
                {spotlightComp.totalAlumniHired} SENIORS HIRED
              </span>
            </div>

            <div className="mt-3 flex flex-wrap gap-1.5">
              {['amazon', 'atlassian', 'microsoft', 'razorpay', 'jpmorgan'].map(
                (cid) => {
                  const cObj = CAMPUS_COMPANIES.find((x) => x.id === cid);
                  if (!cObj) return null;
                  const active = cid === spotlightComp.id;
                  return (
                    <button
                      key={cid}
                      type="button"
                      onClick={() => setSpotlightId(cid)}
                      className={`cursor-pointer border px-2 py-0.5 font-mono text-[10.5px] font-bold transition-colors ${
                        active
                          ? 'border-[#A3E635] bg-[#A3E635] text-[#111111]'
                          : 'border-white/25 bg-white/5 text-neutral-300 hover:border-white'
                      }`}
                    >
                      {cObj.shortCode}
                    </button>
                  );
                }
              )}
            </div>

            <div className="mt-4 flex items-baseline justify-between gap-2">
              <h2 className="font-mono text-[24px] font-bold tracking-tight text-white">
                {spotlightComp.name.toUpperCase()}
              </h2>
              <span className="font-mono text-[12px] text-[#FDE047]">
                {spotlightLatest.year} DRIVE
              </span>
            </div>

            <div className="mt-1 font-mono text-[14px] font-bold text-[#A3E635] tabular-nums">
              ₹{spotlightComp.latestCtcLpa} LPA (₹{spotlightComp.latestBaseLpa}L Base) • Cutoff:{' '}
              {spotlightComp.cgpaBar} CGPA
            </div>

            <div className="mt-4 border-2 border-white/15 bg-white/[0.04] p-3.5">
              <div className="font-mono text-[10px] tracking-[0.06em] text-[#7DD3FC] uppercase">
                ACTUAL {spotlightLatest.year} CAMPUS QUESTION ASKED:
              </div>
              <p className="mt-1 font-sans text-[13px] leading-snug text-neutral-200">
                &ldquo;{spotlightLatest.questions[0]?.q}&rdquo;
              </p>
            </div>
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t-2 border-dashed border-white/25 pt-4">
            <div className="font-mono text-[12px] font-bold text-[#FDE047] tabular-nums">
              YOUR RESUME FIT: {spotlightFit ? `${spotlightFit.fitScore}%` : '—'}
            </div>
            <button
              type="button"
              onClick={() => onOpenCompanyInVault(spotlightComp.id)}
              className="cursor-pointer border-2 border-[#111111] bg-[#A3E635] px-3 py-1.5 font-mono text-[11.5px] font-bold text-[#111111] transition-transform hover:-translate-y-0.5"
            >
              ALL YEARS ({spotlightComp.firstVisitedYear}→2025) →
            </button>
          </div>
        </div>
      </section>

      {/* URGENT "INTERVIEW TOMORROW?" TICKET STAMP BAR */}
      <section className="nb-card mt-7 p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="nb-sticker bg-[#FDA4AF]">URGENT PREP</span>
            <span className="font-mono text-[13px] font-bold text-[var(--nb-ink)]">
              INTERVIEW TOMORROW? OPEN FULL UNIVERSITY RECORD (2012–2025):
            </span>
          </div>
          <span className="font-mono text-[11px] text-[var(--nb-faint)]">
            Click any recruiter to inspect roles, CTC &amp; past questions
          </span>
        </div>

        <div className="mt-4 flex flex-wrap gap-2.5">
          {CAMPUS_COMPANIES.map((comp) => (
            <button
              key={comp.id}
              type="button"
              onClick={() => onOpenCompanyInVault(comp.id)}
              className="nb-btn inline-flex cursor-pointer items-center gap-2 bg-[var(--nb-card)] px-3.5 py-2 font-mono text-[12px] font-bold text-[var(--nb-ink)]"
            >
              <span>{comp.name}</span>
              <span className="border border-[#111111] bg-[#A3E635] px-1.5 py-0.5 text-[10.5px] text-[#111111] tabular-nums">
                ₹{comp.latestCtcLpa}L
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* 4 BOLD NEO-BRUTALIST TELEMETRY CARDS */}
      <section className="mt-7 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <button
          type="button"
          onClick={() => onSelectTab('ats')}
          className="nb-card group cursor-pointer p-5 text-left transition-transform hover:-translate-y-0.5"
        >
          <span className="nb-sticker bg-[#A3E635]">01 // ATS SCORE</span>
          <div className="oc-stat-value mt-4 text-[38px] text-[var(--nb-ink)]">
            {currentLiveAts}
            <span className="text-[18px] text-[var(--nb-faint)]">/100</span>
          </div>
          <div className="mt-2 font-mono text-[12px] font-bold text-[var(--nb-muted)]">
            {atsAnalysis.weakBulletCount} weak bullets flagged → Fix side-by-side
          </div>
        </button>

        <button
          type="button"
          onClick={() => onSelectTab('ats')}
          className="nb-card group cursor-pointer p-5 text-left transition-transform hover:-translate-y-0.5"
        >
          <span className="nb-sticker bg-[#FDE047]">02 // BEST FIT</span>
          <div className="oc-stat-value mt-4 truncate text-[25px] text-[var(--nb-ink)]">
            {topFit ? topFit.company.name : 'Scan Resume'}
          </div>
          <div className="mt-2 font-mono text-[12px] font-bold text-[var(--nb-muted)] tabular-nums">
            {topFit
              ? `${topFit.fitScore}% Match • ₹${topFit.company.latestCtcLpa} LPA`
              : ''}
          </div>
        </button>

        <button
          type="button"
          onClick={() => onSelectTab('vault')}
          className="nb-card group cursor-pointer p-5 text-left transition-transform hover:-translate-y-0.5"
        >
          <span className="nb-sticker bg-[#7DD3FC]">03 // CAMPUS VAULT</span>
          <div className="oc-stat-value mt-4 text-[38px] text-[var(--nb-ink)]">
            13 <span className="text-[18px] text-[var(--nb-faint)]">YEARS</span>
          </div>
          <div className="mt-2 font-mono text-[12px] font-bold text-[var(--nb-muted)]">
            2012–2025 roles, packages &amp; senior Qs
          </div>
        </button>

        <button
          type="button"
          onClick={() => onSelectTab('arena')}
          className="nb-card group cursor-pointer p-5 text-left transition-transform hover:-translate-y-0.5"
        >
          <span className="nb-sticker bg-[#FDA4AF]">04 // DSA ARENA</span>
          <div className="oc-stat-value mt-4 text-[38px] text-[var(--nb-ink)]">
            {solvedCount}
            <span className="text-[18px] text-[var(--nb-faint)]">
              /{totalProblems}
            </span>
          </div>
          <div className="mt-2 font-mono text-[12px] font-bold text-[var(--nb-muted)]">
            Easy → Medium → Hard company OAs
          </div>
        </button>
      </section>

      {/* 4 CONNECTED PRODUCT PILLARS (2x2 NEO-BRUTALIST MODULES) */}
      <section className="mt-10">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="nb-sticker bg-[#C4B5FD]">PLATFORM ARCHITECTURE</span>
            <h2 className="oc-h2 mt-3 text-[var(--nb-ink)]">
              Everything an engineering student needs from Year 2 to Offer Day.
            </h2>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2">
          <div className="nb-card flex flex-col justify-between p-6 sm:p-7">
            <div>
              <div className="flex items-center justify-between">
                <span className="nb-sticker bg-[#A3E635]">MODULE 01 • 3RD/4TH YR</span>
                <FileCheck2 className="h-5 w-5 text-[var(--nb-ink)]" />
              </div>
              <h3 className="oc-h3 mt-4 text-[var(--nb-ink)]">
                ATS Resume Checker &amp; Side-by-Side Auto-Corrector
              </h3>
              <p className="mt-2 font-sans text-[14.5px] leading-relaxed text-[var(--nb-muted)]">
                Upload your `.pdf` or `.txt` resume. Spot passive starters (`&quot;Worked on&quot;`,
                `&quot;Helped in&quot;`) and unquantified project bullets on the left, and apply
                high-impact quantified ATS rewrites on the right in 1 click.
              </p>
            </div>
            <div className="mt-6">
              <button
                type="button"
                onClick={() => onSelectTab('ats')}
                className="nb-btn inline-flex cursor-pointer items-center gap-2 bg-[#A3E635] px-4 py-2 font-mono text-[12px] font-bold text-[#111111]"
              >
                <span>OPEN ATS RESUME FIXER</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          <div className="nb-card flex flex-col justify-between p-6 sm:p-7">
            <div>
              <div className="flex items-center justify-between">
                <span className="nb-sticker bg-[#FDE047]">MODULE 02 • SWOT FIT</span>
                <Compass className="h-5 w-5 text-[var(--nb-ink)]" />
              </div>
              <h3 className="oc-h3 mt-4 text-[var(--nb-ink)]">
                Strengths, Weaknesses &amp; &quot;Where You Actually Fit&quot;
              </h3>
              <p className="mt-2 font-sans text-[14.5px] leading-relaxed text-[var(--nb-muted)]">
                Cross-checks your resume skills, CGPA/branch eligibility, and Coding Arena
                solves against real recruiter bars so you know which companies are high-fit
                priorities and what keywords to add.
              </p>
            </div>
            <div className="mt-6">
              <button
                type="button"
                onClick={() => onSelectTab('ats')}
                className="nb-btn inline-flex cursor-pointer items-center gap-2 bg-[#FDE047] px-4 py-2 font-mono text-[12px] font-bold text-[#111111]"
              >
                <span>CHECK MY COMPANY FIT</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          <div className="nb-card flex flex-col justify-between p-6 sm:p-7">
            <div>
              <div className="flex items-center justify-between">
                <span className="nb-sticker bg-[#7DD3FC]">MODULE 03 • VAULT</span>
                <Building2 className="h-5 w-5 text-[var(--nb-ink)]" />
              </div>
              <h3 className="oc-h3 mt-4 text-[var(--nb-ink)]">
                Multi-Year University Company Archive (2012 → 2025)
              </h3>
              <p className="mt-2 font-sans text-[14.5px] leading-relaxed text-[var(--nb-muted)]">
                Have an interview tomorrow? Open the company&apos;s boarding-pass ledger to
                see every year since it first visited campus: roles offered, base vs CTC
                packages, cutoffs, and exact questions asked.
              </p>
            </div>
            <div className="mt-6">
              <button
                type="button"
                onClick={() => onSelectTab('vault')}
                className="nb-btn inline-flex cursor-pointer items-center gap-2 bg-[#7DD3FC] px-4 py-2 font-mono text-[12px] font-bold text-[#111111]"
              >
                <span>EXPLORE HISTORICAL VAULT</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          <div className="nb-card flex flex-col justify-between p-6 sm:p-7">
            <div>
              <div className="flex items-center justify-between">
                <span className="nb-sticker bg-[#FDA4AF]">MODULE 04 • 2ND YR+</span>
                <Code2 className="h-5 w-5 text-[var(--nb-ink)]" />
              </div>
              <h3 className="oc-h3 mt-4 text-[var(--nb-ink)]">
                Company-Wise Coding Arena (Easy → Medium → Hard)
              </h3>
              <p className="mt-2 font-sans text-[14.5px] leading-relaxed text-[var(--nb-muted)]">
                LeetCode-style workspace filtered by campus company and difficulty gates.
                Write code in JS, Python, C++, or Java, run live test suites, and watch
                your Company Fit score climb automatically.
              </p>
            </div>
            <div className="mt-6">
              <button
                type="button"
                onClick={() => onSelectTab('arena')}
                className="nb-btn inline-flex cursor-pointer items-center gap-2 bg-[#FDA4AF] px-4 py-2 font-mono text-[12px] font-bold text-[#111111]"
              >
                <span>LAUNCH CODING WORKSPACE</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
