import React, { useState, useEffect, useMemo } from 'react';
import {
  CheckCircle2,
  Copy,
  Check,
  Bookmark,
  BookOpen,
  Code2,
  MessageSquareText,
  ChevronRight,
  HelpCircle,
  Menu,
  X,
} from 'lucide-react';
import { SOA_BRANCHES, getSemestersForBranch } from '../../data/curriculumData';

export default function SemesterHub({
  initialBranchId,
  initialSemId,
  initialSubjectId,
  initialChapterId,
  onBranchChange,
  completedChapterIds,
  onToggleCompleteChapter,
  bookmarkedIds,
  onToggleBookmark,
  onOpenDoc,
  onOpenProblem,
  onOpenInterviewTopic,
  onToast,
}) {
  const [selectedBranchId, setSelectedBranchId] = useState(initialBranchId || 'CSE');
  const [selectedSemId, setSelectedSemId] = useState(initialSemId || 'sem-1');
  const [selectedSubjectId, setSelectedSubjectId] = useState(initialSubjectId || null);
  const [selectedChapterId, setSelectedChapterId] = useState(initialChapterId || null);
  const [mobileTreeOpen, setMobileTreeOpen] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);
  const [quizAnswers, setQuizAnswers] = useState({});

  useEffect(() => {
    if (initialBranchId) setSelectedBranchId(initialBranchId);
    if (initialSemId) setSelectedSemId(initialSemId);
    if (initialSubjectId) setSelectedSubjectId(initialSubjectId);
    if (initialChapterId) setSelectedChapterId(initialChapterId);
  }, [initialBranchId, initialSemId, initialSubjectId, initialChapterId]);

  const branchSemesters = useMemo(
    () => getSemestersForBranch(selectedBranchId),
    [selectedBranchId]
  );

  const activeSem =
    branchSemesters.find((s) => s.id === selectedSemId) || branchSemesters[0];
  const activeSubject =
    activeSem.subjects.find((sub) => sub.id === selectedSubjectId) ||
    activeSem.subjects[0];
  const activeChapter =
    activeSubject.chapters.find((ch) => ch.id === selectedChapterId) ||
    activeSubject.chapters[0];

  const handleSelectBranch = (bId) => {
    setSelectedBranchId(bId);
    const nextSems = getSemestersForBranch(bId);
    const nextSem = nextSems.find((s) => s.id === selectedSemId) || nextSems[0];
    setSelectedSubjectId(nextSem.subjects[0]?.id || null);
    setSelectedChapterId(nextSem.subjects[0]?.chapters[0]?.id || null);
    setQuizAnswers({});
    if (onBranchChange) onBranchChange(bId, nextSem.id);
  };

  const handleSelectSem = (sem) => {
    setSelectedSemId(sem.id);
    setSelectedSubjectId(sem.subjects[0]?.id || null);
    setSelectedChapterId(sem.subjects[0]?.chapters[0]?.id || null);
    setQuizAnswers({});
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(activeChapter.code);
    } catch {
      // ignore
    }
    setCopiedCode(true);
    onToast('Copied code example to clipboard');
    setTimeout(() => setCopiedCode(false), 1800);
  };

  const isCompleted = completedChapterIds.includes(activeChapter.id);
  const bookmarkKey = `chapter:${activeChapter.id}`;
  const isBookmarked = bookmarkedIds.includes(bookmarkKey);

  return (
    <div>
      {/* B.Tech 2026 Branch Selector Bar (11 Official Branches) */}
      <div className="border-b border-[var(--ed-border)] bg-[var(--ed-bg)]">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center gap-2 px-4 py-2.5 sm:px-6">
          <span className="font-mono text-[11px] font-bold uppercase text-[var(--ed-text-muted)]">
            B.TECH BRANCH:
          </span>
          <div className="flex flex-1 items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
            {SOA_BRANCHES.map((b) => {
              const isSelected = b.id === selectedBranchId;
              return (
                <button
                  key={b.id}
                  type="button"
                  onClick={() => handleSelectBranch(b.id)}
                  title={b.name}
                  className={`cursor-pointer rounded-[5px] px-2.5 py-1 font-mono text-[11.5px] font-bold whitespace-nowrap transition-colors ${
                    isSelected
                      ? 'bg-[var(--ed-text)] text-[var(--ed-surface)]'
                      : 'border border-[var(--ed-border)] bg-[var(--ed-surface)] text-[var(--ed-text-secondary)] hover:border-[var(--ed-green)] hover:text-[var(--ed-text)]'
                  }`}
                >
                  {b.code}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Top Semester 1-8 Selector Bar */}
      <div className="border-b border-[var(--ed-border)] bg-[var(--ed-surface)]">
        <div className="mx-auto max-w-[1440px] px-4 py-3 sm:px-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0">
              {branchSemesters.map((sem) => {
                const active = sem.id === activeSem.id;
                return (
                  <button
                    key={sem.id}
                    type="button"
                    onClick={() => handleSelectSem(sem)}
                    className={`cursor-pointer rounded-[6px] px-3 py-1.5 font-mono text-[12px] font-bold whitespace-nowrap transition-colors ${
                      active
                        ? 'bg-[var(--ed-green)] text-white'
                        : 'border border-[var(--ed-border)] bg-[var(--ed-bg)] text-[var(--ed-text-secondary)] hover:border-[var(--ed-green)] hover:text-[var(--ed-text)]'
                    }`}
                  >
                    Sem {sem.semNumber} (Yr {sem.year})
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => setMobileTreeOpen((p) => !p)}
              className="inline-flex items-center gap-1.5 rounded-[6px] border border-[var(--ed-border)] bg-[var(--ed-bg)] px-3 py-1.5 font-mono text-[11.5px] font-bold text-[var(--ed-text)] lg:hidden"
            >
              {mobileTreeOpen ? <X className="h-3.5 w-3.5" /> : <Menu className="h-3.5 w-3.5" />}
              <span>Subjects &amp; Chapters</span>
            </button>
          </div>
        </div>
      </div>

      {/* 3-Column GeeksforGeeks Reading Layout */}
      <div className="mx-auto grid max-w-[1440px] grid-cols-1 lg:grid-cols-12">
        {/* LEFT COLUMN: Subjects & Chapters Tree */}
        <aside
          className={`${
            mobileTreeOpen ? 'block' : 'hidden'
          } border-b border-[var(--ed-border)] bg-[var(--ed-surface)] p-4 lg:col-span-3 lg:block lg:border-r lg:border-b-0`}
        >
          <div className="mb-3">
            <span className="rounded bg-[var(--ed-green-soft)] px-2 py-0.5 font-mono text-[10px] font-bold text-[var(--ed-green)]">
              {activeSem.badge}
            </span>
            <h2 className="mt-2 text-[15px] font-bold text-[var(--ed-text)]">
              {activeSem.title}
            </h2>
            <div className="mt-1 font-mono text-[11px] text-[var(--ed-text-muted)]">
              {activeSem.subjects.length} Subjects • Open Access
            </div>
          </div>

          <div className="space-y-3">
            {activeSem.subjects.map((sub, sIdx) => {
              const isSubActive = sub.id === activeSubject.id;
              const doneInSub = sub.chapters.filter((ch) =>
                completedChapterIds.includes(ch.id)
              ).length;
              return (
                <div
                  key={sub.id}
                  className={`rounded-[6px] border p-2.5 transition-colors ${
                    isSubActive
                      ? 'border-[var(--ed-green-border)] bg-[var(--ed-bg)]'
                      : 'border-[var(--ed-border)] bg-[var(--ed-surface)]'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedSubjectId(sub.id);
                      setSelectedChapterId(sub.chapters[0]?.id || null);
                      setQuizAnswers({});
                    }}
                    className="w-full cursor-pointer text-left"
                  >
                    <div className="flex items-center justify-between font-mono text-[10.5px] font-bold text-[var(--ed-text-muted)]">
                      <span>
                        0{sIdx + 1}. {sub.code}
                      </span>
                      <span>
                        {doneInSub}/{sub.chapters.length} Done • {sub.credits} CR
                      </span>
                    </div>
                    <div className="mt-0.5 text-[13px] font-bold text-[var(--ed-text)]">
                      {sub.name}
                    </div>
                  </button>

                  <ul className="mt-2 space-y-1">
                    {sub.chapters.map((ch) => {
                      const active = ch.id === activeChapter.id;
                      const done = completedChapterIds.includes(ch.id);
                      return (
                        <li key={ch.id}>
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedSubjectId(sub.id);
                              setSelectedChapterId(ch.id);
                              setQuizAnswers({});
                              setMobileTreeOpen(false);
                            }}
                            className={`flex w-full cursor-pointer items-center justify-between gap-2 rounded-[5px] px-2 py-1.5 text-left text-[12.5px] transition-colors ${
                              active
                                ? 'bg-[var(--ed-green-soft)] font-semibold text-[var(--ed-green)]'
                                : 'text-[var(--ed-text-secondary)] hover:bg-[var(--ed-hover)]'
                            }`}
                          >
                            <span className="truncate">
                              {ch.number}. {ch.title}
                            </span>
                            {done && (
                              <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[var(--ed-green)]" />
                            )}
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              );
            })}
          </div>
        </aside>

        {/* CENTER COLUMN: Article, Worked Code, Viva & Cross-Module Links */}
        <article className="bg-[var(--ed-surface)] p-6 sm:p-8 lg:col-span-6 lg:border-r lg:border-[var(--ed-border)]">
          {/* Breadcrumb */}
          <div className="flex flex-wrap items-center gap-1.5 font-mono text-[11.5px] text-[var(--ed-text-muted)]">
            <span>{selectedBranchId}</span>
            <ChevronRight className="h-3.5 w-3.5" />
            <span>Sem {activeSem.semNumber}</span>
            <ChevronRight className="h-3.5 w-3.5" />
            <span>{activeSubject.name}</span>
            <ChevronRight className="h-3.5 w-3.5" />
            <span className="text-[var(--ed-green)]">Chapter {activeChapter.number}</span>
          </div>

          <div className="mt-3 flex flex-wrap items-start justify-between gap-3">
            <h1 className="text-2xl font-bold text-[var(--ed-text)] sm:text-3xl">
              {activeChapter.title}
            </h1>
            <button
              type="button"
              onClick={() =>
                onToggleBookmark({
                  id: bookmarkKey,
                  title: activeChapter.title,
                  meta: `Sem ${activeSem.semNumber} • ${activeSubject.name}`,
                  portal: 'semesters',
                  semId: activeSem.id,
                  subjectId: activeSubject.id,
                  chapterId: activeChapter.id,
                })
              }
              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-[6px] border px-2.5 py-1 font-mono text-[11.5px] font-bold transition-colors ${
                isBookmarked
                  ? 'border-[var(--ed-green)] bg-[var(--ed-green-soft)] text-[var(--ed-green)]'
                  : 'border-[var(--ed-border)] text-[var(--ed-text-secondary)] hover:border-[var(--ed-green)]'
              }`}
            >
              <Bookmark className="h-3.5 w-3.5" />
              <span>{isBookmarked ? 'Saved' : 'Bookmark'}</span>
            </button>
          </div>

          <div className="mt-2 font-mono text-[11.5px] text-[var(--ed-text-muted)]">
            Estimated reading time: {activeChapter.readTime} • Course Code: {activeSubject.code}
          </div>

          {/* Key Takeaways Callout (GfG Highlight Box) */}
          <div className="mt-6 rounded-[8px] border border-[var(--ed-green-border)] bg-[var(--ed-green-soft)] p-4">
            <div className="ed-eyebrow text-[var(--ed-green)]">KEY EXAM &amp; INTERVIEW TAKEAWAYS</div>
            <ul className="mt-2.5 space-y-1.5 text-[14px] text-[var(--ed-text)]">
              {activeChapter.keyTakeaways.map((pt) => (
                <li key={pt} className="flex items-start gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--ed-green)]" />
                  <span>{pt}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Core Notes */}
          <div className="mt-6 space-y-4 text-[15.5px] leading-[1.7] text-[var(--ed-text-secondary)]">
            {activeChapter.notes.map((para, i) => (
              <p key={i}>{para}</p>
            ))}
          </div>

          {/* Worked Code Block */}
          <div className="mt-7 overflow-hidden rounded-[8px] border border-[var(--ed-border)] bg-[var(--ed-code-bg)] text-[var(--ed-code-text)]">
            <div className="flex items-center justify-between border-b border-white/10 bg-[var(--ed-code-header)] px-4 py-2.5 font-mono text-[12px]">
              <span>{activeChapter.codeTitle}</span>
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex cursor-pointer items-center gap-1 rounded bg-white/10 px-2 py-1 text-[11px] hover:bg-white/20"
              >
                {copiedCode ? (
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
              <code>{activeChapter.code}</code>
            </pre>
            <div className="border-t border-white/10 bg-black/30 px-4 py-2 font-mono text-[11.5px] text-[#3FB950]">
              Output: {activeChapter.output}
            </div>
          </div>

          {/* University Exam & Lab Viva Questions */}
          <div className="mt-7 rounded-[8px] border border-[var(--ed-border)] bg-[var(--ed-bg)] p-5">
            <div className="flex items-center gap-2 font-mono text-[12px] font-bold text-[var(--ed-text)]">
              <HelpCircle className="h-4 w-4 text-[var(--ed-green)]" />
              <span>UNIVERSITY EXAM &amp; LAB VIVA QUESTIONS</span>
            </div>
            <ul className="mt-3 space-y-2 text-[14px] text-[var(--ed-text-secondary)]">
              {activeChapter.vivaQuestions.map((vq, idx) => (
                <li key={idx}>
                  <strong className="font-mono text-[12px] text-[var(--ed-green)]">
                    Q{idx + 1}.{' '}
                  </strong>
                  {vq}
                </li>
              ))}
            </ul>
          </div>

          {/* Cross-Module Deep Links (Zero Silos) */}
          <div className="mt-7 flex flex-wrap gap-2.5 border-t border-[var(--ed-border)] pt-5">
            {activeChapter.linkedDocId && (
              <button
                type="button"
                onClick={() => onOpenDoc(activeChapter.linkedDocId)}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-[6px] border border-[var(--ed-border)] bg-[var(--ed-bg)] px-3 py-1.5 font-mono text-[12px] font-bold text-[var(--ed-text)] hover:border-[var(--ed-green)] hover:text-[var(--ed-green)]"
              >
                <BookOpen className="h-3.5 w-3.5" />
                <span>Read Full Language Docs</span>
              </button>
            )}
            {activeChapter.linkedProblemId && (
              <button
                type="button"
                onClick={() => onOpenProblem(activeChapter.linkedProblemId)}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-[6px] border border-[var(--ed-border)] bg-[var(--ed-bg)] px-3 py-1.5 font-mono text-[12px] font-bold text-[var(--ed-text)] hover:border-[var(--ed-green)] hover:text-[var(--ed-green)]"
              >
                <Code2 className="h-3.5 w-3.5" />
                <span>Practice Coding Problem</span>
              </button>
            )}
            {activeChapter.linkedInterviewTopic && (
              <button
                type="button"
                onClick={() => onOpenInterviewTopic(activeChapter.linkedInterviewTopic)}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-[6px] border border-[var(--ed-border)] bg-[var(--ed-bg)] px-3 py-1.5 font-mono text-[12px] font-bold text-[var(--ed-text)] hover:border-[var(--ed-green)] hover:text-[var(--ed-green)]"
              >
                <MessageSquareText className="h-3.5 w-3.5" />
                <span>{activeChapter.linkedInterviewTopic} Interview Qs</span>
              </button>
            )}
          </div>
        </article>

        {/* RIGHT COLUMN: Chapter Checkpoint Quiz & Mark Complete */}
        <aside className="bg-[var(--ed-bg)] p-5 lg:col-span-3">
          <div className="ed-card p-4">
            <div className="ed-eyebrow text-[var(--ed-green)]">CHAPTER COMPLETION</div>
            <p className="mt-1.5 text-[13px] text-[var(--ed-text-secondary)]">
              Mark this chapter complete to track your semester readiness.
            </p>
            <button
              type="button"
              onClick={() => onToggleCompleteChapter(activeChapter.id)}
              className={`mt-3 flex w-full cursor-pointer items-center justify-center gap-2 rounded-[6px] py-2 font-mono text-[12px] font-bold transition-colors ${
                isCompleted
                  ? 'border border-[var(--ed-green)] bg-[var(--ed-green-soft)] text-[var(--ed-green)]'
                  : 'bg-[var(--ed-green)] text-white hover:bg-[var(--ed-green-hover)]'
              }`}
            >
              <CheckCircle2 className="h-4 w-4" />
              <span>{isCompleted ? 'Completed ✓' : 'Mark Chapter Complete'}</span>
            </button>
          </div>

          {/* Interactive MCQ Checkpoint Quiz */}
          <div className="ed-card mt-4 p-4">
            <div className="ed-eyebrow text-[var(--ed-text)]">QUICK CHECKPOINT QUIZ</div>
            <div className="mt-3 space-y-4">
              {activeChapter.quiz.map((qItem, qIdx) => {
                const chosen = quizAnswers[qIdx];
                return (
                  <div key={qIdx} className="text-[13px]">
                    <div className="font-semibold text-[var(--ed-text)]">
                      {qIdx + 1}. {qItem.q}
                    </div>
                    <div className="mt-2 space-y-1.5">
                      {qItem.options.map((opt, optIdx) => {
                        const isPicked = chosen === optIdx;
                        const isRight = optIdx === qItem.answerIndex;
                        let style =
                          'border-[var(--ed-border)] bg-[var(--ed-bg)] text-[var(--ed-text-secondary)] hover:border-[var(--ed-green)]';
                        if (chosen !== undefined) {
                          if (isRight) {
                            style = 'border-[var(--ed-green)] bg-[var(--ed-green-soft)] font-semibold text-[var(--ed-green)]';
                          } else if (isPicked) {
                            style = 'border-rose-500 bg-rose-500/10 text-rose-500';
                          }
                        }
                        return (
                          <button
                            key={opt}
                            type="button"
                            onClick={() =>
                              setQuizAnswers((prev) => ({ ...prev, [qIdx]: optIdx }))
                            }
                            className={`w-full cursor-pointer rounded-[5px] border px-2.5 py-1.5 text-left text-[12.5px] transition-colors ${style}`}
                          >
                            {opt}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
