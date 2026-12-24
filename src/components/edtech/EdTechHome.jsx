import React from 'react';
import {
  ArrowRight,
  GraduationCap,
  BookOpen,
  Code2,
  FileCheck2,
  Building2,
  Search,
  CheckCircle2,
  Sparkles,
  Flame,
} from 'lucide-react';
import { SEMESTERS_DATA } from '../../data/curriculumData';
import { TECH_DOCS_DATA } from '../../data/docsAndInterviewData';
import { CAMPUS_COMPANIES } from '../../data/placementData';

export default function EdTechHome({
  onSelectPortal,
  onOpenSemester,
  onOpenDoc,
  onOpenCompanyInVault,
  onOpenSearch,
  completedChapterIds,
  solvedProblemIds,
  xpPoints,
  streakDays,
}) {
  const totalChapters = SEMESTERS_DATA.reduce(
    (sum, sem) =>
      sum + sem.subjects.reduce((s2, sub) => s2 + sub.chapters.length, 0),
    0
  );

  return (
    <div className="pb-12">
      {/* GeeksforGeeks-Style Clean Search-First Academic & Placement Hero */}
      <section className="border-b border-[var(--ed-border)] bg-[var(--ed-surface)]">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:py-16">
          <div className="mx-auto max-w-3xl text-center">
            <div className="inline-flex items-center gap-2 rounded-full border border-[var(--ed-green-border)] bg-[var(--ed-green-soft)] px-3.5 py-1 font-mono text-[11.5px] font-bold text-[var(--ed-green)]">
              <Sparkles className="h-3.5 w-3.5" />
              <span>100% OPEN ACCESS • 1ST YEAR TO FINAL YEAR</span>
            </div>

            <h1 className="mt-5 text-3xl font-bold tracking-tight text-[var(--ed-text)] sm:text-5xl">
              Learn Every Semester. Master Every Language.{' '}
              <span className="text-[var(--ed-green)]">Crack Campus Placements.</span>
            </h1>

            <p className="mt-4 text-[15.5px] leading-relaxed text-[var(--ed-text-secondary)] sm:text-[17px]">
              One unified college engineering portal with Semesters 1–8 chapter notes &amp;
              quizzes, Beginner-to-Expert programming docs, company-wise coding practice,
              ATS resume correction, and multi-year campus hiring records.
            </p>

            {/* Interactive Global Search Bar */}
            <div className="mx-auto mt-7 max-w-xl">
              <button
                type="button"
                onClick={onOpenSearch}
                className="flex w-full cursor-pointer items-center justify-between rounded-[8px] border border-[var(--ed-border-strong)] bg-[var(--ed-bg)] px-4 py-3 text-left text-[14px] text-[var(--ed-text-muted)] shadow-xs transition-colors hover:border-[var(--ed-green)]"
              >
                <span className="flex items-center gap-2.5">
                  <Search className="h-4 w-4 text-[var(--ed-green)]" />
                  <span>Search OS, DBMS, C++, Python, Atlassian, or ATS...</span>
                </span>
                <span className="rounded bg-[var(--ed-green)] px-2.5 py-1 font-mono text-[11px] font-bold text-white">
                  Ctrl K
                </span>
              </button>
            </div>

            {/* Quick Topic Pills */}
            <div className="mt-4 flex flex-wrap justify-center gap-2 font-mono text-[11.5px]">
              {[
                { label: 'Sem 1: C Pointers', action: () => onOpenSemester('sem-1') },
                { label: 'Sem 3: DSA & OOP', action: () => onOpenSemester('sem-3') },
                { label: 'Sem 5: DBMS & SQL', action: () => onOpenSemester('sem-5') },
                { label: 'Python Docs', action: () => onOpenDoc('lang-python') },
                { label: 'System Design', action: () => onOpenDoc('tech-sysdesign') },
              ].map((pill) => (
                <button
                  key={pill.label}
                  type="button"
                  onClick={pill.action}
                  className="cursor-pointer rounded-full border border-[var(--ed-border)] bg-[var(--ed-bg)] px-3 py-1 text-[var(--ed-text-secondary)] transition-colors hover:border-[var(--ed-green)] hover:text-[var(--ed-green)]"
                >
                  {pill.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 pt-8 sm:px-6 space-y-10">
        {/* Student Progress & Engagement Banner */}
        <section className="ed-card flex flex-wrap items-center justify-between gap-4 p-5">
          <div className="flex flex-wrap items-center gap-6">
            <div>
              <div className="ed-eyebrow text-[var(--ed-text-muted)]">YOUR PROGRESS</div>
              <div className="mt-1 flex items-center gap-2 font-mono text-[20px] font-bold text-[var(--ed-text)] tabular-nums">
                <Flame className="h-5 w-5 text-amber-500" />
                <span>{streakDays} Day Streak</span>
                <span className="text-[var(--ed-border-strong)]">•</span>
                <span className="text-[var(--ed-green)]">{xpPoints} XP</span>
              </div>
            </div>

            <div className="h-9 w-px bg-[var(--ed-border)] hidden sm:block" />

            <div className="flex gap-6 font-mono text-[12.5px] tabular-nums">
              <div>
                <div className="text-[var(--ed-text-muted)]">CHAPTERS READ</div>
                <div className="font-bold text-[var(--ed-text)]">
                  {completedChapterIds.length} / {totalChapters}
                </div>
              </div>
              <div>
                <div className="text-[var(--ed-text-muted)]">ARENA SOLVED</div>
                <div className="font-bold text-[var(--ed-text)]">
                  {solvedProblemIds.length} / 12 OAs
                </div>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onSelectPortal('semesters')}
            className="inline-flex cursor-pointer items-center gap-2 rounded-[6px] bg-[var(--ed-green)] px-4 py-2 text-[13px] font-semibold text-white transition-colors hover:bg-[var(--ed-green-hover)]"
          >
            <span>Continue Learning</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </section>

        {/* YEAR 1 TO YEAR 4 OPEN-ACCESS CURRICULUM GRID */}
        <section>
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <div className="ed-eyebrow text-[var(--ed-green)]">
                // ALL-YEAR ENGINEERING CURRICULUM (SEMESTERS 1–8)
              </div>
              <h2 className="mt-1.5 text-2xl font-bold text-[var(--ed-text)]">
                Browse by Academic Year &amp; Semester
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onSelectPortal('semesters')}
              className="inline-flex cursor-pointer items-center gap-1 font-mono text-[12.5px] font-bold text-[var(--ed-green)] hover:underline"
            >
              <span>Open All 8 Semesters</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                yr: '1st Year',
                sems: 'Sem 1 & Sem 2',
                semId: 'sem-1',
                focus: 'C Programming, Math I & II, Digital Logic, Python Basics',
                tag: 'FOUNDATIONS',
              },
              {
                yr: '2nd Year',
                sems: 'Sem 3 & Sem 4',
                semId: 'sem-3',
                focus: 'DSA, OOP (C++/Java), Operating Systems, Computer Arch',
                tag: 'CODING CORE',
              },
              {
                yr: '3rd Year',
                sems: 'Sem 5 & Sem 6',
                semId: 'sem-5',
                focus: 'DBMS & SQL, Computer Networks, DAA (DP/Greedy), Web APIs',
                tag: 'INTERVIEW CORE',
              },
              {
                yr: '4th Year',
                sems: 'Sem 7 & Sem 8',
                semId: 'sem-7',
                focus: 'System Design, Machine Learning, Cloud & Docker DevOps',
                tag: 'PRODUCTION READY',
              },
            ].map((card) => (
              <button
                key={card.yr}
                type="button"
                onClick={() => onOpenSemester(card.semId)}
                className="ed-card-hover flex cursor-pointer flex-col justify-between p-5 text-left"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="rounded bg-[var(--ed-green-soft)] px-2 py-0.5 font-mono text-[10.5px] font-bold text-[var(--ed-green)]">
                      {card.tag}
                    </span>
                    <span className="font-mono text-[11px] text-[var(--ed-text-muted)]">
                      {card.sems}
                    </span>
                  </div>
                  <h3 className="mt-3 text-[18px] font-bold text-[var(--ed-text)]">
                    {card.yr}
                  </h3>
                  <p className="mt-1.5 text-[13px] leading-relaxed text-[var(--ed-text-secondary)]">
                    {card.focus}
                  </p>
                </div>
                <div className="mt-4 inline-flex items-center gap-1 font-mono text-[12px] font-bold text-[var(--ed-green)]">
                  <span>Explore Subjects</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </div>
              </button>
            ))}
          </div>
        </section>

        {/* PROGRAMMING LANGUAGES & TECH DOCS (BEGINNER -> EXPERT) */}
        <section>
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <div className="ed-eyebrow text-[var(--ed-green)]">
                // GENERAL DOCS HUB (BEGINNER → INTERMEDIATE → EXPERT)
              </div>
              <h2 className="mt-1.5 text-2xl font-bold text-[var(--ed-text)]">
                Programming Languages &amp; Engineering Technologies
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onSelectPortal('docs')}
              className="inline-flex cursor-pointer items-center gap-1 font-mono text-[12.5px] font-bold text-[var(--ed-green)] hover:underline"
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
                  <span className="font-mono text-[10px] font-bold text-[var(--ed-green)]">
                    {doc.badge}
                  </span>
                  <div className="mt-1.5 text-[14.5px] font-bold text-[var(--ed-text)]">
                    {doc.name}
                  </div>
                </div>
                <div className="mt-3 font-mono text-[11px] text-[var(--ed-text-muted)]">
                  3 Levels • Examples →
                </div>
              </button>
            ))}
          </div>
        </section>

        {/* INTERVIEW & PLACEMENT POWER TOOLS */}
        <section className="grid grid-cols-1 gap-5 md:grid-cols-3">
          <button
            type="button"
            onClick={() => onSelectPortal('interview')}
            className="ed-card-hover flex cursor-pointer flex-col justify-between p-6 text-left"
          >
            <div>
              <div className="flex h-10 w-10 items-center justify-center rounded-[8px] bg-[var(--ed-green-soft)] text-[var(--ed-green)]">
                <Code2 className="h-5 w-5" />
              </div>
              <h3 className="mt-4 text-[17px] font-bold text-[var(--ed-text)]">
                Interview Q&amp;A + Coding Arena
              </h3>
              <p className="mt-1.5 text-[13.5px] text-[var(--ed-text-secondary)]">
                Core CS &amp; HR interview questions alongside a LeetCode-style company-wise coding editor (`Easy → Medium → Hard`).
              </p>
            </div>
            <div className="mt-4 inline-flex items-center gap-1 font-mono text-[12px] font-bold text-[var(--ed-green)]">
              <span>Start Practicing</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </div>
          </button>

          <button
            type="button"
            onClick={() => onSelectPortal('placement')}
            className="ed-card-hover flex cursor-pointer flex-col justify-between p-6 text-left"
          >
            <div>
              <div className="flex h-10 w-10 items-center justify-center rounded-[8px] bg-[var(--ed-green-soft)] text-[var(--ed-green)]">
                <FileCheck2 className="h-5 w-5" />
              </div>
              <h3 className="mt-4 text-[17px] font-bold text-[var(--ed-text)]">
                ATS Resume Fixer &amp; Company Fit
              </h3>
              <p className="mt-1.5 text-[13.5px] text-[var(--ed-text-secondary)]">
                Upload your resume for side-by-side bullet auto-correction, SWOT strengths/gaps, and ranked recruiter fit matching.
              </p>
            </div>
            <div className="mt-4 inline-flex items-center gap-1 font-mono text-[12px] font-bold text-[var(--ed-green)]">
              <span>Scan My Resume</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </div>
          </button>

          <div className="ed-card flex flex-col justify-between p-6">
            <div>
              <div className="flex items-center justify-between">
                <div className="flex h-10 w-10 items-center justify-center rounded-[8px] bg-[var(--ed-green-soft)] text-[var(--ed-green)]">
                  <Building2 className="h-5 w-5" />
                </div>
                <span className="rounded bg-[var(--ed-green-soft)] px-2 py-0.5 font-mono text-[10px] font-bold text-[var(--ed-green)]">
                  2012–2025 VAULT
                </span>
              </div>
              <h3 className="mt-4 text-[17px] font-bold text-[var(--ed-text)]">
                Interview Tomorrow?
              </h3>
              <p className="mt-1.5 text-[13.5px] text-[var(--ed-text-secondary)]">
                Jump straight to multi-year campus packages, cutoffs, and real questions:
              </p>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {CAMPUS_COMPANIES.slice(0, 6).map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => onOpenCompanyInVault(c.id)}
                    className="cursor-pointer rounded border border-[var(--ed-border)] bg-[var(--ed-bg)] px-2 py-1 font-mono text-[11px] font-medium text-[var(--ed-text)] hover:border-[var(--ed-green)] hover:text-[var(--ed-green)]"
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
