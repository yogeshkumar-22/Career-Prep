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
    <section className="border-b border-[var(--border-subtle)] bg-[var(--bg-primary)]">
      <div className="mx-auto max-w-7xl border-x border-[var(--border-subtle)]">
        {/* Section Header */}
        <div className="border-b border-[var(--border-subtle)] px-4 py-8 sm:px-8 lg:px-10">
          <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
            <div>
              <div className="oc-eyebrow text-[var(--accent)]">
                // MODULE 03 • &quot;INTERVIEW TOMORROW&quot; CAMPUS ARCHIVE
              </div>
              <h1 className="oc-h2 mt-3 text-[var(--text-primary)]">
                Multi-Year University Placement Record Vault.
              </h1>
              <p className="mt-2 max-w-2xl font-sans text-[14.5px] text-[var(--text-secondary)]">
                Inspect every hiring year from last season back to the very first drive a
                recruiter conducted on campus—exact roles, CTC &amp; base pay, CGPA
                cutoffs, round structures, and real past questions.
              </p>
            </div>

            {/* Search Filter */}
            <div className="relative w-full lg:w-72">
              <Search className="pointer-events-none absolute top-2.5 left-3 h-4 w-4 text-[var(--text-muted)]" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search company or tier..."
                className="h-9 w-full rounded-[4px] border border-[var(--border-strong)] bg-[var(--bg-secondary)] pr-3 pl-9 font-mono text-[12.5px] text-[var(--text-primary)] outline-none focus:border-[#10B981]"
              />
            </div>
          </div>
        </div>

        {/* Main Split Directory + Historical Ledger */}
        <div className="grid grid-cols-1 lg:grid-cols-12">
          {/* Left Sidebar: Campus Recruiters List */}
          <aside className="border-b border-[var(--border-subtle)] lg:col-span-4 lg:border-r lg:border-b-0">
            <div className="border-b border-[var(--border-subtle)] bg-[var(--bg-secondary)]/50 px-5 py-2.5 font-mono text-[11px] tracking-[0.08em] text-[var(--text-muted)]">
              VISITING RECRUITERS ({filteredCompanies.length})
            </div>

            <div className="divide-y divide-[var(--border-subtle)]">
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
                    className={`relative flex w-full cursor-pointer flex-col items-start p-4 px-5 text-left transition-colors ${
                      isSelected
                        ? 'bg-[var(--bg-secondary)]'
                        : 'bg-[var(--bg-primary)] hover:bg-[var(--bg-secondary)]/45'
                    }`}
                  >
                    {isSelected && (
                      <span className="absolute inset-y-0 left-0 w-[3px] bg-[#10B981]" />
                    )}
                    <div className="flex w-full items-center justify-between gap-2">
                      <span className="font-mono text-[15px] text-[var(--text-primary)]">
                        {comp.name}
                      </span>
                      <span className="font-mono text-[12.5px] text-[var(--accent)] tabular-nums">
                        ₹{comp.latestCtcLpa} LPA
                      </span>
                    </div>

                    <div className="mt-1.5 flex w-full flex-wrap items-center justify-between gap-2 font-mono text-[11px] text-[var(--text-muted)]">
                      <span>
                        Since {comp.firstVisitedYear} • {comp.totalAlumniHired} hired
                      </span>
                      {fit && (
                        <span
                          className={`rounded-[3px] px-1.5 py-0.5 text-[10px] tabular-nums ${
                            fit.fitScore >= 78
                              ? 'bg-[#10B981]/15 text-[#10B981]'
                              : 'bg-[var(--bg-elevated)] text-[var(--text-secondary)]'
                          }`}
                        >
                          {fit.fitScore}% Your Fit
                        </span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </aside>

          {/* Right Panel: Selected Company Multi-Year Historical Ledger */}
          <div className="p-6 sm:p-8 lg:col-span-8">
            {/* Company Top Summary Header */}
            <div className="flex flex-col justify-between gap-4 border-b border-[var(--border-subtle)] pb-6 sm:flex-row sm:items-start">
              <div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="rounded-[3px] border border-[var(--border-strong)] bg-[var(--bg-secondary)] px-2 py-0.5 font-mono text-[11px] text-[var(--accent)]">
                    {activeCompany.shortCode}
                  </span>
                  <h2 className="oc-h2 text-[var(--text-primary)]">
                    {activeCompany.name}
                  </h2>
                  <span className="rounded-[3px] border border-[var(--border-subtle)] bg-[var(--bg-secondary)] px-2 py-0.5 font-mono text-[11px] text-[var(--text-secondary)]">
                    {activeCompany.tier}
                  </span>
                </div>

                <p className="mt-2.5 max-w-2xl font-sans text-[14px] leading-relaxed text-[var(--text-secondary)]">
                  {activeCompany.idealProfile}
                </p>

                <div className="mt-3 flex flex-wrap items-center gap-4 font-mono text-[11.5px] text-[var(--text-muted)] tabular-nums">
                  <span className="flex items-center gap-1.5">
                    <Calendar className="h-3.5 w-3.5 text-[var(--accent)]" />
                    First Campus Drive: {activeCompany.firstVisitedYear}
                  </span>
                  <span className="flex items-center gap-1.5">
                    <Users className="h-3.5 w-3.5 text-[var(--accent)]" />
                    Total Seniors Hired: {activeCompany.totalAlumniHired}
                  </span>
                  <span className="flex items-center gap-1.5">
                    <GraduationCap className="h-3.5 w-3.5 text-[var(--accent)]" />
                    Allowed: {activeCompany.allowedBranches.join(', ')}
                  </span>
                </div>
              </div>

              <div className="flex shrink-0 flex-col items-start gap-2 sm:items-end">
                {matchInfo && (
                  <div className="rounded-[4px] border border-[var(--border-strong)] bg-[var(--bg-secondary)] px-3 py-1.5 text-right font-mono">
                    <div className="text-[10px] text-[var(--text-muted)]">
                      YOUR RESUME FIT
                    </div>
                    <div className="text-[18px] text-[#10B981] tabular-nums">
                      {matchInfo.fitScore}% Match
                    </div>
                  </div>
                )}
                <button
                  type="button"
                  onClick={() => onPracticeCompanyInArena(activeCompany.id)}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-[4px] bg-[var(--btn-primary-bg)] px-3 py-1.5 font-mono text-[11.5px] text-[var(--btn-primary-fg)] hover:bg-[var(--btn-primary-hover)]"
                >
                  <Code2 className="h-3.5 w-3.5" />
                  <span>Solve {activeCompany.name} Coding OAs</span>
                </button>
              </div>
            </div>

            {/* Interactive Year-by-Year Timeline Switcher (Last Year -> First Year on Campus) */}
            <div className="mt-6">
              <div className="oc-eyebrow text-[var(--text-muted)]">
                SELECT CAMPUS HIRING YEAR ({activeCompany.firstVisitedYear} -&gt; 2025):
              </div>

              <div
                role="tablist"
                aria-label="Campus Visit Years"
                className="mt-3 flex flex-wrap gap-2"
              >
                {activeCompany.visitHistory.map((v, idx) => {
                  const active = v.year === activeVisit.year;
                  const isFirst = v.year === activeCompany.firstVisitedYear;
                  return (
                    <button
                      key={v.year}
                      role="tab"
                      aria-selected={active}
                      type="button"
                      onClick={() => setSelectedYear(v.year)}
                      className={`cursor-pointer rounded-[4px] border px-3.5 py-2 font-mono text-[12.5px] tabular-nums transition-all ${
                        active
                          ? 'border-[#10B981] bg-[#10B981]/15 text-[var(--text-primary)]'
                          : 'border-[var(--border-strong)] bg-[var(--bg-secondary)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                      }`}
                    >
                      <span>{v.year}</span>
                      {idx === 0 && (
                        <span className="ml-1.5 text-[10px] text-[#10B981]">
                          LATEST
                        </span>
                      )}
                      {isFirst && idx !== 0 && (
                        <span className="ml-1.5 text-[10px] text-[var(--text-muted)]">
                          1ST VISIT
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Selected Year Detailed Specs Grid: Roles, Package, Cutoff, Hired */}
            <div className="mt-6 grid grid-cols-1 gap-px overflow-hidden rounded-[5px] border border-[var(--border-subtle)] bg-[var(--border-subtle)] sm:grid-cols-2">
              <div className="bg-[var(--bg-elevated)] p-4">
                <div className="flex items-center gap-1.5 font-mono text-[10.5px] tracking-[0.08em] text-[var(--text-muted)] uppercase">
                  <Briefcase className="h-3.5 w-3.5 text-[var(--accent)]" />
                  <span>ROLES OFFERED IN {activeVisit.year}</span>
                </div>
                <div className="mt-2 space-y-1">
                  {activeVisit.roles.map((role) => (
                    <div
                      key={role}
                      className="font-mono text-[13.5px] text-[var(--text-primary)]"
                    >
                      • {role}
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-[var(--bg-elevated)] p-4">
                <div className="flex items-center gap-1.5 font-mono text-[10.5px] tracking-[0.08em] text-[var(--text-muted)] uppercase">
                  <IndianRupee className="h-3.5 w-3.5 text-[var(--accent)]" />
                  <span>PACKAGE / CTC &amp; STIPEND ({activeVisit.year})</span>
                </div>
                <div className="mt-2 font-mono text-[13px] leading-snug text-[#10B981] tabular-nums">
                  {activeVisit.ctcBreakdown}
                </div>
                <div className="mt-1 font-mono text-[11.5px] text-[var(--text-secondary)] tabular-nums">
                  Intern Stipend: {activeVisit.internStipend}
                </div>
              </div>

              <div className="bg-[var(--bg-elevated)] p-4">
                <div className="font-mono text-[10.5px] tracking-[0.08em] text-[var(--text-muted)] uppercase">
                  ELIGIBILITY CUTOFF
                </div>
                <div className="mt-1.5 font-mono text-[15px] text-[var(--text-primary)] tabular-nums">
                  {activeVisit.cgpaCutoff.toFixed(1)} CGPA Minimum
                </div>
                <div className="mt-0.5 font-mono text-[11px] text-[var(--text-secondary)]">
                  Zero active backlogs at time of drive
                </div>
              </div>

              <div className="bg-[var(--bg-elevated)] p-4">
                <div className="font-mono text-[10.5px] tracking-[0.08em] text-[var(--text-muted)] uppercase">
                  SENIORS SELECTED ({activeVisit.year} BATCH)
                </div>
                <div className="mt-1.5 font-mono text-[15px] text-[var(--text-primary)] tabular-nums">
                  {activeVisit.hiredCount} Students Offered
                </div>
                <div className="mt-0.5 font-mono text-[11px] text-[var(--text-secondary)]">
                  Verified university placement cell record
                </div>
              </div>
            </div>

            {/* Round-by-Round Selection Pipeline */}
            <div className="mt-7">
              <div className="flex items-center gap-2 font-mono text-[11.5px] tracking-[0.08em] text-[var(--text-muted)] uppercase">
                <Layers className="h-3.5 w-3.5 text-[var(--accent)]" />
                <span>{activeVisit.year} SELECTION ROUNDS</span>
              </div>
              <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                {activeVisit.rounds.map((r, i) => (
                  <div
                    key={r}
                    className="flex items-start gap-2.5 rounded-[4px] border border-[var(--border-subtle)] bg-[var(--bg-secondary)]/45 p-3 font-sans text-[13px] text-[var(--text-primary)]"
                  >
                    <span className="mt-0.5 font-mono text-[11px] text-[#10B981] tabular-nums">
                      0{i + 1}
                    </span>
                    <span>{r}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Exact Questions Asked in That Year */}
            <div className="mt-7">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 font-mono text-[11.5px] tracking-[0.08em] text-[var(--accent)] uppercase">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  <span>
                    ACTUAL QUESTIONS ASKED ON CAMPUS ({activeVisit.year})
                  </span>
                </div>
                <span className="font-mono text-[11px] text-[var(--text-muted)]">
                  Reported by selected seniors
                </span>
              </div>

              <div className="mt-3 space-y-3">
                {activeVisit.questions.map((qItem, idx) => (
                  <div
                    key={`${activeVisit.year}-${idx}`}
                    className="rounded-[5px] border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2 font-mono text-[11px]">
                        <span className="rounded-[3px] border border-[var(--border-strong)] bg-[var(--bg-secondary)] px-2 py-0.5 text-[var(--accent)]">
                          {qItem.round}
                        </span>
                        <span className="text-[var(--text-muted)]">
                          Topic: {qItem.topic}
                        </span>
                      </div>

                      {qItem.linkedProblemId && (
                        <button
                          type="button"
                          onClick={() => onOpenProblemInArena(qItem.linkedProblemId)}
                          className="inline-flex cursor-pointer items-center gap-1.5 rounded-[4px] border border-[#10B981]/50 bg-[#10B981]/10 px-2.5 py-1 font-mono text-[11px] text-[#10B981] transition-colors hover:bg-[#10B981] hover:font-bold hover:text-[#0A0A0A]"
                        >
                          <Code2 className="h-3 w-3" />
                          <span>Solve in Coding Arena</span>
                          <ArrowRight className="h-3 w-3" />
                        </button>
                      )}
                    </div>

                    <p className="mt-2.5 font-sans text-[14px] leading-relaxed text-[var(--text-primary)]">
                      &ldquo;{qItem.q}&rdquo;
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
