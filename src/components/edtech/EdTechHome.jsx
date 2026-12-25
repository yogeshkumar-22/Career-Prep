import React, { useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Code2,
  FileCheck2,
  Building2,
  Search,
  CheckCircle2,
  Eye,
  EyeOff,
} from 'lucide-react';
import { SEMESTERS_DATA } from '../../data/curriculumData';
import { TECH_DOCS_DATA, INTERVIEW_QUESTIONS_BANK } from '../../data/docsAndInterviewData';
import { CAMPUS_COMPANIES, CODING_PROBLEMS } from '../../data/placementData';

export default function EdTechHome({
  onSelectPortal,
  onOpenSemester,
  onOpenDoc,
  onOpenCompanyInVault,
  onOpenSearch,
  completedChapterIds,
  solvedProblemIds,
}) {
  const [revealPreviewAnswer, setRevealPreviewAnswer] = useState(false);

  const totalChapters = SEMESTERS_DATA.reduce(
    (sum, sem) =>
      sum + sem.subjects.reduce((s2, sub) => s2 + sub.chapters.length, 0),
    0
  );

  const chapterPct =
    totalChapters > 0
      ? Math.min(100, Math.round((completedChapterIds.length / totalChapters) * 100))
      : 0;
  const arenaPct =
    CODING_PROBLEMS.length > 0
      ? Math.min(100, Math.round((solvedProblemIds.length / CODING_PROBLEMS.length) * 100))
      : 0;

  return (
    <div className="pb-16">
      {/* Minimalist Developer-First Split Hero with Interactive Preview */}
      <section className="border-b border-[var(--ed-border)] bg-[var(--ed-surface)]">
        <div className="mx-auto max-w-[1400px] px-4 py-12 sm:px-6 lg:py-16">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
            {/* Left: Value Proposition & Primary/Secondary CTAs */}
            <div className="lg:col-span-7">
              <div className="inline-flex items-center gap-2 rounded-full border border-[var(--ed-border)] bg-[var(--ed-bg)] px-3 py-1 font-mono text-[11px] font-semibold text-[var(--ed-text-secondary)]">
                <span className="h-1.5 w-1.5 rounded-full bg-[var(--ed-green)]" />
                <span>OPEN ACCESS • SEMESTERS 1–8 TO PLACEMENTS</span>
              </div>

              <h1 className="mt-5 text-3xl font-bold tracking-[-0.03em] text-[var(--ed-text)] sm:text-5xl">
                Master engineering.{' '}
                <span className="text-[var(--ed-green)]">Crack campus placements.</span>
              </h1>

              <p className="mt-4 max-w-[54ch] text-[15.5px] leading-relaxed text-[var(--ed-text-secondary)] sm:text-[16.5px]">
                Structured Semesters 1–8 notes, Beginner-to-Expert docs, {INTERVIEW_QUESTIONS_BANK.length} interview Q&amp;As, live SQL &amp; DSA coding arena, and ATS resume verification.
              </p>

              {/* Primary & Secondary CTAs */}
              <div className="mt-7 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => onSelectPortal('interview')}
                  className="inline-flex cursor-pointer items-center gap-2 rounded-[8px] bg-[var(--ed-green)] px-5 py-2.5 text-[14px] font-semibold text-white transition-colors duration-150 ease-out hover:bg-[var(--ed-green-hover)]"
                >
                  <span>Start Preparing</span>
                  <ArrowRight className="h-4 w-4" />
                </button>

                <button
                  type="button"
                  onClick={() => onSelectPortal('docs')}
                  className="inline-flex cursor-pointer items-center gap-2 rounded-[8px] border border-[var(--ed-border)] bg-[var(--ed-bg)] px-4 py-2.5 text-[14px] font-medium text-[var(--ed-text)] transition-colors duration-150 ease-out hover:border-[var(--ed-border-strong)] hover:bg-[var(--ed-hover)]"
                >
                  <BookOpen className="h-4 w-4 text-[var(--ed-text-muted)]" />
                  <span>Browse Tech Docs</span>
                </button>

                <button
                  type="button"
                  onClick={onOpenSearch}
                  aria-label="Quick search"
                  className="inline-flex cursor-pointer items-center gap-2 rounded-[8px] border border-[var(--ed-border)] bg-[var(--ed-surface)] px-3.5 py-2.5 font-mono text-[12px] text-[var(--ed-text-muted)] transition-colors duration-150 ease-out hover:border-[var(--ed-green)] hover:text-[var(--ed-text)]"
                >
                  <Search className="h-3.5 w-3.5" />
                  <span>Ctrl K</span>
                </button>
              </div>
            </div>

            {/* Right: Live Interactive Snippet Preview (No generic illustrations) */}
            <div className="lg:col-span-5">
              <div className="ed-card overflow-hidden">
                <div className="flex items-center justify-between border-b border-[var(--ed-border)] bg-[var(--ed-bg)] px-4 py-2.5">
                  <div className="flex items-center gap-2 font-mono text-[11px] font-semibold text-[var(--ed-text-muted)]">
                    <span className="h-2 w-2 rounded-full bg-[var(--ed-green)]" />
                    <span>LIVE INTERVIEW SNIPPET • SQL #37</span>
                  </div>
                  <span className="rounded-[6px] border border-[var(--ed-green-border)] bg-[var(--ed-green-soft)] px-2 py-0.5 font-mono text-[10px] font-semibold text-[var(--ed-green)]">
                    AMAZON • MICROSOFT
                  </span>
                </div>

                <div className="p-5 space-y-4">
                  <div className="text-[14.5px] font-semibold leading-snug text-[var(--ed-text)]">
                    What does <code className="rounded bg-[var(--ed-subtle)] px-1.5 py-0.5 text-[12.5px]">NOT IN (SELECT winner_id FROM races)</code> return if <code className="rounded bg-[var(--ed-subtle)] px-1.5 py-0.5 text-[12.5px]">winner_id</code> contains a NULL?
                  </div>

                  {revealPreviewAnswer ? (
                    <div className="rounded-[8px] border border-[var(--ed-green-border)] bg-[var(--ed-green-soft)] p-3.5 text-[13px] leading-relaxed text-[var(--ed-text)]">
                      <strong>Empty set (0 rows).</strong> Three-valued SQL logic evaluates <code className="font-mono text-[12px]">id != NULL</code> as <code className="font-mono text-[12px]">UNKNOWN</code>. Fix with <code className="font-mono text-[12px]">WHERE winner_id IS NOT NULL</code> or <code className="font-mono text-[12px]">NOT EXISTS</code>.
                    </div>
                  ) : (
                    <div className="rounded-[8px] border border-dashed border-[var(--ed-border)] bg-[var(--ed-bg)] p-3.5 font-mono text-[12px] text-[var(--ed-text-muted)]">
                      Click reveal to test your intuition before checking the model answer.
                    </div>
                  )}

                  <div className="flex items-center justify-between pt-1">
                    <button
                      type="button"
                      onClick={() => setRevealPreviewAnswer((p) => !p)}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-[8px] border border-[var(--ed-border)] bg-[var(--ed-bg)] px-3 py-1.5 font-mono text-[11.5px] font-semibold text-[var(--ed-text)] transition-colors duration-150 ease-out hover:border-[var(--ed-green)]"
                    >
                      {revealPreviewAnswer ? (
                        <>
                          <EyeOff className="h-3.5 w-3.5" />
                          <span>Hide Answer</span>
                        </>
                      ) : (
                        <>
                          <Eye className="h-3.5 w-3.5 text-[var(--ed-green)]" />
                          <span>Reveal Answer</span>
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => onSelectPortal('interview')}
                      className="inline-flex cursor-pointer items-center gap-1 font-mono text-[11.5px] font-semibold text-[var(--ed-green)] hover:underline"
                    >
                      <span>Explore all {INTERVIEW_QUESTIONS_BANK.length} Q&amp;As</span>
                      <ArrowRight className="h-3 w-3" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-[1400px] px-4 pt-8 sm:px-6 space-y-12">
        {/* Resume Where You Left Off + Minimalist Progress Bars */}
        <section className="ed-card p-5 sm:p-6">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
            <div className="space-y-1">
              <div className="ed-eyebrow text-[var(--ed-green)]">RESUME WHERE YOU LEFT OFF</div>
              <h2 className="text-[18px] font-bold text-[var(--ed-text)]">
                Track your semester &amp; placement readiness
              </h2>
            </div>

            <div className="grid flex-1 grid-cols-1 gap-4 sm:grid-cols-2 lg:max-w-xl">
              <div className="rounded-[8px] border border-[var(--ed-border)] bg-[var(--ed-bg)] p-3.5">
                <div className="flex items-center justify-between font-mono text-[11px]">
                  <span className="text-[var(--ed-text-muted)]">CHAPTERS COMPLETED</span>
                  <span className="font-bold tabular-nums text-[var(--ed-text)]">
                    {completedChapterIds.length}/{totalChapters} ({chapterPct}%)
                  </span>
                </div>
                <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[var(--ed-border)]">
                  <div
                    className="h-full rounded-full bg-[var(--ed-green)] transition-all duration-200 ease-out"
                    style={{ width: `${chapterPct}%` }}
                  />
                </div>
              </div>

              <div className="rounded-[8px] border border-[var(--ed-border)] bg-[var(--ed-bg)] p-3.5">
                <div className="flex items-center justify-between font-mono text-[11px]">
                  <span className="text-[var(--ed-text-muted)]">ARENA PROBLEMS SOLVED</span>
                  <span className="font-bold tabular-nums text-[var(--ed-text)]">
                    {solvedProblemIds.length}/{CODING_PROBLEMS.length} ({arenaPct}%)
                  </span>
                </div>
                <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[var(--ed-border)]">
                  <div
                    className="h-full rounded-full bg-[var(--ed-green)] transition-all duration-200 ease-out"
                    style={{ width: `${arenaPct}%` }}
                  />
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => onSelectPortal('semesters')}
              className="inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-[8px] bg-[var(--ed-green)] px-4 py-2.5 text-[13px] font-semibold text-white transition-colors duration-150 ease-out hover:bg-[var(--ed-green-hover)]"
            >
              <span>Continue Learning</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </section>

        {/* YEAR 1 TO YEAR 4 OPEN-ACCESS CURRICULUM GRID */}
        <section>
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <div className="ed-eyebrow text-[var(--ed-text-muted)]">
                CURRICULUM TRACKS (SEMESTERS 1–8)
              </div>
              <h2 className="mt-1 text-2xl font-bold text-[var(--ed-text)]">
                Browse by Academic Year
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onSelectPortal('semesters')}
              className="inline-flex cursor-pointer items-center gap-1 font-mono text-[12px] font-semibold text-[var(--ed-green)] hover:underline"
            >
              <span>Open All 8 Semesters</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                yr: '1st Year',
                sems: 'Sem 1 & 2',
                semId: 'sem-1',
                focus: 'C Programming, Engineering Math, Digital Logic, Python Basics',
                tag: 'FOUNDATIONS',
              },
              {
                yr: '2nd Year',
                sems: 'Sem 3 & 4',
                semId: 'sem-3',
                focus: 'Data Structures, OOP (C++/Java), Operating Systems, Architecture',
                tag: 'CODING CORE',
              },
              {
                yr: '3rd Year',
                sems: 'Sem 5 & 6',
                semId: 'sem-5',
                focus: 'DBMS & SQL, Computer Networks, Algorithms, Web APIs',
                tag: 'INTERVIEW CORE',
              },
              {
                yr: '4th Year',
                sems: 'Sem 7 & 8',
                semId: 'sem-7',
                focus: 'System Design, Machine Learning, Cloud & Docker DevOps',
                tag: 'PRODUCTION',
              },
            ].map((card) => (
              <button
                key={card.yr}
                type="button"
                onClick={() => onOpenSemester(card.semId)}
                className="ed-card-hover group flex cursor-pointer flex-col justify-between p-5 text-left"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="rounded-[6px] bg-[var(--ed-green-soft)] px-2 py-0.5 font-mono text-[10.5px] font-semibold text-[var(--ed-green)]">
                      {card.tag}
                    </span>
                    <span className="font-mono text-[11px] text-[var(--ed-text-muted)]">
                      {card.sems}
                    </span>
                  </div>
                  <h3 className="mt-3 text-[17px] font-bold text-[var(--ed-text)]">
                    {card.yr}
                  </h3>
                  <p className="mt-1.5 text-[13px] leading-relaxed text-[var(--ed-text-secondary)]">
                    {card.focus}
                  </p>
                </div>
                <div className="mt-4 inline-flex items-center gap-1 font-mono text-[12px] font-semibold text-[var(--ed-green)]">
                  <span>Explore Subjects</span>
                  <ArrowRight className="h-3.5 w-3.5 transition-transform duration-150 ease-out group-hover:translate-x-0.5" />
                </div>
              </button>
            ))}
          </div>
        </section>

        {/* PROGRAMMING LANGUAGES & TECH DOCS */}
        <section>
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <div className="ed-eyebrow text-[var(--ed-text-muted)]">
                DOCUMENTATION HUB (BEGINNER → EXPERT)
              </div>
              <h2 className="mt-1 text-2xl font-bold text-[var(--ed-text)]">
                Languages &amp; Engineering Stacks
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onSelectPortal('docs')}
              className="inline-flex cursor-pointer items-center gap-1 font-mono text-[12px] font-semibold text-[var(--ed-green)] hover:underline"
            >
              <span>View All {TECH_DOCS_DATA.length} Docs</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
            {TECH_DOCS_DATA.map((doc) => (
              <button
                key={doc.id}
                type="button"
                onClick={() => onOpenDoc(doc.id)}
                className="ed-card-hover flex cursor-pointer flex-col justify-between p-4 text-left"
              >
                <div>
                  <span className="font-mono text-[10px] font-semibold text-[var(--ed-green)]">
                    {doc.badge}
                  </span>
                  <div className="mt-1.5 text-[14px] font-bold text-[var(--ed-text)]">
                    {doc.name}
                  </div>
                </div>
                <div className="mt-3 font-mono text-[11px] text-[var(--ed-text-muted)]">
                  3 Levels →
                </div>
              </button>
            ))}
          </div>
        </section>

        {/* INTERVIEW & PLACEMENT POWER TOOLS */}
        <section className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <button
            type="button"
            onClick={() => onSelectPortal('interview')}
            className="ed-card-hover group flex cursor-pointer flex-col justify-between p-6 text-left"
          >
            <div>
              <div className="flex h-9 w-9 items-center justify-center rounded-[8px] border border-[var(--ed-green-border)] bg-[var(--ed-green-soft)] text-[var(--ed-green)]">
                <Code2 className="h-4.5 w-4.5" />
              </div>
              <h3 className="mt-4 text-[16.5px] font-bold text-[var(--ed-text)]">
                Interview Q&amp;A + Coding Arena
              </h3>
              <p className="mt-1.5 text-[13.5px] leading-relaxed text-[var(--ed-text-secondary)]">
                {INTERVIEW_QUESTIONS_BANK.length} curated Q&amp;As, 14 Drive PDFs, and {CODING_PROBLEMS.length} DSA &amp; SQL coding challenges.
              </p>
            </div>
            <div className="mt-4 inline-flex items-center gap-1 font-mono text-[12px] font-semibold text-[var(--ed-green)]">
              <span>Start Practicing</span>
              <ArrowRight className="h-3.5 w-3.5 transition-transform duration-150 ease-out group-hover:translate-x-0.5" />
            </div>
          </button>

          <button
            type="button"
            onClick={() => onSelectPortal('placement')}
            className="ed-card-hover group flex cursor-pointer flex-col justify-between p-6 text-left"
          >
            <div>
              <div className="flex h-9 w-9 items-center justify-center rounded-[8px] border border-[var(--ed-green-border)] bg-[var(--ed-green-soft)] text-[var(--ed-green)]">
                <FileCheck2 className="h-4.5 w-4.5" />
              </div>
              <h3 className="mt-4 text-[16.5px] font-bold text-[var(--ed-text)]">
                ATS Resume Fixer &amp; Company Fit
              </h3>
              <p className="mt-1.5 text-[13.5px] leading-relaxed text-[var(--ed-text-secondary)]">
                Upload your resume for side-by-side bullet auto-correction, SWOT analysis, and ranked recruiter fit matching.
              </p>
            </div>
            <div className="mt-4 inline-flex items-center gap-1 font-mono text-[12px] font-semibold text-[var(--ed-green)]">
              <span>Scan My Resume</span>
              <ArrowRight className="h-3.5 w-3.5 transition-transform duration-150 ease-out group-hover:translate-x-0.5" />
            </div>
          </button>

          <div className="ed-card flex flex-col justify-between p-6">
            <div>
              <div className="flex items-center justify-between">
                <div className="flex h-9 w-9 items-center justify-center rounded-[8px] border border-[var(--ed-green-border)] bg-[var(--ed-green-soft)] text-[var(--ed-green)]">
                  <Building2 className="h-4.5 w-4.5" />
                </div>
                <span className="rounded-[6px] bg-[var(--ed-green-soft)] px-2 py-0.5 font-mono text-[10px] font-semibold text-[var(--ed-green)]">
                  2012–2025 VAULT
                </span>
              </div>
              <h3 className="mt-4 text-[16.5px] font-bold text-[var(--ed-text)]">
                Interview Tomorrow?
              </h3>
              <p className="mt-1.5 text-[13.5px] leading-relaxed text-[var(--ed-text-secondary)]">
                Jump straight to multi-year campus packages, cutoffs, and past questions:
              </p>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {CAMPUS_COMPANIES.slice(0, 6).map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => onOpenCompanyInVault(c.id)}
                    className="cursor-pointer rounded-[6px] border border-[var(--ed-border)] bg-[var(--ed-bg)] px-2.5 py-1 font-mono text-[11px] font-medium text-[var(--ed-text)] transition-colors duration-150 ease-out hover:border-[var(--ed-green)] hover:text-[var(--ed-green)]"
                  >
                    {c.name}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
