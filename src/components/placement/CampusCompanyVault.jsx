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
    <div className="mx-auto max-w-[1440px] px-4 py-6 sm:px-6 space-y-6">
      {/* Header */}
      <div className="ed-card p-6 sm:p-8">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
          <div>
            <div className="ed-eyebrow text-[var(--ed-green)]">
              // &quot;INTERVIEW TOMORROW&quot; CAMPUS ARCHIVE
            </div>
            <h1 className="mt-1.5 text-2xl font-bold text-[var(--ed-text)] sm:text-3xl">
              Multi-Year University Placement Record Vault (2012 → 2025)
            </h1>
            <p className="mt-2 max-w-2xl text-[14.5px] text-[var(--ed-text-secondary)]">
              Inspect every hiring year from last season back to the first university
              drive: roles offered, CTC &amp; base packages, CGPA cutoffs, round
              structures, and real senior-reported questions.
            </p>
          </div>

          <div className="relative w-full lg:w-72">
            <Search className="pointer-events-none absolute top-2.5 left-3 h-4 w-4 text-[var(--ed-text-muted)]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search company or tier..."
              className="h-9 w-full rounded-[6px] border border-[var(--ed-border)] bg-[var(--ed-bg)] pr-3 pl-9 font-mono text-[12.5px] text-[var(--ed-text)] outline-none focus:border-[var(--ed-green)]"
            />
          </div>
        </div>
      </div>

      {/* Directory + Multi-Year Ledger */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <aside className="ed-card overflow-hidden self-start lg:col-span-4">
          <div className="border-b border-[var(--ed-border)] bg-[var(--ed-subtle)] px-5 py-3 font-mono text-[11px] font-bold text-[var(--ed-text-muted)]">
            CAMPUS RECRUITERS ({filteredCompanies.length})
          </div>

          <div className="divide-y divide-[var(--ed-border)]">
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
                      ? 'bg-[var(--ed-green-soft)]'
                      : 'bg-[var(--ed-surface)] hover:bg-[var(--ed-hover)]'
                  }`}
                >
                  <div className="flex w-full items-center justify-between gap-2">
                    <span className="font-bold text-[15px] text-[var(--ed-text)]">
                      {comp.name}
                    </span>
                    <span className="rounded bg-[var(--ed-green-soft)] px-2 py-0.5 font-mono text-[11.5px] font-bold text-[var(--ed-green)] tabular-nums">
                      ₹{comp.latestCtcLpa}L
                    </span>
                  </div>

                  <div className="mt-1 flex w-full items-center justify-between font-mono text-[11px] text-[var(--ed-text-muted)]">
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

        <div className="space-y-6 lg:col-span-8">
          {/* Company Summary Card */}
          <div className="ed-card p-6">
            <div className="flex flex-col justify-between gap-4 border-b border-[var(--ed-border)] pb-5 sm:flex-row sm:items-start">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded bg-[var(--ed-green)] px-2 py-0.5 font-mono text-[11px] font-bold text-white">
                    {activeCompany.shortCode}
                  </span>
                  <h2 className="text-2xl font-bold text-[var(--ed-text)]">
                    {activeCompany.name}
                  </h2>
                  <span className="rounded border border-[var(--ed-border)] bg-[var(--ed-bg)] px-2 py-0.5 font-mono text-[11px] text-[var(--ed-text-secondary)]">
                    {activeCompany.tier}
                  </span>
                </div>
                <p className="mt-2.5 max-w-2xl text-[14px] text-[var(--ed-text-secondary)]">
                  {activeCompany.idealProfile}
                </p>
              </div>

              {matchInfo && (
                <div className="shrink-0 rounded-[8px] border border-[var(--ed-green-border)] bg-[var(--ed-green-soft)] px-3.5 py-2 text-right font-mono">
                  <div className="text-[10px] font-bold text-[var(--ed-text-muted)]">
                    YOUR RESUME FIT
                  </div>
                  <div className="text-[20px] font-bold text-[var(--ed-green)] tabular-nums">
                    {matchInfo.fitScore}%
                  </div>
                </div>
              )}
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 font-mono text-[12px]">
              <div className="flex flex-wrap gap-4 text-[var(--ed-text-secondary)] tabular-nums">
                <span className="flex items-center gap-1.5">
                  <Calendar className="h-3.5 w-3.5 text-[var(--ed-green)]" />
                  1st Campus Visit: {activeCompany.firstVisitedYear}
                </span>
                <span className="flex items-center gap-1.5">
                  <Users className="h-3.5 w-3.5 text-[var(--ed-green)]" />
                  Total Hired: {activeCompany.totalAlumniHired}
                </span>
                <span className="flex items-center gap-1.5">
                  <GraduationCap className="h-3.5 w-3.5 text-[var(--ed-green)]" />
                  {activeCompany.allowedBranches.join(', ')}
                </span>
              </div>

              <button
                type="button"
                onClick={() => onPracticeCompanyInArena(activeCompany.id)}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-[6px] bg-[var(--ed-green)] px-3 py-1.5 font-mono text-[11.5px] font-bold text-white hover:bg-[var(--ed-green-hover)]"
              >
                <Code2 className="h-3.5 w-3.5" />
                <span>Solve {activeCompany.shortCode} Coding OAs</span>
              </button>
            </div>
          </div>

          {/* Year Timeline & Historical Questions */}
          <div className="ed-card p-6">
            <div className="ed-eyebrow text-[var(--ed-text-muted)]">
              SELECT HIRING YEAR ({activeCompany.firstVisitedYear} → 2025):
            </div>

            <div className="mt-3 flex flex-wrap gap-2">
              {activeCompany.visitHistory.map((v, idx) => {
                const active = v.year === activeVisit.year;
                const isFirst = v.year === activeCompany.firstVisitedYear;
                return (
                  <button
                    key={v.year}
                    type="button"
                    onClick={() => setSelectedYear(v.year)}
                    className={`cursor-pointer rounded-[6px] px-3.5 py-2 font-mono text-[12.5px] font-bold tabular-nums transition-colors ${
                      active
                        ? 'bg-[var(--ed-green)] text-white'
                        : 'border border-[var(--ed-border)] bg-[var(--ed-bg)] text-[var(--ed-text-secondary)] hover:border-[var(--ed-green)]'
                    }`}
                  >
                    <span>{v.year}</span>
                    {idx === 0 && (
                      <span className="ml-1.5 text-[10px] opacity-85">LATEST</span>
                    )}
                    {isFirst && idx !== 0 && (
                      <span className="ml-1.5 text-[10px] opacity-85">1ST VISIT</span>
                    )}
                  </button>
                );
              })}
            </div>

            <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="rounded-[6px] border border-[var(--ed-border)] bg-[var(--ed-bg)] p-4">
                <div className="flex items-center gap-1.5 font-mono text-[11px] font-bold text-[var(--ed-text-muted)] uppercase">
                  <Briefcase className="h-3.5 w-3.5 text-[var(--ed-green)]" />
                  <span>Roles Offered ({activeVisit.year})</span>
                </div>
                <div className="mt-2 space-y-1 font-mono text-[13px] font-bold text-[var(--ed-text)]">
                  {activeVisit.roles.map((r) => (
                    <div key={r}>• {r}</div>
                  ))}
                </div>
              </div>

              <div className="rounded-[6px] border border-[var(--ed-green-border)] bg-[var(--ed-green-soft)] p-4">
                <div className="flex items-center gap-1.5 font-mono text-[11px] font-bold text-[var(--ed-green)] uppercase">
                  <IndianRupee className="h-3.5 w-3.5" />
                  <span>Package &amp; Stipend ({activeVisit.year})</span>
                </div>
                <div className="mt-2 font-mono text-[13px] font-bold text-[var(--ed-text)] tabular-nums">
                  {activeVisit.ctcBreakdown}
                </div>
                <div className="mt-1 font-mono text-[11.5px] text-[var(--ed-text-secondary)]">
                  Intern Stipend: {activeVisit.internStipend}
                </div>
              </div>

              <div className="rounded-[6px] border border-[var(--ed-border)] bg-[var(--ed-bg)] p-4">
                <div className="font-mono text-[11px] font-bold text-[var(--ed-text-muted)] uppercase">
                  Eligibility Cutoff
                </div>
                <div className="mt-1.5 font-mono text-[15px] font-bold text-[var(--ed-text)] tabular-nums">
                  {activeVisit.cgpaCutoff.toFixed(1)} CGPA Minimum
                </div>
              </div>

              <div className="rounded-[6px] border border-[var(--ed-border)] bg-[var(--ed-bg)] p-4">
                <div className="font-mono text-[11px] font-bold text-[var(--ed-text-muted)] uppercase">
                  Seniors Selected ({activeVisit.year})
                </div>
                <div className="mt-1.5 font-mono text-[15px] font-bold text-[var(--ed-text)] tabular-nums">
                  {activeVisit.hiredCount} Offers Extended
                </div>
              </div>
            </div>

            <div className="mt-6">
              <div className="flex items-center gap-2 font-mono text-[11.5px] font-bold text-[var(--ed-text-muted)] uppercase">
                <Layers className="h-4 w-4 text-[var(--ed-green)]" />
                <span>{activeVisit.year} Selection Rounds</span>
              </div>
              <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {activeVisit.rounds.map((r, i) => (
                  <div
                    key={r}
                    className="flex items-start gap-2.5 rounded-[6px] border border-[var(--ed-border)] bg-[var(--ed-bg)] p-3 text-[13px]"
                  >
                    <span className="font-mono text-[11px] font-bold text-[var(--ed-green)]">
                      0{i + 1}
                    </span>
                    <span className="text-[var(--ed-text)]">{r}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-7">
              <div className="flex items-center gap-2 font-mono text-[11.5px] font-bold text-[var(--ed-green)] uppercase">
                <CheckCircle2 className="h-4 w-4" />
                <span>Actual Questions Asked on Campus ({activeVisit.year})</span>
              </div>

              <div className="mt-3 space-y-3">
                {activeVisit.questions.map((qItem, idx) => (
                  <div
                    key={`${activeVisit.year}-${idx}`}
                    className="rounded-[6px] border border-[var(--ed-border)] bg-[var(--ed-bg)] p-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2 font-mono text-[11px]">
                        <span className="rounded bg-[var(--ed-green-soft)] px-2 py-0.5 font-bold text-[var(--ed-green)]">
                          {qItem.round}
                        </span>
                        <span className="text-[var(--ed-text-muted)]">
                          Topic: {qItem.topic}
                        </span>
                      </div>

                      {qItem.linkedProblemId && (
                        <button
                          type="button"
                          onClick={() => onOpenProblemInArena(qItem.linkedProblemId)}
                          className="inline-flex cursor-pointer items-center gap-1 rounded-[5px] bg-[var(--ed-green)] px-2.5 py-1 font-mono text-[11px] font-bold text-white hover:bg-[var(--ed-green-hover)]"
                        >
                          <Code2 className="h-3 w-3" />
                          <span>Solve in Arena</span>
                          <ArrowRight className="h-3 w-3" />
                        </button>
                      )}
                    </div>

                    <p className="mt-2.5 text-[14px] leading-relaxed text-[var(--ed-text)]">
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
