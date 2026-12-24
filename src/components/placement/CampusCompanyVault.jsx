import React, { useState, useEffect } from 'react';
import {
  Search,
  Calendar,
  Briefcase,
  IndianRupee,
  GraduationCap,
  Layers,
  Code2,
  ArrowRight,
  Users,
  CheckCircle2,
} from 'lucide-react';
import { CAMPUS_COMPANIES } from '../../data/placementData';

export default function CampusCompanyVault({
  selectedCompanyId,
  onSelectCompanyId,
  atsAnalysis,
  onOpenProblemInArena,
  onPracticeCompanyInArena,
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedYear, setSelectedYear] = useState(null);

  const activeCompany =
    CAMPUS_COMPANIES.find((c) => c.id === selectedCompanyId) || CAMPUS_COMPANIES[0];

  useEffect(() => {
    if (activeCompany?.visitHistory?.length) {
      setSelectedYear(activeCompany.visitHistory[0].year);
    }
  }, [activeCompany.id]);

  const filteredCompanies = CAMPUS_COMPANIES.filter(
    (c) =>
      c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.tier.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const activeVisit =
    activeCompany.visitHistory.find((v) => v.year === selectedYear) ||
    activeCompany.visitHistory[0];

  const matchInfo = atsAnalysis.companyMatches.find(
    (m) => m.company.id === activeCompany.id
  );

  return (
    <div className="mx-auto max-w-7xl px-3 py-6 sm:px-6 sm:py-8 space-y-6">
      {/* HEADER BOX */}
      <div className="nb-card-lg p-6 sm:p-8">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
          <div>
            <span className="nb-sticker bg-[#7DD3FC]">
              MODULE 03 // &quot;INTERVIEW TOMORROW&quot; CAMPUS ARCHIVE
            </span>
            <h1 className="oc-h2 mt-3 text-[var(--nb-ink)]">
              Multi-Year University Company Record Vault (2012 → 2025).
            </h1>
            <p className="mt-2 max-w-2xl font-sans text-[15px] text-[var(--nb-muted)]">
              Open any recruiter&apos;s campus ledger from last year all the way back to
              their very first university drive: roles offered, CTC &amp; base packages,
              CGPA cutoffs, round structures, and real past questions.
            </p>
          </div>

          <div className="relative w-full lg:w-76">
            <Search className="pointer-events-none absolute top-3 left-3 h-4 w-4 text-[var(--nb-ink)]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search company or tier..."
              className="h-10 w-full border-2 border-[var(--nb-border)] bg-[var(--nb-card)] pr-3 pl-9 font-mono text-[12.5px] font-bold text-[var(--nb-ink)] shadow-[3px_3px_0px_var(--nb-shadow)] outline-none"
            />
          </div>
        </div>
      </div>

      {/* DIRECTORY + BOARDING-PASS LEDGER */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left 4 Cols: Recruiter Directory */}
        <aside className="nb-card overflow-hidden self-start lg:col-span-4">
          <div className="border-b-2 border-[var(--nb-border)] bg-[#111111] px-5 py-3 font-mono text-[12px] font-bold text-[#A3E635]">
            CAMPUS RECRUITERS ({filteredCompanies.length})
          </div>

          <div className="divide-y-2 divide-[var(--nb-border)]">
            {filteredCompanies.map((comp) => {
              const isSelected = comp.id === activeCompany.id;
              const fit = atsAnalysis.companyMatches.find(
                (m) => m.company.id === comp.id
              );
              return (
                <button
                  key={comp.id}
                  type="button"
                  onClick={() => onSelectCompanyId(comp.id)}
                  className={`flex w-full cursor-pointer flex-col items-start p-4 px-5 text-left transition-colors ${
                    isSelected
                      ? 'bg-[#A3E635] text-[#111111]'
                      : 'bg-[var(--nb-card)] text-[var(--nb-ink)] hover:bg-[var(--nb-subtle)]'
                  }`}
                >
                  <div className="flex w-full items-center justify-between gap-2">
                    <span className="font-mono text-[15px] font-bold">
                      {comp.name}
                    </span>
                    <span
                      className={`border-2 border-[#111111] px-2 py-0.5 font-mono text-[11px] font-bold tabular-nums ${
                        isSelected
                          ? 'bg-[#111111] text-[#A3E635]'
                          : 'bg-[#FDE047] text-[#111111]'
                      }`}
                    >
                      ₹{comp.latestCtcLpa}L
                    </span>
                  </div>

                  <div className="mt-1.5 flex w-full items-center justify-between font-mono text-[11px] font-bold opacity-85">
                    <span>
                      Since {comp.firstVisitedYear} • {comp.totalAlumniHired} hired
                    </span>
                    {fit && <span>{fit.fitScore}% Fit</span>}
                  </div>
                </button>
              );
            })}
          </div>
        </aside>

        {/* Right 8 Cols: Selected Company Multi-Year Boarding Pass */}
        <div className="space-y-6 lg:col-span-8">
          {/* Jet-Black Boarding Pass Top Header */}
          <div className="border-2 border-[#111111] bg-[#111111] p-6 text-white shadow-[6px_6px_0px_#A3E635]">
            <div className="flex flex-col justify-between gap-4 border-b-2 border-dashed border-white/25 pb-5 sm:flex-row sm:items-start">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="border border-white bg-[#A3E635] px-2 py-0.5 font-mono text-[11px] font-bold text-[#111111]">
                    {activeCompany.shortCode}
                  </span>
                  <h2 className="oc-h2 text-white">{activeCompany.name}</h2>
                  <span className="border border-white/30 bg-white/10 px-2 py-0.5 font-mono text-[11px] text-[#FDE047]">
                    {activeCompany.tier}
                  </span>
                </div>
                <p className="mt-2.5 max-w-2xl font-sans text-[14px] text-neutral-300">
                  {activeCompany.idealProfile}
                </p>
              </div>

              {matchInfo && (
                <div className="shrink-0 border-2 border-[#111111] bg-[#FDE047] px-3.5 py-2 text-right font-mono text-[#111111]">
                  <div className="text-[10px] font-bold">YOUR RESUME FIT</div>
                  <div className="text-[22px] font-bold leading-tight tabular-nums">
                    {matchInfo.fitScore}%
                  </div>
                </div>
              )}
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 font-mono text-[12px]">
              <div className="flex flex-wrap gap-4 text-neutral-300 tabular-nums">
                <span className="flex items-center gap-1.5">
                  <Calendar className="h-3.5 w-3.5 text-[#A3E635]" />
                  1st Campus Visit: {activeCompany.firstVisitedYear}
                </span>
                <span className="flex items-center gap-1.5">
                  <Users className="h-3.5 w-3.5 text-[#A3E635]" />
                  Total Hired: {activeCompany.totalAlumniHired}
                </span>
                <span className="flex items-center gap-1.5">
                  <GraduationCap className="h-3.5 w-3.5 text-[#A3E635]" />
                  Branches: {activeCompany.allowedBranches.join(', ')}
                </span>
              </div>

              <button
                type="button"
                onClick={() => onPracticeCompanyInArena(activeCompany.id)}
                className="cursor-pointer border-2 border-white bg-[#A3E635] px-3 py-1.5 font-mono text-[11.5px] font-bold text-[#111111]"
              >
                PRACTICE {activeCompany.shortCode} CODING OAS →
              </button>
            </div>
          </div>

          {/* YEAR TIMELINE SWITCHER */}
          <div className="nb-card p-6">
            <div className="font-mono text-[11.5px] font-bold uppercase text-[var(--nb-muted)]">
              SELECT HIRING YEAR ({activeCompany.firstVisitedYear} → 2025):
            </div>

            <div className="mt-3 flex flex-wrap gap-2.5">
              {activeCompany.visitHistory.map((v, idx) => {
                const active = v.year === activeVisit.year;
                const isFirst = v.year === activeCompany.firstVisitedYear;
                return (
                  <button
                    key={v.year}
                    type="button"
                    onClick={() => setSelectedYear(v.year)}
                    className={`nb-btn cursor-pointer px-4 py-2 font-mono text-[13px] font-bold tabular-nums ${
                      active
                        ? 'bg-[#A3E635] text-[#111111]'
                        : 'bg-[var(--nb-card)] text-[var(--nb-ink)]'
                    }`}
                  >
                    <span>{v.year}</span>
                    {idx === 0 && (
                      <span className="ml-1.5 border border-[#111111] bg-[#FDE047] px-1 text-[10px] text-[#111111]">
                        LAST DRIVE
                      </span>
                    )}
                    {isFirst && idx !== 0 && (
                      <span className="ml-1.5 border border-[#111111] bg-[#7DD3FC] px-1 text-[10px] text-[#111111]">
                        1ST VISIT
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {/* 4-Box Year Snapshot */}
            <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="border-2 border-[var(--nb-border)] bg-[var(--nb-subtle)] p-4">
                <div className="flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase">
                  <Briefcase className="h-3.5 w-3.5" />
                  <span>ROLES OFFERED ({activeVisit.year})</span>
                </div>
                <div className="mt-2 space-y-1 font-mono text-[13px] font-bold">
                  {activeVisit.roles.map((r) => (
                    <div key={r}>• {r}</div>
                  ))}
                </div>
              </div>

              <div className="border-2 border-[#111111] bg-[#A3E635]/35 p-4">
                <div className="flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase">
                  <IndianRupee className="h-3.5 w-3.5" />
                  <span>PACKAGE &amp; STIPEND ({activeVisit.year})</span>
                </div>
                <div className="mt-2 font-mono text-[13px] font-bold tabular-nums">
                  {activeVisit.ctcBreakdown}
                </div>
                <div className="mt-1 font-mono text-[11.5px] font-medium opacity-85">
                  Intern Stipend: {activeVisit.internStipend}
                </div>
              </div>

              <div className="border-2 border-[var(--nb-border)] bg-[var(--nb-subtle)] p-4">
                <div className="font-mono text-[11px] font-bold uppercase">
                  ELIGIBILITY CUTOFF
                </div>
                <div className="mt-1.5 font-mono text-[16px] font-bold tabular-nums">
                  {activeVisit.cgpaCutoff.toFixed(1)} CGPA Minimum
                </div>
                <div className="font-mono text-[11px] text-[var(--nb-muted)]">
                  Zero active backlogs
                </div>
              </div>

              <div className="border-2 border-[var(--nb-border)] bg-[var(--nb-subtle)] p-4">
                <div className="font-mono text-[11px] font-bold uppercase">
                  SENIORS SELECTED ({activeVisit.year})
                </div>
                <div className="mt-1.5 font-mono text-[16px] font-bold tabular-nums">
                  {activeVisit.hiredCount} Offers Extended
                </div>
                <div className="font-mono text-[11px] text-[var(--nb-muted)]">
                  Verified campus placement cell ledger
                </div>
              </div>
            </div>

            {/* Rounds */}
            <div className="mt-6">
              <div className="flex items-center gap-2 font-mono text-[12px] font-bold uppercase">
                <Layers className="h-4 w-4" />
                <span>{activeVisit.year} SELECTION PIPELINE</span>
              </div>
              <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {activeVisit.rounds.map((r, i) => (
                  <div
                    key={r}
                    className="flex items-start gap-2.5 border-2 border-[var(--nb-border)] bg-[var(--nb-card)] p-3 font-sans text-[13px] font-medium"
                  >
                    <span className="border border-[#111111] bg-[#FDE047] px-1.5 py-0.5 font-mono text-[11px] font-bold text-[#111111]">
                      0{i + 1}
                    </span>
                    <span>{r}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Exact Questions Asked */}
            <div className="mt-7">
              <div className="flex items-center gap-2 font-mono text-[12px] font-bold uppercase">
                <CheckCircle2 className="h-4 w-4 text-[#059669]" />
                <span>ACTUAL QUESTIONS ASKED ON CAMPUS ({activeVisit.year})</span>
              </div>

              <div className="mt-3 space-y-3">
                {activeVisit.questions.map((qItem, idx) => (
                  <div
                    key={`${activeVisit.year}-${idx}`}
                    className="border-2 border-[var(--nb-border)] bg-[var(--nb-card)] p-4 shadow-[3px_3px_0px_var(--nb-shadow)]"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="nb-sticker bg-[#FDE047]">{qItem.round}</span>
                        <span className="font-mono text-[11.5px] font-bold text-[var(--nb-muted)]">
                          Topic: {qItem.topic}
                        </span>
                      </div>

                      {qItem.linkedProblemId && (
                        <button
                          type="button"
                          onClick={() => onOpenProblemInArena(qItem.linkedProblemId)}
                          className="nb-btn inline-flex cursor-pointer items-center gap-1.5 bg-[#A3E635] px-3 py-1 font-mono text-[11px] font-bold text-[#111111]"
                        >
                          <Code2 className="h-3.5 w-3.5" />
                          <span>SOLVE IN ARENA</span>
                          <ArrowRight className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>

                    <p className="mt-3 font-sans text-[14.5px] font-medium leading-relaxed text-[var(--nb-ink)]">
                      &ldquo;{qItem.q}&rdquo;
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
