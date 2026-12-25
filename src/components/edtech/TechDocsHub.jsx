import React, { useState, useEffect } from 'react';
import {
  Copy,
  Check,
  Bookmark,
  AlertTriangle,
  Code2,
  BookOpen,
  Menu,
  X,
  FileText,
  ExternalLink,
  ChevronRight,
} from 'lucide-react';
import { TECH_DOCS_DATA } from '../../data/docsAndInterviewData';
import { PLACEMENT_DRIVE_RESOURCES } from '../../data/driveResourcesData';

const LEVELS = ['Beginner', 'Intermediate', 'Expert'];

export default function TechDocsHub({
  initialDocId,
  bookmarkedIds,
  onToggleBookmark,
  onGoToArena,
  onToast,
}) {
  const [selectedDocId, setSelectedDocId] = useState(
    initialDocId || TECH_DOCS_DATA[0].id
  );
  const [activeLevel, setActiveLevel] = useState('Beginner');
  const [copied, setCopied] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    if (initialDocId) setSelectedDocId(initialDocId);
  }, [initialDocId]);

  const activeDoc =
    TECH_DOCS_DATA.find((d) => d.id === selectedDocId) || TECH_DOCS_DATA[0];
  const levelContent = activeDoc.levels[activeLevel] || activeDoc.levels.Beginner;

  const categories = [...new Set(TECH_DOCS_DATA.map((d) => d.category))];

  const bookmarkKey = `doc:${activeDoc.id}:${activeLevel}`;
  const isBookmarked = bookmarkedIds.includes(bookmarkKey);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(levelContent.code);
    } catch {
      // ignore
    }
    setCopied(true);
    onToast(`Copied ${activeDoc.name} (${activeLevel}) example`);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="mx-auto max-w-[1440px]">
      {/* Mobile Sidebar Trigger */}
      <div className="flex items-center justify-between border-b border-[var(--ed-border)] bg-[var(--ed-surface)] px-4 py-2.5 lg:hidden">
        <span className="font-mono text-[12.5px] font-bold text-[var(--ed-text)]">
          Docs: {activeDoc.name}
        </span>
        <button
          type="button"
          onClick={() => setMobileMenuOpen((p) => !p)}
          className="inline-flex items-center gap-1.5 rounded border border-[var(--ed-border)] px-2.5 py-1 font-mono text-[11.5px] font-bold"
        >
          {mobileMenuOpen ? <X className="h-3.5 w-3.5" /> : <Menu className="h-3.5 w-3.5" />}
          <span>All Languages &amp; Tech</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12">
        {/* LEFT COLUMN: Categorized Languages & Tech Stack */}
        <aside
          className={`${
            mobileMenuOpen ? 'block' : 'hidden'
          } border-b border-[var(--ed-border)] bg-[var(--ed-surface)] p-5 lg:col-span-3 lg:block lg:border-r lg:border-b-0`}
        >
          <div className="ed-eyebrow text-[var(--ed-green)]">GENERAL DOCS LIBRARY</div>
          <p className="mt-1 text-[12.5px] text-[var(--ed-text-muted)]">
            Every language &amp; stack from Beginner to Expert.
          </p>

          <div className="mt-5 space-y-6">
            {categories.map((cat) => (
              <div key={cat}>
                <div className="font-mono text-[11px] font-bold uppercase tracking-wider text-[var(--ed-text-muted)]">
                  {cat}
                </div>
                <ul className="mt-2 space-y-1">
                  {TECH_DOCS_DATA.filter((d) => d.category === cat).map((doc) => {
                    const active = doc.id === activeDoc.id;
                    return (
                      <li key={doc.id}>
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedDocId(doc.id);
                            setMobileMenuOpen(false);
                          }}
                          className={`flex w-full cursor-pointer items-center justify-between rounded-[6px] px-3 py-2 text-left text-[13.5px] transition-colors ${
                            active
                              ? 'bg-[var(--ed-green-soft)] font-semibold text-[var(--ed-green)]'
                              : 'text-[var(--ed-text-secondary)] hover:bg-[var(--ed-hover)]'
                          }`}
                        >
                          <span>{doc.name}</span>
                          <span className="font-mono text-[10px] opacity-75">3 LVLS</span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </div>
        </aside>

        {/* CENTER COLUMN: Beginner -> Intermediate -> Expert Tutorial & Code */}
        <article className="bg-[var(--ed-surface)] p-6 sm:p-8 lg:col-span-6 lg:border-r lg:border-[var(--ed-border)]">
          <div className="mb-3 flex flex-wrap items-center gap-1.5 font-mono text-[11.5px] text-[var(--ed-text-muted)]">
            <span>Tech Docs</span>
            <ChevronRight className="h-3.5 w-3.5" />
            <span>{activeDoc.category}</span>
            <ChevronRight className="h-3.5 w-3.5" />
            <span className="text-[var(--ed-green)]">{activeDoc.name}</span>
          </div>
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <span className="rounded bg-[var(--ed-green-soft)] px-2 py-0.5 font-mono text-[10.5px] font-bold text-[var(--ed-green)]">
                {activeDoc.badge}
              </span>
              <h1 className="mt-2.5 text-2xl font-bold text-[var(--ed-text)] sm:text-3xl">
                {activeDoc.name}
              </h1>
              <p className="mt-1.5 text-[14.5px] text-[var(--ed-text-secondary)]">
                {activeDoc.summary}
              </p>
            </div>

            <button
              type="button"
              onClick={() =>
                onToggleBookmark({
                  id: bookmarkKey,
                  title: `${activeDoc.name} (${activeLevel})`,
                  meta: levelContent.title,
                  portal: 'docs',
                  docId: activeDoc.id,
                })
              }
              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-[6px] border px-2.5 py-1 font-mono text-[11.5px] font-bold ${
                isBookmarked
                  ? 'border-[var(--ed-green)] bg-[var(--ed-green-soft)] text-[var(--ed-green)]'
                  : 'border-[var(--ed-border)] text-[var(--ed-text-secondary)] hover:border-[var(--ed-green)]'
              }`}
            >
              <Bookmark className="h-3.5 w-3.5" />
              <span>{isBookmarked ? 'Saved' : 'Bookmark'}</span>
            </button>
          </div>

          {/* Beginner -> Intermediate -> Expert Level Switcher */}
          <div
            role="tablist"
            aria-label="Mastery Level"
            className="mt-6 grid grid-cols-3 gap-2 rounded-[8px] border border-[var(--ed-border)] bg-[var(--ed-bg)] p-1.5"
          >
            {LEVELS.map((lvl, idx) => {
              const active = activeLevel === lvl;
              return (
                <button
                  key={lvl}
                  role="tab"
                  aria-selected={active}
                  type="button"
                  onClick={() => setActiveLevel(lvl)}
                  className={`cursor-pointer rounded-[6px] py-2 font-mono text-[12px] font-bold transition-colors ${
                    active
                      ? 'bg-[var(--ed-green)] text-white shadow-xs'
                      : 'text-[var(--ed-text-secondary)] hover:text-[var(--ed-text)]'
                  }`}
                >
                  0{idx + 1}. {lvl}
                </button>
              );
            })}
          </div>

          {/* Selected Level Content */}
          <div className="mt-7">
            <h2 className="text-xl font-bold text-[var(--ed-text)]">
              {levelContent.title}
            </h2>
            <p className="ed-prose mt-2.5 text-[15px] text-[var(--ed-text-secondary)]">
              {levelContent.overview}
            </p>

            {/* Key Engineering Points */}
            <div className="mt-5 rounded-[8px] border border-[var(--ed-border)] bg-[var(--ed-bg)] p-4">
              <div className="ed-eyebrow text-[var(--ed-green)]">CORE CONCEPTS</div>
              <ul className="mt-2.5 space-y-2 text-[14px] text-[var(--ed-text)]">
                {levelContent.points.map((pt) => (
                  <li key={pt} className="flex items-start gap-2">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--ed-green)]" />
                    <span>{pt}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Code Example Block */}
            <div className="mt-6 overflow-hidden rounded-[8px] border border-[var(--ed-border)] bg-[var(--ed-code-bg)] text-[var(--ed-code-text)]">
              <div className="flex items-center justify-between border-b border-white/10 bg-[var(--ed-code-header)] px-4 py-2.5 font-mono text-[12px]">
                <span>
                  {activeDoc.name} • {activeLevel} Example
                </span>
                <button
                  type="button"
                  onClick={handleCopy}
                  className="inline-flex cursor-pointer items-center gap-1 rounded bg-white/10 px-2 py-1 text-[11px] hover:bg-white/20"
                >
                  {copied ? (
                    <>
                      <Check className="h-3 w-3 text-[#3FB950]" />
                      <span className="text-[#3FB950]">Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3 w-3" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>
              <pre className="overflow-x-auto p-4 font-mono text-[12.5px] leading-relaxed">
                <code>{levelContent.code}</code>
              </pre>
              <div className="border-t border-white/10 bg-black/30 px-4 py-2 font-mono text-[11.5px] text-[#3FB950]">
                Expected Output: {levelContent.output}
              </div>
            </div>

            {/* Common Interview Pitfall Box */}
            <div className="mt-6 flex items-start gap-3 rounded-[8px] border border-amber-500/35 bg-amber-500/10 p-4">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" />
              <div className="text-[13.5px] text-[var(--ed-text)]">
                <strong className="font-mono text-[11.5px] uppercase text-amber-500">
                  Common Pitfall / Interview Gotcha:{' '}
                </strong>
                {levelContent.pitfall}
              </div>
            </div>
          </div>
        </article>

        {/* RIGHT COLUMN: Learning Path & Quick Practice */}
        <aside className="bg-[var(--ed-bg)] p-5 lg:col-span-3 space-y-4">
          <div className="ed-card p-4">
            <div className="ed-eyebrow text-[var(--ed-text-muted)]">MASTERY TRACK</div>
            <div className="mt-3 space-y-2">
              {LEVELS.map((lvl, i) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => setActiveLevel(lvl)}
                  className={`flex w-full cursor-pointer items-center justify-between rounded-[6px] border px-3 py-2 font-mono text-[12px] font-bold transition-colors ${
                    activeLevel === lvl
                      ? 'border-[var(--ed-green)] bg-[var(--ed-green-soft)] text-[var(--ed-green)]'
                      : 'border-[var(--ed-border)] bg-[var(--ed-surface)] text-[var(--ed-text-secondary)]'
                  }`}
                >
                  <span>0{i + 1}. {lvl}</span>
                  <span>{activeLevel === lvl ? 'READING' : 'OPEN'}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="ed-card p-4">
            <div className="flex items-center gap-2 font-mono text-[11.5px] font-bold text-[var(--ed-green)]">
              <BookOpen className="h-4 w-4" />
              <span>APPLY WHAT YOU READ</span>
            </div>
            <p className="mt-2 text-[13px] text-[var(--ed-text-secondary)]">
              Test your {activeDoc.name} skills on real campus OA problems in the open-access Coding Arena.
            </p>
            <button
              type="button"
              onClick={onGoToArena}
              className="mt-3 flex w-full cursor-pointer items-center justify-center gap-2 rounded-[6px] bg-[var(--ed-green)] py-2 font-mono text-[12px] font-bold text-white hover:bg-[var(--ed-green-hover)]"
            >
              <Code2 className="h-4 w-4" />
              <span>Open Coding Arena</span>
            </button>
          </div>

          <div className="ed-card p-4">
            <div className="flex items-center gap-2 font-mono text-[11.5px] font-bold text-[var(--ed-green)]">
              <FileText className="h-4 w-4" />
              <span>DRIVE PDF RESOURCES</span>
            </div>
            <div className="mt-3 space-y-2">
              {(PLACEMENT_DRIVE_RESOURCES.filter((r) => r.linkedDocId === activeDoc.id).length > 0
                ? PLACEMENT_DRIVE_RESOURCES.filter((r) => r.linkedDocId === activeDoc.id)
                : PLACEMENT_DRIVE_RESOURCES.slice(0, 3)
              ).map((res) => (
                <a
                  key={res.id}
                  href={res.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between gap-2 rounded-[6px] border border-[var(--ed-border)] bg-[var(--ed-bg)] px-3 py-2 text-[12px] text-[var(--ed-text)] transition-colors hover:border-[var(--ed-green)]"
                >
                  <span className="truncate font-medium">{res.title}</span>
                  <ExternalLink className="h-3.5 w-3.5 shrink-0 text-[var(--ed-green)]" />
                </a>
              ))}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
