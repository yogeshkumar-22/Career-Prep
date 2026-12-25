import React, { useEffect, useState, useCallback } from 'react';
import {
  BookOpen,
  CheckCircle2,
  Bookmark,
  ExternalLink,
  Code2,
  FileText,
  ArrowLeft,
  AlertTriangle,
  HelpCircle,
  Layers,
} from 'lucide-react';
import { apiFetch } from '../../api/client';
import CodeBlock from '../common/CodeBlock';
import SemesterHub from '../edtech/SemesterHub';

const STATUS_BADGE = {
  VERIFIED_OFFICIAL: { label: 'Verified Official', cls: 'bg-[var(--ed-green-soft)] text-[var(--ed-green)] border-[var(--ed-green-border)]' },
  UNCERTAIN_REGULATION_VERSION: { label: 'Reference / Cohort Unverified', cls: 'bg-amber-500/10 text-amber-600 dark:text-amber-300 border-amber-500/30' },
  SOURCE_DOCUMENT_VERIFIED_CONTENTS_PENDING: { label: 'Official PDF Pending Access', cls: 'bg-sky-500/10 text-sky-600 dark:text-sky-300 border-sky-500/30' },
  VERIFIED_OFFICIAL_LEGACY_PARTIAL: { label: 'Official Legacy HTML List', cls: 'bg-sky-500/10 text-sky-600 dark:text-sky-300 border-sky-500/30' },
  EXTERNAL_UNVERIFIED: { label: 'External Resource', cls: 'bg-neutral-500/10 text-[var(--ed-text-secondary)] border-[var(--ed-border)]' },
};

export default function AcademicMaterialsView({
  user,
  initialSubjectId = null,
  initialSemNumber = null,
  onOpenProblem,
  onOpenDoc,
  onOpenInterviewTopic,
  onRequireAuth,
  onToast,
}) {
  const [catalog, setCatalog] = useState(null);
  const [programId, setProgramId] = useState('btech-cse');
  const [regulationId, setRegulationId] = useState('btech-cse-reg-campusstack-ref');
  const [semesters, setSemesters] = useState([]);
  const [selectedSem, setSelectedSem] = useState(initialSemNumber || 1);
  const [subjects, setSubjects] = useState([]);
  const [activeSubjectDetail, setActiveSubjectDetail] = useState(null);
  const [activeTopicId, setActiveTopicId] = useState(null);
  const [quizAnswers, setQuizAnswers] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [useStaticFallback, setUseStaticFallback] = useState(false);
  const [localCompletedChapters, setLocalCompletedChapters] = useState(() => {
    try { return JSON.parse(localStorage.getItem('campusstack-chapters') || '[]'); } catch { return []; }
  });
  const [localBookmarks, setLocalBookmarks] = useState(() => {
    try { return JSON.parse(localStorage.getItem('campusstack-bookmarks') || '[]'); } catch { return []; }
  });

  // Load dynamic catalog & user's saved semester profile
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        setLoading(true);
        const cat = await apiFetch('/catalog/academic');
        if (cancelled) return;
        setCatalog(cat);

        let targetProg = 'btech-cse';
        let targetReg = 'btech-cse-reg-campusstack-ref';
        let targetSem = initialSemNumber || 1;

        if (user) {
          try {
            const profRes = await apiFetch('/me/academic-profile');
            if (profRes.profile) {
              targetProg = profRes.profile.program_id;
              targetReg = profRes.profile.regulation_id;
              if (!initialSemNumber) targetSem = profRes.profile.semester_number;
            }
          } catch {
            // keep default
          }
        }
        setProgramId(targetProg);
        setRegulationId(targetReg);
        setSelectedSem(targetSem);
      } catch (err) {
        if (!cancelled) {
          setUseStaticFallback(true);
          setError(null);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, [user, initialSemNumber]);

  const loadRegulationSemesters = useCallback(async (regId) => {
    try {
      const data = await apiFetch(`/catalog/regulations/${encodeURIComponent(regId)}/semesters`);
      setSemesters(data.semesters || []);
    } catch (err) {
      setError(err.message);
    }
  }, []);

  const loadSubjects = useCallback(async (regId, semNum) => {
    try {
      setError(null);
      const data = await apiFetch(`/academic/subjects?regulationId=${encodeURIComponent(regId)}&semester=${semNum}`);
      setSubjects(data.subjects || []);
    } catch (err) {
      setError(err.message);
    }
  }, []);

  useEffect(() => {
    if (!regulationId) return;
    loadRegulationSemesters(regulationId);
    loadSubjects(regulationId, selectedSem);
  }, [regulationId, selectedSem, loadRegulationSemesters, loadSubjects]);

  const openSubject = useCallback(async (subjectId) => {
    try {
      setError(null);
      const detail = await apiFetch(`/academic/subjects/${encodeURIComponent(subjectId)}`);
      setActiveSubjectDetail(detail);
      const firstTopic = detail.units?.[0]?.chapters?.[0]?.topics?.[0];
      setActiveTopicId(firstTopic?.id || null);
      setQuizAnswers({});
    } catch (err) {
      setError(err.message);
    }
  }, []);

  useEffect(() => {
    if (initialSubjectId) openSubject(initialSubjectId);
  }, [initialSubjectId, openSubject]);

  const handleProgramChange = (nextProg) => {
    setProgramId(nextProg);
    setActiveSubjectDetail(null);
    const regsForProg = (catalog?.regulations || []).filter((r) => r.program_id === nextProg);
    const preferred = regsForProg.find((r) => r.is_reference_seed) || regsForProg[0];
    if (preferred) setRegulationId(preferred.id);
    setSelectedSem(1);
  };

  const handleSaveProfileSemester = async () => {
    if (!user) { onRequireAuth(); return; }
    try {
      await apiFetch('/me/academic-profile', {
        method: 'PUT',
        body: { programId, regulationId, semesterNumber: selectedSem },
      });
      onToast(`Default academic dashboard updated to Semester ${selectedSem}`);
    } catch (err) {
      onToast(err.message);
    }
  };

  const handleToggleTopicDone = async (topic) => {
    if (!user) { onRequireAuth(); return; }
    try {
      const nextStatus = topic.isCompleted ? 'NOT_STARTED' : 'COMPLETED';
      await apiFetch(`/me/topics/${encodeURIComponent(topic.id)}/progress`, {
        method: 'PUT',
        body: { status: nextStatus },
      });
      onToast(nextStatus === 'COMPLETED' ? 'Topic marked complete' : 'Topic marked incomplete');
      await openSubject(activeSubjectDetail.subject.id);
      loadSubjects(regulationId, selectedSem);
    } catch (err) {
      onToast(err.message);
    }
  };

  const handleBookmark = async (type, targetId, title, meta) => {
    if (!user) { onRequireAuth(); return; }
    try {
      await apiFetch('/me/bookmarks', {
        method: 'POST',
        body: {
          bookmarkType: type,
          targetId,
          title,
          meta,
          route: { portal: 'academic', subjectId: activeSubjectDetail?.subject?.id || targetId, semNumber: selectedSem },
        },
      });
      onToast('Saved to bookmarks');
    } catch (err) {
      onToast(err.message);
    }
  };

  if (loading) {
    return <div className="mx-auto max-w-6xl px-6 py-16 text-center font-mono text-sm text-[var(--ed-text-muted)]">Loading academic curriculum...</div>;
  }

  const programs = catalog?.programs || [];
  const regsForProgram = (catalog?.regulations || []).filter((r) => r.program_id === programId);
  const currentReg = regsForProgram.find((r) => r.id === regulationId);

  if (useStaticFallback) {
    return (
      <SemesterHub
        initialSemId={initialSemNumber ? `sem-${initialSemNumber}` : 'sem-1'}
        completedChapterIds={localCompletedChapters}
        onToggleCompleteChapter={(chId) => {
          setLocalCompletedChapters((prev) => {
            const next = prev.includes(chId) ? prev.filter((x) => x !== chId) : [...prev, chId];
            try { localStorage.setItem('campusstack-chapters', JSON.stringify(next)); } catch { /* ignore */ }
            return next;
          });
        }}
        bookmarkedIds={localBookmarks.map((b) => b.id)}
        onToggleBookmark={(bm) => {
          setLocalBookmarks((prev) => {
            const exists = prev.some((x) => x.id === bm.id);
            const next = exists ? prev.filter((x) => x.id !== bm.id) : [...prev, bm];
            try { localStorage.setItem('campusstack-bookmarks', JSON.stringify(next)); } catch { /* ignore */ }
            return next;
          });
        }}
        onOpenDoc={onOpenDoc}
        onOpenProblem={onOpenProblem}
        onOpenInterviewTopic={onOpenInterviewTopic}
        onToast={onToast}
      />
    );
  }

  // Subject Detail View
  if (activeSubjectDetail) {
    const { subject, units, materials, relatedProblems, canonicalTechDocs = [], externalResources = [], progress } = activeSubjectDetail;
    const allTopics = units.flatMap((u) => u.chapters.flatMap((c) => c.topics));
    const activeTopic = allTopics.find((t) => t.id === activeTopicId) || allTopics[0] || null;
    const badge = STATUS_BADGE[subject.verification_status] || STATUS_BADGE.UNCERTAIN_REGULATION_VERSION;

    return (
      <div className="mx-auto max-w-[1440px] px-4 py-6 sm:px-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setActiveSubjectDetail(null)}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-[6px] border border-[var(--ed-border)] bg-[var(--ed-surface)] px-3 py-1.5 font-mono text-[12px] font-bold text-[var(--ed-text)] hover:border-[var(--ed-green)]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Semester {selectedSem} Subjects</span>
          </button>

          <button
            type="button"
            onClick={() => handleBookmark('SUBJECT', subject.id, `${subject.code} — ${subject.name}`, `Sem ${selectedSem}`)}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-[6px] border border-[var(--ed-border)] bg-[var(--ed-surface)] px-3 py-1.5 font-mono text-[12px] font-bold text-[var(--ed-text)] hover:border-[var(--ed-green)]"
          >
            <Bookmark className="h-3.5 w-3.5 text-[var(--ed-green)]" />
            <span>Bookmark Subject</span>
          </button>
        </div>

        {/* Subject Overview Card */}
        <section className="ed-card p-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="max-w-3xl">
              <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] font-bold">
                <span className="rounded bg-[var(--ed-green)] px-2 py-0.5 text-white">{subject.code}</span>
                <span className={`rounded border px-2 py-0.5 ${badge.cls}`}>{badge.label}</span>
                {subject.credits != null && (
                  <span className="rounded border border-[var(--ed-border)] bg-[var(--ed-bg)] px-2 py-0.5 text-[var(--ed-text-secondary)]">
                    {subject.credits} Credits
                  </span>
                )}
                {subject.lecture_hours != null && (
                  <span className="text-[var(--ed-text-muted)]">
                    L-T-P: {subject.lecture_hours}-{subject.tutorial_hours ?? 0}-{subject.practical_hours ?? 0}
                  </span>
                )}
              </div>
              <h1 className="mt-2.5 text-2xl font-bold text-[var(--ed-text)]">{subject.name}</h1>
              <p className="mt-2 text-[14.5px] text-[var(--ed-text-secondary)]">{subject.overview}</p>
            </div>

            <div className="min-w-[180px] rounded-[8px] border border-[var(--ed-border)] bg-[var(--ed-bg)] p-4 font-mono">
              <div className="text-[10.5px] font-bold text-[var(--ed-text-muted)]">PRACTICE PROGRESS</div>
              <div className="mt-1 text-2xl font-bold text-[var(--ed-green)] tabular-nums">{progress.completionPct}%</div>
              <div className="text-[11px] text-[var(--ed-text-secondary)]">
                {progress.topicsCompleted}/{progress.topicsTotal} topics done
              </div>
              <div className="mt-2 h-2 overflow-hidden rounded-full bg-[var(--ed-border)]">
                <div className="h-full bg-[var(--ed-green)]" style={{ width: `${progress.completionPct}%` }} />
              </div>
            </div>
          </div>

          {(subject.objectives.length > 0 || subject.courseOutcomes.length > 0) && (
            <div className="mt-5 grid grid-cols-1 gap-4 border-t border-[var(--ed-border)] pt-4 md:grid-cols-2">
              {subject.objectives.length > 0 && (
                <div>
                  <div className="ed-eyebrow text-[var(--ed-green)]">COURSE OBJECTIVES</div>
                  <ul className="mt-2 list-disc pl-5 text-[13.5px] text-[var(--ed-text-secondary)]">
                    {subject.objectives.map((o, i) => <li key={i}>{o}</li>)}
                  </ul>
                </div>
              )}
              {subject.courseOutcomes.length > 0 && (
                <div>
                  <div className="ed-eyebrow text-[var(--ed-green)]">COURSE OUTCOMES</div>
                  <ul className="mt-2 list-disc pl-5 text-[13.5px] text-[var(--ed-text-secondary)]">
                    {subject.courseOutcomes.map((o, i) => <li key={i}>{typeof o === 'string' ? o : `${o.code}: ${o.statement}`}</li>)}
                  </ul>
                </div>
              )}
            </div>
          )}
        </section>

        {/* Empty Syllabus Notice for Official Pending Regulations */}
        {units.length === 0 ? (
          <div className="ed-card p-6">
            <div className="flex items-start gap-3">
              <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-500" />
              <div>
                <h2 className="font-bold text-[var(--ed-text)]">Detailed Units Pending Official PDF Import</h2>
                <p className="mt-1 text-[14px] text-[var(--ed-text-secondary)]">
                  No syllabus units are fabricated for this official record. To protect accuracy, unit-by-unit topics, L-T-P hours, COs, and textbooks are populated only after authorized ITER/SOA PDF ingestion.
                </p>
                {subject.source_url && (
                  <a
                    href={subject.source_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-3 inline-flex items-center gap-1.5 font-mono text-[12px] font-bold text-[var(--ed-green)] hover:underline"
                  >
                    <span>View Official Source Listing</span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                )}
              </div>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Left: Unit -> Chapter -> Topic Tree */}
            <aside className="ed-card p-4 self-start lg:col-span-4 space-y-4">
              <div className="flex items-center gap-2 font-mono text-[12px] font-bold text-[var(--ed-text)]">
                <Layers className="h-4 w-4 text-[var(--ed-green)]" />
                <span>SYLLABUS HIERARCHY</span>
              </div>
              {units.map((u) => (
                <div key={u.id} className="space-y-2">
                  <div className="rounded bg-[var(--ed-bg)] px-2.5 py-1.5 font-mono text-[11px] font-bold text-[var(--ed-green)]">
                    Unit {u.unit_number}: {u.title}
                  </div>
                  {u.chapters.map((ch) => (
                    <div key={ch.id} className="pl-2 space-y-1">
                      <div className="text-[12px] font-semibold text-[var(--ed-text-muted)]">
                        Ch {ch.chapter_number}. {ch.title}
                      </div>
                      {ch.topics.map((t) => {
                        const active = activeTopic?.id === t.id;
                        return (
                          <button
                            key={t.id}
                            type="button"
                            onClick={() => { setActiveTopicId(t.id); setQuizAnswers({}); }}
                            className={`flex w-full cursor-pointer items-center justify-between gap-2 rounded-[6px] px-2.5 py-2 text-left text-[13px] transition-colors ${
                              active ? 'bg-[var(--ed-green-soft)] font-semibold text-[var(--ed-green)]' : 'text-[var(--ed-text-secondary)] hover:bg-[var(--ed-hover)]'
                            }`}
                          >
                            <span className="truncate">{t.title}</span>
                            {t.isCompleted && <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[var(--ed-green)]" />}
                          </button>
                        );
                      })}
                    </div>
                  ))}
                </div>
              ))}
            </aside>

            {/* Right: Topic Content, Materials, Coding Links, Quiz */}
            <div className="lg:col-span-8 space-y-5">
              {activeTopic && (
                <article className="ed-card p-6 space-y-5">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="ed-eyebrow text-[var(--ed-green)]">
                        TOPIC • {activeTopic.estimatedReadMinutes || 10} MIN READ
                      </div>
                      <h2 className="mt-1 text-2xl font-bold text-[var(--ed-text)]">{activeTopic.title}</h2>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => handleBookmark('TOPIC', activeTopic.id, activeTopic.title, subject.code)}
                        className="inline-flex cursor-pointer items-center gap-1 rounded-[6px] border border-[var(--ed-border)] px-3 py-1.5 font-mono text-[11.5px] font-bold text-[var(--ed-text-secondary)] hover:border-[var(--ed-green)]"
                      >
                        <Bookmark className="h-3.5 w-3.5" />
                        <span>Bookmark</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleToggleTopicDone(activeTopic)}
                        className={`inline-flex cursor-pointer items-center gap-1.5 rounded-[6px] px-3 py-1.5 font-mono text-[11.5px] font-bold ${
                          activeTopic.isCompleted
                            ? 'border border-[var(--ed-green)] bg-[var(--ed-green-soft)] text-[var(--ed-green)]'
                            : 'bg-[var(--ed-green)] text-white hover:bg-[var(--ed-green-hover)]'
                        }`}
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        <span>{activeTopic.isCompleted ? 'Completed' : 'Mark Complete'}</span>
                      </button>
                    </div>
                  </div>

                  {activeTopic.keyTakeaways.length > 0 && (
                    <div className="rounded-[8px] border border-[var(--ed-green-border)] bg-[var(--ed-green-soft)] p-4">
                      <div className="ed-eyebrow text-[var(--ed-green)]">KEY TAKEAWAYS</div>
                      <ul className="mt-2 space-y-1 text-[14px] text-[var(--ed-text)]">
                        {activeTopic.keyTakeaways.map((kt, i) => <li key={i}>• {kt}</li>)}
                      </ul>
                    </div>
                  )}

                  {activeTopic.notesMarkdown && (
                    <div className="whitespace-pre-line text-[15px] leading-relaxed text-[var(--ed-text-secondary)]">
                      {activeTopic.notesMarkdown}
                    </div>
                  )}

                  {activeTopic.codeExample && (
                    <CodeBlock
                      code={activeTopic.codeExample}
                      language="text"
                      title={activeTopic.codeTitle || 'Worked Example'}
                      output={activeTopic.codeOutput}
                      onCopy={() => onToast('Code copied to clipboard')}
                    />
                  )}

                  {activeTopic.vivaQuestions.length > 0 && (
                    <div className="rounded-[8px] border border-[var(--ed-border)] bg-[var(--ed-bg)] p-4">
                      <div className="flex items-center gap-2 font-mono text-[11.5px] font-bold text-[var(--ed-text)]">
                        <HelpCircle className="h-4 w-4 text-[var(--ed-green)]" />
                        <span>VIVA &amp; EXAM QUESTIONS</span>
                      </div>
                      <ul className="mt-2 space-y-1.5 text-[13.5px] text-[var(--ed-text-secondary)]">
                        {activeTopic.vivaQuestions.map((vq, idx) => (
                          <li key={idx}><strong className="font-mono text-[var(--ed-green)]">Q{idx + 1}.</strong> {vq}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {activeTopic.quiz.length > 0 && (
                    <div className="rounded-[8px] border border-[var(--ed-border)] bg-[var(--ed-bg)] p-4">
                      <div className="ed-eyebrow text-[var(--ed-green)]">QUICK CHECKPOINT QUIZ</div>
                      <div className="mt-3 space-y-3">
                        {activeTopic.quiz.map((qItem, qIdx) => {
                          const chosen = quizAnswers[qIdx];
                          return (
                            <div key={qIdx} className="text-[13.5px]">
                              <div className="font-semibold text-[var(--ed-text)]">{qIdx + 1}. {qItem.q}</div>
                              <div className="mt-2 grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                                {qItem.options.map((opt, optIdx) => {
                                  let cls = 'border-[var(--ed-border)] bg-[var(--ed-surface)] text-[var(--ed-text-secondary)]';
                                  if (chosen !== undefined) {
                                    if (optIdx === qItem.answerIndex) cls = 'border-[var(--ed-green)] bg-[var(--ed-green-soft)] font-semibold text-[var(--ed-green)]';
                                    else if (chosen === optIdx) cls = 'border-rose-500 bg-rose-500/10 text-rose-500';
                                  }
                                  return (
                                    <button
                                      key={`${qIdx}-${optIdx}`}
                                      type="button"
                                      onClick={() => setQuizAnswers((p) => ({ ...p, [qIdx]: optIdx }))}
                                      className={`cursor-pointer rounded-[6px] border px-3 py-1.5 text-left text-[12.5px] ${cls}`}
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
                  )}

                  {/* Cross-module links */}
                  <div className="flex flex-wrap gap-2 border-t border-[var(--ed-border)] pt-4">
                    {activeTopic.linkedDocSlug && (
                      <button
                        type="button"
                        onClick={() => onOpenDoc(activeTopic.linkedDocSlug)}
                        className="inline-flex cursor-pointer items-center gap-1.5 rounded-[6px] border border-[var(--ed-border)] bg-[var(--ed-bg)] px-3 py-1.5 font-mono text-[12px] font-bold hover:border-[var(--ed-green)]"
                      >
                        <BookOpen className="h-3.5 w-3.5 text-[var(--ed-green)]" />
                        <span>Open Related Tech Doc</span>
                      </button>
                    )}
                    {activeTopic.linkedProblemSlug && (
                      <button
                        type="button"
                        onClick={() => onOpenProblem(activeTopic.linkedProblemSlug)}
                        className="inline-flex cursor-pointer items-center gap-1.5 rounded-[6px] border border-[var(--ed-border)] bg-[var(--ed-bg)] px-3 py-1.5 font-mono text-[12px] font-bold hover:border-[var(--ed-green)]"
                      >
                        <Code2 className="h-3.5 w-3.5 text-[var(--ed-green)]" />
                        <span>Solve Linked Problem</span>
                      </button>
                    )}
                    {activeTopic.linkedInterviewTopic && (
                      <button
                        type="button"
                        onClick={() => onOpenInterviewTopic(activeTopic.linkedInterviewTopic)}
                        className="inline-flex cursor-pointer items-center gap-1.5 rounded-[6px] border border-[var(--ed-border)] bg-[var(--ed-bg)] px-3 py-1.5 font-mono text-[12px] font-bold hover:border-[var(--ed-green)]"
                      >
                        <span>{activeTopic.linkedInterviewTopic} Interview Qs</span>
                      </button>
                    )}
                  </div>
                </article>
              )}

              {/* Subject Study Materials (Notes, PDFs, Videos, PYQs, Assignments) */}
              <section className="ed-card p-6">
                <div className="ed-eyebrow text-[var(--ed-green)]">STUDY MATERIALS &amp; PDFs ({materials.length})</div>
                <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-2">
                  {materials.slice(0, 12).map((m) => (
                    <div key={m.id} className="rounded-[8px] border border-[var(--ed-border)] bg-[var(--ed-bg)] p-3.5">
                      <div className="flex items-center justify-between gap-2 font-mono text-[10.5px]">
                        <span className="rounded bg-[var(--ed-green-soft)] px-2 py-0.5 font-bold text-[var(--ed-green)]">{m.category_label}</span>
                        <span className="text-[var(--ed-text-muted)]">{m.size_label || m.verification_status}</span>
                      </div>
                      <div className="mt-2 flex items-start gap-2 font-semibold text-[13.5px] text-[var(--ed-text)]">
                        <FileText className="mt-0.5 h-4 w-4 shrink-0 text-[var(--ed-green)]" />
                        <span>{m.title}</span>
                      </div>
                      {m.description && <p className="mt-1 text-[12.5px] text-[var(--ed-text-secondary)]">{m.description}</p>}
                      <div className="mt-2 flex items-center justify-between text-[11px] font-mono text-[var(--ed-text-muted)]">
                        <span>{m.source_attribution}</span>
                        {m.external_url && (
                          <a href={m.external_url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 font-bold text-[var(--ed-green)] hover:underline">
                            <span>Open</span>
                            <ExternalLink className="h-3 w-3" />
                          </a>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </section>

              {/* Canonical Tech Docs Mapped to This Subject (Zero Duplication!) */}
              {(canonicalTechDocs.length > 0 || externalResources.length > 0) && (
                <section className="ed-card p-6 space-y-4">
                  {canonicalTechDocs.length > 0 && (
                    <div>
                      <div className="ed-eyebrow text-[var(--ed-green)]">CONNECTED CANONICAL TECH DOCS ({canonicalTechDocs.length})</div>
                      <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                        {canonicalTechDocs.map((doc) => (
                          <button
                            key={doc.slug}
                            type="button"
                            onClick={() => onOpenDoc(doc.technology_slug, doc.slug)}
                            className="flex cursor-pointer items-center justify-between gap-2 rounded-[6px] border border-[var(--ed-border)] bg-[var(--ed-bg)] px-3.5 py-2.5 text-left hover:border-[var(--ed-green)]"
                          >
                            <div className="min-w-0">
                              <div className="truncate text-[13.5px] font-semibold text-[var(--ed-text)]">{doc.title}</div>
                              <div className="font-mono text-[10.5px] text-[var(--ed-text-muted)]">{doc.technology_name} • {doc.estimated_minutes} min</div>
                            </div>
                            <span className="shrink-0 font-mono text-[10.5px] font-bold text-[var(--ed-green)]">{doc.level}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                  {externalResources.length > 0 && (
                    <div className="border-t border-[var(--ed-border)] pt-3">
                      <div className="font-mono text-[10.5px] font-bold text-[var(--ed-text-muted)]">VERIFIED EXTERNAL REFERENCES</div>
                      <div className="mt-2 flex flex-wrap gap-2">
                        {externalResources.map((er) => (
                          <a
                            key={er.id}
                            href={er.canonical_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 rounded border border-[var(--ed-border)] bg-[var(--ed-bg)] px-2.5 py-1 text-[11.5px] text-[var(--ed-text-secondary)] hover:border-[var(--ed-green)] hover:text-[var(--ed-green)]"
                          >
                            <span>{er.title}</span>
                            <ExternalLink className="h-3 w-3" />
                          </a>
                        ))}
                      </div>
                    </div>
                  )}
                </section>
              )}

              {/* Linked Coding Problems */}
              {relatedProblems.length > 0 && (
                <section className="ed-card p-6">
                  <div className="ed-eyebrow text-[var(--ed-green)]">RELATED CODING PROBLEMS ({relatedProblems.length})</div>
                  <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {relatedProblems.map((p) => (
                      <button
                        key={p.slug}
                        type="button"
                        onClick={() => onOpenProblem(p.slug)}
                        className="flex cursor-pointer items-center justify-between rounded-[6px] border border-[var(--ed-border)] bg-[var(--ed-bg)] px-3.5 py-2.5 text-left hover:border-[var(--ed-green)]"
                      >
                        <div>
                          <div className="text-[13.5px] font-semibold text-[var(--ed-text)]">{p.title}</div>
                          <div className="font-mono text-[11px] text-[var(--ed-text-muted)]">{p.topic_label}</div>
                        </div>
                        <span className="font-mono text-[11px] font-bold text-[var(--ed-green)]">{p.difficulty}</span>
                      </button>
                    ))}
                  </div>
                </section>
              )}
            </div>
          </div>
        )}
      </div>
    );
  }

  // Dynamic Semester-Wise Subject Grid (zero hardcoded subjects or semesters!)
  return (
    <div className="mx-auto max-w-[1440px] px-4 py-6 sm:px-6 space-y-6">
      <section className="ed-card p-6">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
          <div>
            <div className="ed-eyebrow text-[var(--ed-green)]">MODULE 1 // ACADEMIC MATERIALS (ITER, SOA UNIVERSITY)</div>
            <h1 className="mt-1.5 text-2xl font-bold text-[var(--ed-text)] sm:text-3xl">
              Semester-Wise Subjects &amp; Syllabus Explorer
            </h1>
            <p className="mt-1.5 text-[14px] text-[var(--ed-text-secondary)]">
              Loaded dynamically from the academic database by program, regulation cohort, and semester.
            </p>
          </div>
          <button
            type="button"
            onClick={handleSaveProfileSemester}
            className="cursor-pointer rounded-[6px] border border-[var(--ed-green)] bg-[var(--ed-green-soft)] px-3.5 py-2 font-mono text-[12px] font-bold text-[var(--ed-green)] hover:bg-[var(--ed-green)] hover:text-white"
          >
            Set Sem {selectedSem} as My Default
          </button>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-3 border-t border-[var(--ed-border)] pt-4 md:grid-cols-12">
          <div className="md:col-span-4">
            <label className="block font-mono text-[10.5px] font-bold text-[var(--ed-text-muted)]">PROGRAM / BRANCH</label>
            <select
              value={programId}
              onChange={(e) => handleProgramChange(e.target.value)}
              className="mt-1 h-9 w-full rounded-[6px] border border-[var(--ed-border)] bg-[var(--ed-bg)] px-3 text-[13px] font-medium text-[var(--ed-text)] outline-none focus:border-[var(--ed-green)]"
            >
              {programs.map((p) => (
                <option key={p.id} value={p.id}>{p.degree} — {p.name}</option>
              ))}
            </select>
          </div>

          <div className="md:col-span-8">
            <label className="block font-mono text-[10.5px] font-bold text-[var(--ed-text-muted)]">ACADEMIC REGULATION / CURRICULUM COHORT</label>
            <select
              value={regulationId}
              onChange={(e) => { setRegulationId(e.target.value); setActiveSubjectDetail(null); }}
              className="mt-1 h-9 w-full rounded-[6px] border border-[var(--ed-border)] bg-[var(--ed-bg)] px-3 text-[13px] font-medium text-[var(--ed-text)] outline-none focus:border-[var(--ed-green)]"
            >
              {regsForProgram.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.label} [{r.verification_status}]
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Dynamic Semester Selector Pills */}
        <div className="mt-4 flex flex-wrap gap-2">
          {semesters.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setSelectedSem(s.semester_number)}
              className={`cursor-pointer rounded-[6px] px-3.5 py-1.5 font-mono text-[12px] font-bold transition-colors ${
                selectedSem === s.semester_number
                  ? 'bg-[var(--ed-green)] text-white'
                  : 'border border-[var(--ed-border)] bg-[var(--ed-bg)] text-[var(--ed-text-secondary)] hover:border-[var(--ed-green)]'
              }`}
            >
              Sem {s.semester_number} ({s.subject_count})
            </button>
          ))}
        </div>

        {currentReg && currentReg.verification_status !== 'VERIFIED_OFFICIAL' && (
          <div className="mt-4 flex items-start gap-2.5 rounded-[8px] border border-amber-500/35 bg-amber-500/10 p-3 text-[12.5px] text-[var(--ed-text)]">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" />
            <div>
              <strong>Transparency Notice:</strong> {currentReg.notes || 'Official SOA Box PDFs are preview-only (canDownload=false). Missing unit syllabi are never invented.'}
              {currentReg.curriculum_url && (
                <a href={currentReg.curriculum_url} target="_blank" rel="noopener noreferrer" className="ml-2 inline-flex items-center gap-1 font-mono font-bold text-[var(--ed-green)] hover:underline">
                  Official Source <ExternalLink className="h-3 w-3" />
                </a>
              )}
            </div>
          </div>
        )}
      </section>

      {error && <div className="ed-card border-rose-500/40 bg-rose-500/10 p-4 text-sm text-rose-500">{error}</div>}

      {subjects.length === 0 ? (
        <div className="ed-card p-10 text-center">
          <div className="font-mono text-sm font-bold text-[var(--ed-text)]">No subjects ingested yet for Semester {selectedSem} under this regulation.</div>
          <p className="mt-2 text-[13.5px] text-[var(--ed-text-secondary)]">
            Switch to <strong>CampusStack Study Reference</strong> for study notes or <strong>Legacy Online Video Lectures Index</strong> for verified official legacy course codes (Semesters 4, 6, 8).
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {subjects.map((sub) => {
            const badge = STATUS_BADGE[sub.verification_status] || STATUS_BADGE.UNCERTAIN_REGULATION_VERSION;
            return (
              <button
                key={sub.id}
                type="button"
                onClick={() => openSubject(sub.id)}
                className="ed-card-hover flex cursor-pointer flex-col justify-between p-5 text-left"
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[10.5px] font-bold">
                    <span className="rounded bg-[var(--ed-green-soft)] px-2 py-0.5 text-[var(--ed-green)]">{sub.code}</span>
                    <span className={`rounded border px-1.5 py-0.5 ${badge.cls}`}>
                      {sub.credits != null ? `${sub.credits} CR` : 'Official Code'}
                    </span>
                  </div>
                  <h2 className="mt-2.5 text-[16.5px] font-bold text-[var(--ed-text)]">{sub.name}</h2>
                  <p className="mt-1.5 line-clamp-2 text-[13px] text-[var(--ed-text-secondary)]">{sub.overview}</p>
                </div>

                <div className="mt-4 space-y-2 border-t border-[var(--ed-border)] pt-3">
                  <div className="flex flex-wrap justify-between gap-2 font-mono text-[11px] text-[var(--ed-text-muted)]">
                    <span>{sub.unit_count} Units • {sub.topic_count} Topics</span>
                    <span>{sub.material_count} Materials • {sub.problem_count} Coding</span>
                  </div>
                  <div className="h-1.5 overflow-hidden rounded-full bg-[var(--ed-border)]">
                    <div className="h-full bg-[var(--ed-green)]" style={{ width: `${sub.completionPct || 0}%` }} />
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
