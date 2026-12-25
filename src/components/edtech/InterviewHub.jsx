import React, { useState, useEffect } from 'react';
import {
  MessageSquareText,
  Code2,
  Bookmark,
  ChevronDown,
  ChevronUp,
  Search,
  FolderOpen,
  ExternalLink,
  FileText,
  Maximize2,
  Minimize2,
  RotateCcw,
} from 'lucide-react';
import { INTERVIEW_QUESTIONS_BANK } from '../../data/docsAndInterviewData';
import {
  PLACEMENT_DRIVE_FOLDER,
  PLACEMENT_DRIVE_RESOURCES,
} from '../../data/driveResourcesData';
import CodingArena from '../placement/CodingArena';

const TOPICS = ['All', 'SQL', 'OS', 'DBMS', 'CN', 'OOP', 'Java', 'Python', 'DSA', 'Data Science', 'System Design', 'Web Dev', 'HR / Behavioral'];
const RESOURCE_CATEGORIES = ['All', 'DBMS & SQL', 'Java & OOP', 'Python & Data Science', 'OS & Networking', 'Campus Placement & HR'];

export default function InterviewHub({
  initialSubTab,
  initialTopic,
  initialCompanyFilter,
  initialProblemId,
  solvedProblemIds,
  onMarkProblemSolved,
  onOpenCompanyInVault,
  bookmarkedIds,
  onToggleBookmark,
  onToast,
}) {
  const [subTab, setSubTab] = useState(initialSubTab || 'arena');
  const [topicFilter, setTopicFilter] = useState(initialTopic || 'All');
  const [resourceCat, setResourceCat] = useState('All');
  const [searchQ, setSearchQ] = useState('');
  const [visibleLimit, setVisibleLimit] = useState(40);
  const [focusMode, setFocusMode] = useState(false);
  const [expandedId, setExpandedId] = useState(INTERVIEW_QUESTIONS_BANK[0].id);

  useEffect(() => {
    if (initialSubTab) setSubTab(initialSubTab);
  }, [initialSubTab]);

  useEffect(() => {
    if (initialTopic) {
      setTopicFilter(initialTopic);
      setSubTab('questions');
    }
  }, [initialTopic]);

  const filteredQuestions = INTERVIEW_QUESTIONS_BANK.filter((item) => {
    const byTopic = topicFilter === 'All' || item.topic === topicFilter;
    const byText =
      !searchQ.trim() ||
      item.question.toLowerCase().includes(searchQ.toLowerCase()) ||
      item.companies.join(' ').toLowerCase().includes(searchQ.toLowerCase());
    return byTopic && byText;
  });

  return (
    <div>
      {/* Top Sub-Navigation Switcher: Coding Arena vs Interview Questions Bank */}
      <div className="border-b border-[var(--ed-border)] bg-[var(--ed-surface)]">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setSubTab('arena')}
              className={`inline-flex cursor-pointer items-center gap-2 rounded-[6px] px-4 py-2 font-mono text-[12.5px] font-bold transition-colors ${
                subTab === 'arena'
                  ? 'bg-[var(--ed-green)] text-white'
                  : 'border border-[var(--ed-border)] bg-[var(--ed-bg)] text-[var(--ed-text-secondary)] hover:text-[var(--ed-text)]'
              }`}
            >
              <Code2 className="h-4 w-4" />
              <span>Coding Practice Arena (Open Access)</span>
            </button>

            <button
              type="button"
              onClick={() => setSubTab('questions')}
              className={`inline-flex cursor-pointer items-center gap-2 rounded-[6px] px-4 py-2 font-mono text-[12.5px] font-bold transition-colors ${
                subTab === 'questions'
                  ? 'bg-[var(--ed-green)] text-white'
                  : 'border border-[var(--ed-border)] bg-[var(--ed-bg)] text-[var(--ed-text-secondary)] hover:text-[var(--ed-text)]'
              }`}
            >
              <MessageSquareText className="h-4 w-4" />
              <span>Core CS &amp; HR Interview Questions ({INTERVIEW_QUESTIONS_BANK.length})</span>
            </button>

            <button
              type="button"
              onClick={() => setSubTab('resources')}
              className={`inline-flex cursor-pointer items-center gap-2 rounded-[6px] px-4 py-2 font-mono text-[12.5px] font-bold transition-colors ${
                subTab === 'resources'
                  ? 'bg-[var(--ed-green)] text-white'
                  : 'border border-[var(--ed-border)] bg-[var(--ed-bg)] text-[var(--ed-text-secondary)] hover:text-[var(--ed-text)]'
              }`}
            >
              <FolderOpen className="h-4 w-4" />
              <span>Drive Study Vault ({PLACEMENT_DRIVE_RESOURCES.length} PDFs)</span>
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setFocusMode((p) => !p)}
              aria-label={focusMode ? 'Exit focused practice mode' : 'Enter focused practice mode'}
              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-[8px] border px-3 py-1.5 font-mono text-[11.5px] font-semibold transition-colors duration-150 ease-out ${
                focusMode
                  ? 'border-[var(--ed-green)] bg-[var(--ed-green-soft)] text-[var(--ed-green)]'
                  : 'border-[var(--ed-border)] bg-[var(--ed-bg)] text-[var(--ed-text-secondary)] hover:text-[var(--ed-text)]'
              }`}
            >
              {focusMode ? <Minimize2 className="h-3.5 w-3.5" /> : <Maximize2 className="h-3.5 w-3.5" />}
              <span>{focusMode ? 'Exit Focus' : 'Focus Mode'}</span>
            </button>
          </div>
        </div>
      </div>

      {subTab === 'arena' ? (
        <CodingArena
          initialCompanyFilter={initialCompanyFilter}
          initialProblemId={initialProblemId}
          solvedProblemIds={solvedProblemIds}
          onMarkProblemSolved={onMarkProblemSolved}
          onOpenCompanyInVault={onOpenCompanyInVault}
          onToast={onToast}
        />
      ) : subTab === 'resources' ? (
        <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <div className="ed-eyebrow text-[var(--ed-green)]">
                // GOOGLE DRIVE PLACEMENT VAULT
              </div>
              <h1 className="mt-1.5 text-2xl font-bold text-[var(--ed-text)] sm:text-3xl">
                {PLACEMENT_DRIVE_FOLDER.name} ({PLACEMENT_DRIVE_RESOURCES.length} PDF Guides)
              </h1>
              <p className="mt-1.5 text-[14.5px] text-[var(--ed-text-secondary)]">
                Direct PDF handbooks synced from your Placements Drive folder across DBMS, SQL, Java, Python, OS, Networking, and HR.
              </p>
            </div>
            <a
              href={PLACEMENT_DRIVE_FOLDER.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-[6px] bg-[var(--ed-green)] px-4 py-2 font-mono text-[12px] font-bold text-white hover:bg-[var(--ed-green-hover)]"
            >
              <FolderOpen className="h-4 w-4" />
              <span>Open Drive Folder</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>

          <div className="mt-5 flex flex-wrap gap-2">
            {RESOURCE_CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setResourceCat(cat)}
                className={`cursor-pointer rounded-full px-3.5 py-1.5 font-mono text-[11.5px] font-bold transition-colors ${
                  resourceCat === cat
                    ? 'bg-[var(--ed-green)] text-white'
                    : 'border border-[var(--ed-border)] bg-[var(--ed-surface)] text-[var(--ed-text-secondary)] hover:border-[var(--ed-green)]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {PLACEMENT_DRIVE_RESOURCES.filter(
              (r) => resourceCat === 'All' || r.category === resourceCat
            ).map((res) => (
              <div key={res.id} className="ed-card flex flex-col justify-between p-5">
                <div>
                  <div className="flex items-center justify-between gap-2 font-mono text-[11px]">
                    <span className="rounded bg-[var(--ed-green-soft)] px-2 py-0.5 font-bold text-[var(--ed-green)]">
                      {res.category}
                    </span>
                    <span className="text-[var(--ed-text-muted)]">{res.size}</span>
                  </div>
                  <h2 className="mt-2.5 flex items-start gap-2 text-[16px] font-bold text-[var(--ed-text)]">
                    <FileText className="mt-0.5 h-4 w-4 shrink-0 text-[var(--ed-green)]" />
                    <span>{res.title}</span>
                  </h2>
                  <p className="mt-1.5 text-[13.5px] leading-relaxed text-[var(--ed-text-secondary)]">
                    {res.summary}
                  </p>
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {res.keyTopics.map((t) => (
                      <span
                        key={t}
                        className="rounded border border-[var(--ed-border)] bg-[var(--ed-bg)] px-2 py-0.5 font-mono text-[10.5px] text-[var(--ed-text-muted)]"
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="mt-4 flex items-center gap-2 border-t border-[var(--ed-border)] pt-3">
                  <a
                    href={res.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-[6px] bg-[var(--ed-green)] px-3 py-1.5 font-mono text-[11.5px] font-bold text-white hover:bg-[var(--ed-green-hover)]"
                  >
                    <span>Open PDF</span>
                    <ExternalLink className="h-3 w-3" />
                  </a>
                  <button
                    type="button"
                    onClick={() => {
                      setTopicFilter(res.linkedInterviewTopic);
                      setSubTab('questions');
                    }}
                    className="cursor-pointer rounded-[6px] border border-[var(--ed-border)] bg-[var(--ed-bg)] px-3 py-1.5 font-mono text-[11.5px] font-bold text-[var(--ed-text-secondary)] hover:border-[var(--ed-green)] hover:text-[var(--ed-text)]"
                  >
                    Practice {res.linkedInterviewTopic} Q&amp;A
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
          {!focusMode && (
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <div className="ed-eyebrow text-[var(--ed-green)]">
                  INTERVIEW PREPARATION BANK
                </div>
                <h1 className="mt-1.5 text-2xl font-bold text-[var(--ed-text)] sm:text-3xl">
                  Core CS, System Design &amp; HR Interview Questions
                </h1>
                <p className="mt-1.5 max-w-[65ch] text-[14.5px] text-[var(--ed-text-secondary)]">
                  Concise model answers and follow-ups curated from real campus drives and PDF handbooks.
                </p>
              </div>

              <div className="flex w-full items-center gap-2 sm:w-auto">
                <div className="relative flex-1 sm:w-64">
                  <Search className="pointer-events-none absolute top-2.5 left-3 h-4 w-4 text-[var(--ed-text-muted)]" />
                  <input
                    id="interview-search"
                    name="interview-search"
                    type="text"
                    aria-label="Filter interview questions by keyword or company"
                    value={searchQ}
                    onChange={(e) => setSearchQ(e.target.value)}
                    placeholder="Filter topic or company..."
                    className="h-9 w-full rounded-[8px] border border-[var(--ed-border)] bg-[var(--ed-surface)] pr-3 pl-9 text-[13px] text-[var(--ed-text)] outline-none transition-colors duration-150 ease-out focus:border-[var(--ed-green)]"
                  />
                </div>
                {(topicFilter !== 'All' || searchQ.trim()) && (
                  <button
                    type="button"
                    onClick={() => {
                      setTopicFilter('All');
                      setSearchQ('');
                      setVisibleLimit(40);
                    }}
                    aria-label="Clear all filters"
                    className="inline-flex h-9 shrink-0 cursor-pointer items-center gap-1 rounded-[8px] border border-[var(--ed-border)] bg-[var(--ed-surface)] px-2.5 font-mono text-[11px] font-semibold text-[var(--ed-text-secondary)] hover:border-[var(--ed-border-strong)] hover:text-[var(--ed-text)]"
                  >
                    <RotateCcw className="h-3 w-3" />
                    <span>Clear</span>
                  </button>
                )}
              </div>
            </div>
          )}

          {/* Topic Filter Pills */}
          <div className="mt-5 flex flex-wrap gap-2">
            {TOPICS.map((t) => {
              const count =
                t === 'All'
                  ? INTERVIEW_QUESTIONS_BANK.length
                  : INTERVIEW_QUESTIONS_BANK.filter((q) => q.topic === t).length;
              return (
                <button
                  key={t}
                  type="button"
                  onClick={() => {
                    setTopicFilter(t);
                    setVisibleLimit(40);
                  }}
                  className={`cursor-pointer rounded-full px-3.5 py-1.5 font-mono text-[11.5px] font-bold transition-colors ${
                    topicFilter === t
                      ? 'bg-[var(--ed-green)] text-white'
                      : 'border border-[var(--ed-border)] bg-[var(--ed-surface)] text-[var(--ed-text-secondary)] hover:border-[var(--ed-green)]'
                  }`}
                >
                  {t} ({count})
                </button>
              );
            })}
          </div>

          {/* Accordion Q&A List */}
          <div className="mt-6 space-y-3">
            {filteredQuestions.length === 0 ? (
              <div className="ed-card p-10 text-center">
                <div className="text-[15px] font-semibold text-[var(--ed-text)]">
                  No interview questions match &ldquo;{searchQ || topicFilter}&rdquo;
                </div>
                <p className="mt-1 text-[13px] text-[var(--ed-text-muted)]">
                  Try clearing your search query or switching back to all topics.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setTopicFilter('All');
                    setSearchQ('');
                    setVisibleLimit(40);
                  }}
                  className="mt-4 inline-flex cursor-pointer items-center gap-1.5 rounded-[8px] bg-[var(--ed-green)] px-4 py-2 font-mono text-[12px] font-semibold text-white transition-colors duration-150 ease-out hover:bg-[var(--ed-green-hover)]"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Reset Filters</span>
                </button>
              </div>
            ) : null}
            {filteredQuestions.slice(0, visibleLimit).map((q) => {
              const isOpen = expandedId === q.id;
              const bKey = `iq:${q.id}`;
              const isSaved = bookmarkedIds.includes(bKey);
              return (
                <div key={q.id} className="ed-card overflow-hidden">
                  <div className="flex items-start justify-between gap-3 p-5">
                    <button
                      type="button"
                      onClick={() => setExpandedId(isOpen ? null : q.id)}
                      className="flex-1 cursor-pointer text-left"
                    >
                      <div className="flex flex-wrap items-center gap-2 font-mono text-[11px]">
                        <span className="rounded bg-[var(--ed-green-soft)] px-2 py-0.5 font-bold text-[var(--ed-green)]">
                          {q.topic}
                        </span>
                        <span className="rounded border border-[var(--ed-border)] bg-[var(--ed-bg)] px-2 py-0.5 text-[var(--ed-text-muted)]">
                          {q.difficulty}
                        </span>
                        {q.companies.map((c) => (
                          <span
                            key={c}
                            className="text-[var(--ed-text-muted)]"
                          >
                            • {c}
                          </span>
                        ))}
                      </div>
                      <h2 className="mt-2 text-[16px] font-bold text-[var(--ed-text)]">
                        {q.question}
                      </h2>
                    </button>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() =>
                          onToggleBookmark({
                            id: bKey,
                            title: q.question,
                            meta: `${q.topic} Interview Q&A`,
                            portal: 'interview',
                            subTab: 'questions',
                            topic: q.topic,
                          })
                        }
                        title="Bookmark for revision"
                        className={`cursor-pointer rounded p-1.5 ${
                          isSaved
                            ? 'bg-[var(--ed-green-soft)] text-[var(--ed-green)]'
                            : 'text-[var(--ed-text-muted)] hover:bg-[var(--ed-hover)]'
                        }`}
                      >
                        <Bookmark className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setExpandedId(isOpen ? null : q.id)}
                        aria-label={isOpen ? 'Collapse answer' : 'Expand answer'}
                        className="cursor-pointer rounded p-1.5 text-[var(--ed-text-muted)] hover:bg-[var(--ed-hover)]"
                      >
                        {isOpen ? (
                          <ChevronUp className="h-4 w-4" />
                        ) : (
                          <ChevronDown className="h-4 w-4" />
                        )}
                      </button>
                    </div>
                  </div>

                  {isOpen && (
                    <div className="border-t border-[var(--ed-border)] bg-[var(--ed-bg)] p-5">
                      <div className="ed-eyebrow text-[var(--ed-green)]">
                        MODEL INTERVIEW ANSWER
                      </div>
                      <p className="ed-prose mt-2 whitespace-pre-line text-[14.5px] text-[var(--ed-text)]">
                        {q.shortAnswer}
                      </p>
                      <div className="mt-4 rounded-[6px] border border-[var(--ed-border)] bg-[var(--ed-surface)] p-3 text-[13px] text-[var(--ed-text-secondary)]">
                        <strong className="font-mono text-[11px] text-[var(--ed-green)]">
                          LIKELY FOLLOW-UP:{' '}
                        </strong>
                        {q.followUp}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}

            {filteredQuestions.length > visibleLimit && (
              <div className="pt-3 text-center">
                <button
                  type="button"
                  onClick={() => setVisibleLimit((prev) => prev + 50)}
                  className="cursor-pointer rounded-[6px] border border-[var(--ed-green)] bg-[var(--ed-green-soft)] px-5 py-2.5 font-mono text-[12px] font-bold text-[var(--ed-green)] hover:bg-[var(--ed-green)] hover:text-white"
                >
                  Load 50 More Questions ({filteredQuestions.length - visibleLimit} remaining)
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
