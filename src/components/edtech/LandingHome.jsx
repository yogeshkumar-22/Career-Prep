import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  GraduationCap,
  BookOpen,
  Code2,
  MessageSquareText,
  Briefcase,
  FileCheck2,
  Search,
  Eye,
  EyeOff,
  ChevronRight,
  CheckCircle2,
  Sparkles,
  Terminal,
} from 'lucide-react';
import { apiFetch } from '../../api/client';

const ROLE_TRACKS = [
  {
    id: 'sde',
    label: 'SDE / Backend',
    tagline: 'Product companies (Atlassian, Amazon, Microsoft, Razorpay)',
    steps: [
      { kind: 'Language', title: 'C++20 STL & Java Collections', target: { portal: 'docs', techSlug: 'lang-cpp' } },
      { kind: 'Core CS', title: 'OS Deadlock, Paging & Concurrency', target: { portal: 'interview', topic: 'OS' } },
      { kind: 'Database', title: 'SQL Window Functions & ACID Locks', target: { portal: 'docs', techSlug: 'lang-sql' } },
      { kind: 'Practice', title: 'Sliding Window, Trees & Rate Limiter', target: { portal: 'coding', problemSlug: 'two-sum-ledger' } },
    ],
  },
  {
    id: 'data',
    label: 'Data Analyst / DS',
    tagline: 'Analytics, BI & ML roles (137 DS Q&As + 100 SQL Q&As)',
    steps: [
      { kind: 'Language', title: 'Python 7-Section Tutorial (28 Ch)', target: { portal: 'docs', techSlug: 'lang-python' } },
      { kind: 'SQL', title: '100 SQL Queries, CTEs & Cohorts', target: { portal: 'interview', topic: 'SQL' } },
      { kind: 'DS & Stats', title: 'Selection Bias, ETL & Data Quality', target: { portal: 'interview', topic: 'Data Science' } },
      { kind: 'Practice', title: 'SQL Query Challenges in Arena', target: { portal: 'coding', problemSlug: 'sql-dept-highest-salary' } },
    ],
  },
  {
    id: 'fullstack',
    label: 'Full-Stack Web',
    tagline: 'Modern React, Node.js, TypeScript & API Engineering',
    steps: [
      { kind: 'Frontend', title: 'JavaScript Event Loop & Closures', target: { portal: 'docs', techSlug: 'lang-js' } },
      { kind: 'Types', title: 'TypeScript Generics & Utility Types', target: { portal: 'docs', techSlug: 'lang-ts' } },
      { kind: 'Backend', title: 'REST vs GraphQL, JWT & Pooling', target: { portal: 'interview', topic: 'Web Dev' } },
      { kind: 'Scale', title: 'Caching, CDN & Rate Limiting', target: { portal: 'interview', topic: 'System Design' } },
    ],
  },
  {
    id: 'campus',
    label: 'Campus Core (TCS / Infosys)',
    tagline: 'Service & Prime drives with strong CS & HR fundamentals',
    steps: [
      { kind: 'Foundations', title: 'C Pointers, Structs & Memory', target: { portal: 'docs', techSlug: 'lang-c' } },
      { kind: 'OOP & Java', title: '268 Core Java & OOPs Q&As', target: { portal: 'interview', topic: 'Java' } },
      { kind: 'DBMS', title: 'Normalization, Joins & Constraints', target: { portal: 'interview', topic: 'DBMS' } },
      { kind: 'HR Round', title: 'STAR Stories & Self-Intro Scripts', target: { portal: 'interview', topic: 'HR / Behavioral' } },
    ],
  },
];

const FLASHCARDS = [
  {
    tag: 'SQL #37 • AMAZON / MICROSOFT',
    q: 'What does `SELECT * FROM runners WHERE id NOT IN (SELECT winner_id FROM races)` return if `winner_id` contains a NULL?',
    a: 'Empty set (0 rows). SQL three-valued logic evaluates `id != NULL` as UNKNOWN. Fix with `WHERE winner_id IS NOT NULL` or `NOT EXISTS`.',
    topic: 'SQL',
  },
  {
    tag: 'OS #02 • MICROSOFT / NVIDIA',
    q: 'What are the 4 Coffman conditions required for a Deadlock to occur?',
    a: '1) Mutual Exclusion, 2) Hold and Wait, 3) No Preemption, and 4) Circular Wait. Breaking any one condition prevents deadlock.',
    topic: 'OS',
  },
  {
    tag: 'JAVA #03 • JP MORGAN / AMAZON',
    q: 'Which releases the monitor lock: `Thread.sleep()` or `Object.wait()`?',
    a: '`Object.wait()` releases the monitor lock inside a `synchronized` block until `notify()`/`notifyAll()`. `Thread.sleep()` pauses WITHOUT releasing any lock.',
    topic: 'Java',
  },
  {
    tag: 'SYSTEM DESIGN • ATLASSIAN',
    q: 'Why is Consistent Hashing preferred over `hash(key) % N` in distributed caches?',
    a: 'Modulo hashing remaps almost every key when server count N changes; Consistent Hashing maps nodes & keys on a ring so adding/removing a node moves only ~1/N keys.',
    topic: 'System Design',
  },
];

const LANGUAGE_TRACKS = [
  { id: 'lang-python', name: 'Python', chapters: '28 Chapters', tag: 'AI / DS / BACKEND', badge: 'Py' },
  { id: 'lang-sql', name: 'SQL', chapters: '6 Chapters', tag: 'QUERIES & INDEXES', badge: 'SQL' },
  { id: 'lang-java', name: 'Java', chapters: '6 Chapters', tag: 'OOP & CONCURRENCY', badge: 'Jv' },
  { id: 'lang-cpp', name: 'C++20', chapters: '6 Chapters', tag: 'STL & COMPETITIVE', badge: 'C++' },
  { id: 'lang-c', name: 'C', chapters: '9 Chapters', tag: 'POINTERS & SYSTEMS', badge: 'C' },
  { id: 'lang-js', name: 'JavaScript', chapters: '6 Chapters', tag: 'ASYNC & EVENT LOOP', badge: 'JS' },
  { id: 'lang-ts', name: 'TypeScript', chapters: '4 Chapters', tag: 'GENERICS & TYPES', badge: 'TS' },
  { id: 'lang-go', name: 'Go', chapters: '4 Chapters', tag: 'GOROUTINES & API', badge: 'Go' },
];

const QUICK_COMPANIES = [
  { id: 'atlassian', name: 'Atlassian', ctc: '₹82L' },
  { id: 'microsoft', name: 'Microsoft', ctc: '₹51L' },
  { id: 'amazon', name: 'Amazon', ctc: '₹46L' },
  { id: 'razorpay', name: 'Razorpay', ctc: '₹32L' },
  { id: 'jpmorgan', name: 'JP Morgan', ctc: '₹19.7L' },
  { id: 'tcs-prime', name: 'TCS Prime', ctc: '₹9L' },
];

const BRANCH_CHIPS = ['CSE', 'CSIT', 'CSE-DS', 'CSE-AI', 'CSE-CS', 'CSE-IOT', 'ECE', 'EEE', 'ME', 'CE', 'AE'];

export default function LandingHome({ user, onNavigate, onOpenSearch, onOpenAuth }) {
  const [readiness, setReadiness] = useState(null);
  const [snippetTab, setSnippetTab] = useState('sql');
  const [roleId, setRoleId] = useState('sde');
  const [cardIdx, setCardIdx] = useState(0);
  const [revealCard, setRevealCard] = useState(false);

  useEffect(() => {
    if (!user) { setReadiness(null); return; }
    apiFetch('/me/profile').then((d) => setReadiness(d)).catch(() => {});
  }, [user]);

  const activeRole = ROLE_TRACKS.find((r) => r.id === roleId) || ROLE_TRACKS[0];
  const activeFlashcard = FLASHCARDS[cardIdx];

  const cards = [
    { id: 'academic', title: 'Academic Materials', icon: GraduationCap, desc: 'Semester-wise subjects, syllabus hierarchy, notes, PDFs, viva & quizzes.' },
    { id: 'docs', title: 'Tech Docs (8 Languages)', icon: BookOpen, desc: 'Section-by-section tutorials for Python, C, C++, Java, JS, TS, SQL & Go.' },
    { id: 'coding', title: 'Coding Practice Arena', icon: Code2, desc: '20 DSA & SQL challenges with live Web Worker JS execution and SQL judging.' },
    { id: 'interview', title: 'Interview Preparation', icon: MessageSquareText, desc: '1,400+ Q&As across SQL, OS, DBMS, Java, Python, CN, DSA & HR mock drills.' },
    { id: 'placement', title: 'Placement Studio', icon: Briefcase, desc: 'Company directory, placement records, experiences, and prep checklists.' },
    { id: 'ats', title: 'ATS Checker & Enhancer', icon: FileCheck2, desc: 'PDF/DOCX upload, 10-dimension report, bullet enhancer & company match.' },
  ];

  const roadmapYears = [
    { yr: 'Year 1', sems: 'Sem 1–2', semNumber: 1, focus: 'C, Python & Math' },
    { yr: 'Year 2', sems: 'Sem 3–4', semNumber: 3, focus: 'DSA, OOP & OS' },
    { yr: 'Year 3', sems: 'Sem 5–6', semNumber: 5, focus: 'DBMS, SQL & CN' },
    { yr: 'Year 4', sems: 'Sem 7–8', semNumber: 7, focus: 'SysDesign & ML' },
  ];

  return (
    <div className="pb-14">
      {/* 1. SPLIT BENTO HERO + LIVE CODE SNIPPET */}
      <section className="border-b border-[var(--ed-border)] bg-[var(--ed-surface)]">
        <div className="mx-auto max-w-[1400px] px-4 py-10 sm:px-6 lg:py-14">
          <div className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-12">
            <div className="ed-card flex flex-col justify-between p-6 sm:p-8 lg:col-span-7">
              <div>
                <h1 className="text-3xl font-bold tracking-[-0.03em] text-[var(--ed-text)] sm:text-5xl">
                  Master engineering.{' '}
                  <span className="text-[var(--ed-green)]">Crack campus placements.</span>
                </h1>
                <p className="mt-4 max-w-[54ch] text-[15.5px] leading-relaxed text-[var(--ed-text-secondary)]">
                  Semesters 1–8 notes, 8-language section tutorials, 1,400+ interview Q&amp;As, live DSA &amp; SQL practice, and honest ATS resume feedback.
                </p>
              </div>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => onNavigate({ portal: 'interview' })}
                  className="inline-flex cursor-pointer items-center gap-2 rounded-[8px] bg-[var(--ed-green)] px-5 py-2.5 text-[14px] font-semibold text-white transition-colors duration-150 ease-out hover:bg-[var(--ed-green-hover)]"
                >
                  <span>Start Preparing</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate({ portal: 'docs' })}
                  className="inline-flex cursor-pointer items-center gap-2 rounded-[8px] border border-[var(--ed-border)] bg-[var(--ed-bg)] px-4 py-2.5 text-[14px] font-medium text-[var(--ed-text)] transition-colors duration-150 ease-out hover:border-[var(--ed-border-strong)] hover:bg-[var(--ed-hover)]"
                >
                  <BookOpen className="h-4 w-4 text-[var(--ed-text-muted)]" />
                  <span>Browse Tech Docs</span>
                </button>
                <button
                  type="button"
                  onClick={onOpenSearch}
                  aria-label="Open global search"
                  className="inline-flex cursor-pointer items-center gap-2 rounded-[8px] border border-[var(--ed-border)] bg-[var(--ed-surface)] px-3.5 py-2.5 font-mono text-[12px] text-[var(--ed-text-muted)] transition-colors duration-150 ease-out hover:border-[var(--ed-green)] hover:text-[var(--ed-text)]"
                >
                  <Search className="h-3.5 w-3.5" />
                  <span>Ctrl K</span>
                </button>
                {!user && (
                  <button
                    type="button"
                    onClick={onOpenAuth}
                    className="cursor-pointer font-mono text-[12px] font-semibold text-[var(--ed-green)] hover:underline"
                  >
                    Sign In →
                  </button>
                )}
              </div>
            </div>

            <div className="flex flex-col justify-between overflow-hidden rounded-[12px] border border-[var(--ed-border)] bg-[var(--ed-code-bg)] p-5 text-[var(--ed-code-text)] lg:col-span-5">
              <div>
                <div className="flex items-center justify-between gap-2 border-b border-white/10 pb-3">
                  <div className="flex items-center gap-1.5 font-mono text-[11px] font-semibold text-[#4ADE80]">
                    <span className="h-2 w-2 rounded-full bg-[#22C55E]" />
                    <span>LIVE SNIPPET</span>
                  </div>
                  <div className="flex gap-1 rounded-[6px] bg-white/5 p-0.5 font-mono text-[11px]">
                    <button
                      type="button"
                      onClick={() => setSnippetTab('sql')}
                      className={`cursor-pointer rounded-[5px] px-2.5 py-1 transition-colors ${
                        snippetTab === 'sql' ? 'bg-[var(--ed-green)] text-white font-semibold' : 'text-zinc-400 hover:text-white'
                      }`}
                    >
                      SQL
                    </button>
                    <button
                      type="button"
                      onClick={() => setSnippetTab('python')}
                      className={`cursor-pointer rounded-[5px] px-2.5 py-1 transition-colors ${
                        snippetTab === 'python' ? 'bg-[var(--ed-green)] text-white font-semibold' : 'text-zinc-400 hover:text-white'
                      }`}
                    >
                      Python
                    </button>
                  </div>
                </div>

                {snippetTab === 'sql' ? (
                  <pre className="mt-4 overflow-x-auto font-mono text-[12px] leading-relaxed text-zinc-200">
                    <code>{`WITH Ranked AS (\n  SELECT name, salary,\n         DENSE_RANK() OVER (\n           ORDER BY salary DESC\n         ) AS rnk\n  FROM employees\n)\nSELECT * FROM Ranked WHERE rnk = 2;`}</code>
                  </pre>
                ) : (
                  <pre className="mt-4 overflow-x-auto font-mono text-[12px] leading-relaxed text-zinc-200">
                    <code>{`def fib_gen(limit):\n    a, b = 0, 1\n    for _ in range(limit):\n        yield a\n        a, b = b, a + b\n\nprint(list(fib_gen(6)))\n# [0, 1, 1, 2, 3, 5]`}</code>
                  </pre>
                )}
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-3 font-mono text-[11.5px]">
                <span className="text-zinc-400">
                  {snippetTab === 'sql' ? '✓ 2nd Highest Salary (CTE)' : '✓ O(1) Memory Generator'}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    onNavigate(
                      snippetTab === 'sql'
                        ? { portal: 'coding', problemSlug: 'sql-second-max-salary' }
                        : { portal: 'docs', techSlug: 'lang-python' }
                    )
                  }
                  className="cursor-pointer font-semibold text-[#4ADE80] hover:underline"
                >
                  {snippetTab === 'sql' ? 'Solve in Arena →' : 'Open Python Docs →'}
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-[1400px] px-4 pt-8 sm:px-6 space-y-10">
        {/* 2. TELEMETRY KPI STRIP */}
        <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {[
            { val: '1,400+', lbl: 'Interview Q&As', target: { portal: 'interview' } },
            { val: '8 Langs', lbl: 'Section-by-Section Docs', target: { portal: 'docs' } },
            { val: '20 OAs', lbl: 'DSA & SQL Challenges', target: { portal: 'coding' } },
            { val: '11 Branches', lbl: 'Semesters 1–8 Subjects', target: { portal: 'academic' } },
          ].map((kpi) => (
            <button
              key={kpi.lbl}
              type="button"
              onClick={() => onNavigate(kpi.target)}
              className="ed-card-hover cursor-pointer p-4 text-left"
            >
              <div className="ed-stat text-2xl text-[var(--ed-green)]">{kpi.val}</div>
              <div className="mt-0.5 text-[12.5px] font-medium text-[var(--ed-text-secondary)]">{kpi.lbl}</div>
            </button>
          ))}
        </section>

        {readiness && (
          <section className="ed-card p-5 sm:p-6">
            <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
              <div>
                <div className="ed-eyebrow text-[var(--ed-green)]">RESUME WHERE YOU LEFT OFF • {user.fullName.toUpperCase()}</div>
                <div className="mt-1 text-sm text-[var(--ed-text-secondary)]">
                  {readiness.academicProfile
                    ? `${readiness.academicProfile.programName} • Semester ${readiness.academicProfile.semesterNumber}`
                    : 'Complete your academic profile to auto-load your semester subjects.'}
                </div>
              </div>
              <div className="grid flex-1 grid-cols-2 gap-3 sm:grid-cols-4 lg:max-w-2xl">
                <div className="rounded-[8px] border border-[var(--ed-border)] bg-[var(--ed-bg)] p-3">
                  <div className="flex items-center justify-between font-mono text-[10.5px] text-[var(--ed-text-muted)]"><span>ACADEMIC</span><span className="font-bold text-[var(--ed-text)]">{readiness.readiness.academic.pct}%</span></div>
                  <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-[var(--ed-border)]"><div className="h-full rounded-full bg-[var(--ed-green)]" style={{ width: `${readiness.readiness.academic.pct}%` }} /></div>
                </div>
                <div className="rounded-[8px] border border-[var(--ed-border)] bg-[var(--ed-bg)] p-3">
                  <div className="flex items-center justify-between font-mono text-[10.5px] text-[var(--ed-text-muted)]"><span>DSA</span><span className="font-bold text-[var(--ed-text)]">{readiness.readiness.dsa.solved}/{readiness.readiness.dsa.total}</span></div>
                  <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-[var(--ed-border)]"><div className="h-full rounded-full bg-[var(--ed-green)]" style={{ width: `${readiness.readiness.dsa.total ? Math.round((readiness.readiness.dsa.solved / readiness.readiness.dsa.total) * 100) : 0}%` }} /></div>
                </div>
                <div className="rounded-[8px] border border-[var(--ed-border)] bg-[var(--ed-bg)] p-3">
                  <div className="flex items-center justify-between font-mono text-[10.5px] text-[var(--ed-text-muted)]"><span>DOCS</span><span className="font-bold text-[var(--ed-text)]">{readiness.readiness.techDocs.completed}/{readiness.readiness.techDocs.total}</span></div>
                  <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-[var(--ed-border)]"><div className="h-full rounded-full bg-[var(--ed-green)]" style={{ width: `${readiness.readiness.techDocs.total ? Math.round((readiness.readiness.techDocs.completed / readiness.readiness.techDocs.total) * 100) : 0}%` }} /></div>
                </div>
                <div className="rounded-[8px] border border-[var(--ed-border)] bg-[var(--ed-bg)] p-3">
                  <div className="flex items-center justify-between font-mono text-[10.5px] text-[var(--ed-text-muted)]"><span>RESUME</span><span className="font-bold text-[var(--ed-text)]">{readiness.readiness.resume.latestScore ?? '—'}</span></div>
                  <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-[var(--ed-border)]"><div className="h-full rounded-full bg-[var(--ed-green)]" style={{ width: `${readiness.readiness.resume.latestScore || 0}%` }} /></div>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* 3. INTERACTIVE ROLE-BASED CAREER TRACKS */}
        <section className="ed-card p-6">
          <div className="flex flex-col justify-between gap-4 border-b border-[var(--ed-border)] pb-4 lg:flex-row lg:items-center">
            <div>
              <div className="ed-eyebrow text-[var(--ed-green)]">GUIDED CAREER TRACKS</div>
              <h2 className="mt-1 text-xl font-bold text-[var(--ed-text)]">
                Pick your target role to launch a curated 4-step prep path
              </h2>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {ROLE_TRACKS.map((r) => (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => setRoleId(r.id)}
                  className={`cursor-pointer rounded-full px-3.5 py-1.5 font-mono text-[11.5px] font-semibold transition-colors duration-150 ease-out ${
                    roleId === r.id
                      ? 'bg-[var(--ed-green)] text-white'
                      : 'border border-[var(--ed-border)] bg-[var(--ed-bg)] text-[var(--ed-text-secondary)] hover:border-[var(--ed-border-strong)]'
                  }`}
                >
                  {r.label}
                </button>
              ))}
            </div>
          </div>

          <p className="mt-3 text-[13px] text-[var(--ed-text-secondary)]">{activeRole.tagline}</p>
          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {activeRole.steps.map((st, idx) => (
              <button
                key={st.title}
                type="button"
                onClick={() => onNavigate(st.target)}
                className="group flex cursor-pointer flex-col justify-between rounded-[10px] border border-[var(--ed-border)] bg-[var(--ed-bg)] p-4 text-left transition-colors duration-150 ease-out hover:border-[var(--ed-green)]"
              >
                <div>
                  <div className="flex items-center justify-between font-mono text-[10.5px] font-semibold text-[var(--ed-green)]">
                    <span>STEP 0{idx + 1} • {st.kind.toUpperCase()}</span>
                    <ChevronRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                  </div>
                  <div className="mt-2 text-[14px] font-bold text-[var(--ed-text)]">{st.title}</div>
                </div>
              </button>
            ))}
          </div>
        </section>

        {/* 4. DAILY CHALLENGE + INTERACTIVE INTERVIEW FLASHCARD */}
        <section className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <div className="ed-card flex flex-col justify-between p-6 lg:col-span-5">
            <div>
              <div className="flex items-center justify-between">
                <span className="ed-eyebrow text-[var(--ed-green)]">DAILY ARENA CHALLENGE</span>
                <span className="rounded-[6px] border border-[var(--ed-green-border)] bg-[var(--ed-green-soft)] px-2 py-0.5 font-mono text-[10px] font-semibold text-[var(--ed-green)]">
                  SQL • EASY
                </span>
              </div>
              <h3 className="mt-3 text-[18px] font-bold text-[var(--ed-text)]">
                #13. Second Highest Employee Salary
              </h3>
              <p className="mt-1.5 text-[13.5px] leading-relaxed text-[var(--ed-text-secondary)]">
                Asked by Amazon, TCS Prime, and JP Morgan. Write a SQL query (or JS function) handling duplicate max salaries and single-row edge cases.
              </p>
              <div className="mt-4 rounded-[8px] border border-[var(--ed-border)] bg-[var(--ed-bg)] p-3 font-mono text-[11.5px] text-[var(--ed-text-secondary)]">
                SELECT MAX(salary) FROM Employees WHERE salary NOT IN (...)
              </div>
            </div>
            <div className="mt-5 flex items-center justify-between">
              <span className="font-mono text-[11px] text-[var(--ed-text-muted)]">3 test cases • Instant verify</span>
              <button
                type="button"
                onClick={() => onNavigate({ portal: 'coding', problemSlug: 'sql-second-max-salary' })}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-[8px] bg-[var(--ed-green)] px-4 py-2 font-mono text-[12px] font-semibold text-white hover:bg-[var(--ed-green-hover)]"
              >
                <Terminal className="h-3.5 w-3.5" />
                <span>Solve Challenge</span>
              </button>
            </div>
          </div>

          <div className="ed-card flex flex-col justify-between p-6 lg:col-span-7">
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="ed-eyebrow text-[var(--ed-text-muted)]">INTERACTIVE FLASHCARD DRILL</span>
                <span className="rounded-[6px] border border-[var(--ed-border)] bg-[var(--ed-bg)] px-2 py-0.5 font-mono text-[10.5px] font-semibold text-[var(--ed-green)]">
                  {activeFlashcard.tag}
                </span>
              </div>
              <h3 className="mt-3 text-[17.5px] font-bold leading-snug text-[var(--ed-text)]">
                {activeFlashcard.q}
              </h3>

              {revealCard ? (
                <div className="mt-4 rounded-[8px] border border-[var(--ed-green-border)] bg-[var(--ed-green-soft)] p-4 text-[13.5px] leading-relaxed text-[var(--ed-text)]">
                  {activeFlashcard.a}
                </div>
              ) : (
                <div className="mt-4 rounded-[8px] border border-dashed border-[var(--ed-border)] bg-[var(--ed-bg)] p-4 font-mono text-[12px] text-[var(--ed-text-muted)]">
                  Think through your spoken interview answer first, then click Reveal Answer.
                </div>
              )}
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setRevealCard((p) => !p)}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-[8px] border border-[var(--ed-border)] bg-[var(--ed-bg)] px-3.5 py-2 font-mono text-[12px] font-semibold text-[var(--ed-text)] hover:border-[var(--ed-green)]"
                >
                  {revealCard ? <><EyeOff className="h-3.5 w-3.5" /><span>Hide</span></> : <><Eye className="h-3.5 w-3.5 text-[var(--ed-green)]" /><span>Reveal Answer</span></>}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setCardIdx((i) => (i + 1) % FLASHCARDS.length);
                    setRevealCard(false);
                  }}
                  className="cursor-pointer rounded-[8px] border border-[var(--ed-border)] bg-[var(--ed-surface)] px-3.5 py-2 font-mono text-[12px] font-semibold text-[var(--ed-text-secondary)] hover:text-[var(--ed-text)]"
                >
                  Next Card ({cardIdx + 1}/{FLASHCARDS.length}) →
                </button>
              </div>
              <button
                type="button"
                onClick={() => onNavigate({ portal: 'interview', topic: activeFlashcard.topic })}
                className="cursor-pointer font-mono text-[12px] font-semibold text-[var(--ed-green)] hover:underline"
              >
                Explore all {activeFlashcard.topic} Q&amp;As →
              </button>
            </div>
          </div>
        </section>

        {/* 5. 8-LANGUAGE SECTION-BY-SECTION TUTORIAL MATRIX */}
        <section>
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <div className="ed-eyebrow text-[var(--ed-green)]">SECTION-BY-SECTION TUTORIALS</div>
              <h2 className="mt-1 text-2xl font-bold text-[var(--ed-text)]">
                Master 8 Core Languages from Scratch
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate({ portal: 'docs' })}
              className="cursor-pointer font-mono text-[12px] font-semibold text-[var(--ed-green)] hover:underline"
            >
              Open Full Docs Library →
            </button>
          </div>
          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-8">
            {LANGUAGE_TRACKS.map((lang) => (
              <button
                key={lang.id}
                type="button"
                onClick={() => onNavigate({ portal: 'docs', techSlug: lang.id })}
                className="ed-card-hover flex cursor-pointer flex-col justify-between p-4 text-left"
              >
                <div>
                  <span className="inline-flex h-7 w-9 items-center justify-center rounded-[6px] bg-[var(--ed-green-soft)] font-mono text-[11px] font-bold text-[var(--ed-green)]">
                    {lang.badge}
                  </span>
                  <div className="mt-2.5 text-[15px] font-bold text-[var(--ed-text)]">{lang.name}</div>
                  <div className="mt-0.5 font-mono text-[10px] text-[var(--ed-text-muted)]">{lang.tag}</div>
                </div>
                <div className="mt-3 font-mono text-[11px] font-semibold text-[var(--ed-green)]">
                  {lang.chapters} →
                </div>
              </button>
            ))}
          </div>
        </section>

        {/* 6. 4-YEAR ACADEMIC ROADMAP + BRANCHES + ATS BEFORE/AFTER + COMPANY VAULT */}
        <section className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <div className="ed-card p-6 lg:col-span-7 space-y-5">
            <div className="flex items-center justify-between">
              <div>
                <div className="ed-eyebrow text-[var(--ed-text-muted)]">4-YEAR ACADEMIC ROADMAP</div>
                <h3 className="mt-1 text-lg font-bold text-[var(--ed-text)]">Semesters 1–8 Across 11 B.Tech Branches</h3>
              </div>
              <button
                type="button"
                onClick={() => onNavigate({ portal: 'academic' })}
                className="cursor-pointer font-mono text-[11.5px] font-semibold text-[var(--ed-green)] hover:underline"
              >
                All 8 Semesters →
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              {roadmapYears.map((y) => (
                <button
                  key={y.yr}
                  type="button"
                  onClick={() => onNavigate({ portal: 'academic', semNumber: y.semNumber })}
                  className="cursor-pointer rounded-[8px] border border-[var(--ed-border)] bg-[var(--ed-bg)] p-3 text-left transition-colors duration-150 ease-out hover:border-[var(--ed-green)]"
                >
                  <div className="font-mono text-[10.5px] font-semibold text-[var(--ed-green)]">{y.sems}</div>
                  <div className="mt-1 text-[14px] font-bold text-[var(--ed-text)]">{y.yr}</div>
                  <div className="mt-0.5 text-[12px] text-[var(--ed-text-secondary)]">{y.focus}</div>
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-1.5 border-t border-[var(--ed-border)] pt-4">
              <span className="mr-1 font-mono text-[10.5px] font-semibold text-[var(--ed-text-muted)]">BRANCHES:</span>
              {BRANCH_CHIPS.map((b) => (
                <button
                  key={b}
                  type="button"
                  onClick={() => onNavigate({ portal: 'academic' })}
                  className="cursor-pointer rounded-[6px] border border-[var(--ed-border)] bg-[var(--ed-bg)] px-2 py-0.5 font-mono text-[11px] font-medium text-[var(--ed-text-secondary)] hover:border-[var(--ed-green)] hover:text-[var(--ed-green)]"
                >
                  {b}
                </button>
              ))}
            </div>
          </div>

          <div className="ed-card flex flex-col justify-between p-6 lg:col-span-5">
            <div>
              <div className="flex items-center justify-between">
                <span className="ed-eyebrow text-[var(--ed-green)]">ATS BULLET ENHANCER PREVIEW</span>
                <span className="rounded-[6px] bg-[var(--ed-green-soft)] px-2 py-0.5 font-mono text-[10px] font-semibold text-[var(--ed-green)]">
                  +24 PTS BOOST
                </span>
              </div>
              <div className="mt-3 space-y-2.5 text-[12.5px]">
                <div className="rounded-[8px] border border-rose-500/25 bg-rose-500/5 p-3 text-[var(--ed-text-secondary)]">
                  <span className="font-mono text-[10px] font-bold text-rose-500">BEFORE (WEAK): </span>
                  Worked on building a web app using PostgreSQL for student registrations.
                </div>
                <div className="rounded-[8px] border border-[var(--ed-green-border)] bg-[var(--ed-green-soft)] p-3 text-[var(--ed-text)]">
                  <span className="font-mono text-[10px] font-bold text-[var(--ed-green)]">AFTER (QUANTIFIED): </span>
                  Engineered a React &amp; PostgreSQL registration portal serving 800+ students with indexed queries (&lt;45ms p95).
                </div>
              </div>
            </div>

            <div className="mt-4 flex items-center justify-between border-t border-[var(--ed-border)] pt-4">
              <div className="flex flex-wrap gap-1.5">
                {QUICK_COMPANIES.slice(0, 4).map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => onNavigate({ portal: 'placement', placementTab: 'company', companySlug: c.id })}
                    className="cursor-pointer rounded-full border border-[var(--ed-border)] bg-[var(--ed-bg)] px-2.5 py-0.5 font-mono text-[10.5px] font-medium text-[var(--ed-text)] hover:border-[var(--ed-green)]"
                  >
                    {c.name}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => onNavigate({ portal: 'placement', placementTab: 'ats' })}
                className="shrink-0 cursor-pointer font-mono text-[11.5px] font-semibold text-[var(--ed-green)] hover:underline"
              >
                Scan Resume →
              </button>
            </div>
          </div>
        </section>

        {/* Core Platform Modules */}
        <section className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {cards.map((c) => {
            const Icon = c.icon;
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => onNavigate(c.id === 'ats' ? { portal: 'placement', placementTab: 'ats' } : { portal: c.id })}
                className="ed-card-hover group flex cursor-pointer flex-col justify-between p-6 text-left"
              >
                <div>
                  <div className="flex h-9 w-9 items-center justify-center rounded-[8px] border border-[var(--ed-green-border)] bg-[var(--ed-green-soft)] text-[var(--ed-green)]">
                    <Icon className="h-4.5 w-4.5" />
                  </div>
                  <h2 className="mt-4 text-[16.5px] font-bold text-[var(--ed-text)]">{c.title}</h2>
                  <p className="mt-1.5 text-[13.5px] leading-relaxed text-[var(--ed-text-secondary)]">{c.desc}</p>
                </div>
                <div className="mt-4 inline-flex items-center gap-1 font-mono text-[12px] font-semibold text-[var(--ed-green)]">
                  <span>Open Module</span>
                  <ArrowRight className="h-3.5 w-3.5 transition-transform duration-150 ease-out group-hover:translate-x-0.5" />
                </div>
              </button>
            );
          })}
        </section>
      </div>
    </div>
  );
}
