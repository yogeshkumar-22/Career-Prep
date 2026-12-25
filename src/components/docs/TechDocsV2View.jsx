import React, { useEffect, useState, useCallback } from 'react';
import {
  CheckCircle2,
  Bookmark,
  ChevronLeft,
  ChevronRight,
  AlertTriangle,
  Code2,
  BookOpen,
  Clock,
} from 'lucide-react';
import { apiFetch } from '../../api/client';
import { TECH_DOCS_DATA } from '../../data/docsAndInterviewData';
import { PYTHON_TUTORIAL_SECTIONS } from '../../data/pythonTutorialData';
import { SYSTEMS_LANGUAGE_TUTORIALS } from '../../data/langTutorialsSystems';
import { WEB_DATA_LANGUAGE_TUTORIALS } from '../../data/langTutorialsWebData';
import CodeBlock from '../common/CodeBlock';

const ALL_LANGUAGE_SECTIONS = {
  'lang-python': PYTHON_TUTORIAL_SECTIONS,
  ...SYSTEMS_LANGUAGE_TUTORIALS,
  ...WEB_DATA_LANGUAGE_TUTORIALS,
};

const ALL_TUTORIAL_CHAPTERS = Object.entries(ALL_LANGUAGE_SECTIONS).flatMap(([docId, sections]) =>
  sections.flatMap((sec) =>
    sec.chapters.map((ch) => ({ ...ch, docId, sectionTitle: sec.title }))
  )
);

function buildLocalCategories() {
  return TECH_DOCS_DATA.map((d) => ({
    slug: d.id,
    category: d.name,
    topic_count: ALL_LANGUAGE_SECTIONS[d.id]
      ? ALL_LANGUAGE_SECTIONS[d.id].reduce((sum, s) => sum + s.chapters.length, 0)
      : 3,
    completedCount: 0,
  }));
}

function buildLocalTechTree(slug) {
  const doc = TECH_DOCS_DATA.find((d) => d.id === slug) || TECH_DOCS_DATA[0];
  const sections = ALL_LANGUAGE_SECTIONS[doc.id];
  if (sections) {
    const total = sections.reduce((sum, s) => sum + s.chapters.length, 0);
    return {
      technology: { id: doc.id, name: doc.name, badge: `${sections.length}-SECTION TUTORIAL` },
      totalTopics: total,
      learningPaths: [
        {
          id: `${doc.id}-path`,
          title: `${doc.name} (Section by Section)`,
          modules: [
            {
              id: `${doc.id}-mod`,
              chapters: sections.map((sec) => ({
                id: sec.id,
                title: sec.title,
                topics: sec.chapters.map((ch) => ({
                  id: ch.slug,
                  slug: ch.slug,
                  title: ch.title,
                  isCompleted: false,
                })),
              })),
            },
          ],
        },
      ],
    };
  }
  const levels = ['Beginner', 'Intermediate', 'Expert'];
  return {
    technology: { id: doc.id, name: doc.name, badge: doc.badge },
    totalTopics: levels.length,
    learningPaths: [
      {
        id: `${doc.id}-path`,
        title: `${doc.name} Mastery Track`,
        modules: [
          {
            id: `${doc.id}-mod`,
            chapters: [
              {
                id: `${doc.id}-ch`,
                title: doc.category,
                topics: levels.map((lvl) => ({
                  id: `${doc.id}--${lvl}`,
                  slug: `${doc.id}--${lvl}`,
                  title: `${lvl}: ${doc.levels[lvl]?.title || lvl}`,
                  isCompleted: false,
                })),
              },
            ],
          },
        ],
      },
    ],
  };
}

function buildLocalTopicData(topicSlug) {
  const ch = ALL_TUTORIAL_CHAPTERS.find((c) => c.slug === topicSlug);
  if (ch) {
    const doc = TECH_DOCS_DATA.find((d) => d.id === ch.docId);
    const codeLang = ch.docId.replace('lang-', '').replace('tech-', '');
    return {
      topic: {
        id: ch.slug,
        slug: ch.slug,
        technologySlug: ch.docId,
        technologyName: doc?.name || ch.docId,
        pathTitle: `${doc?.name || ''} Tutorial`,
        chapterTitle: ch.sectionTitle,
        title: ch.title,
        level: ch.level,
        explanationMd: ch.explanationMd,
        subtopics: ch.subtopics || [],
        syntaxBlock: ch.syntaxBlock,
        codeExample: ch.codeExample,
        expectedOutput: ch.expectedOutput,
        codeLanguage: codeLang,
        stepByStep: ch.stepByStep || [],
        practicalExample: ch.practicalExample,
        isCompleted: false,
      },
    };
  }
  const [docId, lvl = 'Beginner'] = String(topicSlug || '').split('--');
  const doc = TECH_DOCS_DATA.find((d) => d.id === docId) || TECH_DOCS_DATA[0];
  const content = doc.levels[lvl] || doc.levels.Beginner;
  return {
    topic: {
      id: topicSlug,
      slug: topicSlug,
      technologySlug: doc.id,
      technologyName: doc.name,
      pathTitle: `${doc.name} Track`,
      chapterTitle: doc.category,
      title: content.title,
      level: lvl,
      explanationMd: content.overview,
      subtopics: content.points || [],
      codeExample: content.code,
      expectedOutput: content.output,
      codeLanguage: doc.id.replace('lang-', '').replace('tech-', ''),
      practicalExample: content.pitfall,
      isCompleted: false,
    },
  };
}

export default function TechDocsV2View({
  user,
  initialTechSlug = 'lang-python',
  initialTopicSlug = null,
  onOpenProblem,
  onRequireAuth,
  onToast,
}) {
  const [categories, setCategories] = useState([]);
  const [lastVisited, setLastVisited] = useState(null);
  const [activeTechSlug, setActiveTechSlug] = useState(initialTechSlug || 'lang-python');
  const [techTree, setTechTree] = useState(null);
  const [topicData, setTopicData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadCategories = useCallback(async () => {
    try {
      const res = await apiFetch('/tech-docs/categories');
      setCategories(res.categories || buildLocalCategories());
      setLastVisited(res.lastVisited || null);
    } catch {
      setCategories(buildLocalCategories());
      setLastVisited(null);
    }
  }, []);

  const openTopic = useCallback(async (slug) => {
    try {
      setError(null);
      const data = await apiFetch(`/tech-docs/topics/${encodeURIComponent(slug)}`);
      setTopicData(data);
    } catch {
      setTopicData(buildLocalTopicData(slug));
    }
  }, []);

  const loadTechTree = useCallback(async (slug, desiredTopicSlug = null) => {
    try {
      setError(null);
      const tree = await apiFetch(`/tech-docs/technologies/${encodeURIComponent(slug)}`);
      setTechTree(tree);
      const allTopics = (tree.learningPaths || []).flatMap((lp) =>
        lp.modules.flatMap((m) => m.chapters.flatMap((c) => c.topics))
      );
      const pick = desiredTopicSlug || allTopics[0]?.slug;
      if (pick) await openTopic(pick);
      else setTopicData(null);
    } catch {
      const localTree = buildLocalTechTree(slug);
      setTechTree(localTree);
      const firstSlug = desiredTopicSlug || localTree.learningPaths[0].modules[0].chapters[0].topics[0].slug;
      setTopicData(buildLocalTopicData(firstSlug));
    }
  }, [openTopic]);

  useEffect(() => {
    (async () => {
      try {
        setLoading(true);
        await loadCategories();
        await loadTechTree(initialTechSlug || 'lang-python', initialTopicSlug);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    })();
  }, [initialTechSlug, initialTopicSlug, loadCategories, loadTechTree]);

  const handleSelectTech = (slug) => {
    setActiveTechSlug(slug);
    loadTechTree(slug);
  };

  const handleToggleComplete = async () => {
    if (!topicData?.topic) return;
    if (!user) { onRequireAuth(); return; }
    try {
      const next = !topicData.topic.isCompleted;
      await apiFetch(`/tech-docs/topics/${encodeURIComponent(topicData.topic.slug)}/progress`, {
        method: 'PUT',
        body: { isCompleted: next },
      });
      setTopicData((prev) => ({ ...prev, topic: { ...prev.topic, isCompleted: next } }));
      onToast(next ? 'Topic marked complete' : 'Topic marked incomplete');
      loadCategories();
      loadTechTree(activeTechSlug, topicData.topic.slug);
    } catch (err) {
      onToast(err.message);
    }
  };

  const handleBookmark = async () => {
    if (!topicData?.topic) return;
    if (!user) { onRequireAuth(); return; }
    try {
      await apiFetch('/me/bookmarks', {
        method: 'POST',
        body: {
          bookmarkType: 'TECH_DOC',
          targetId: topicData.topic.slug,
          title: `${topicData.topic.technologyName}: ${topicData.topic.title}`,
          meta: topicData.topic.level,
          route: { portal: 'docs', techSlug: topicData.topic.technologySlug, docTopicSlug: topicData.topic.slug },
        },
      });
      onToast('Documentation topic bookmarked');
    } catch (err) {
      onToast(err.message);
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-[1400px] px-4 py-8 sm:px-6 space-y-5" aria-busy="true">
        <div className="ed-card p-5 space-y-3">
          <div className="ed-skeleton h-3.5 w-48" />
          <div className="ed-skeleton h-7 w-80 max-w-full" />
          <div className="flex gap-2">
            <div className="ed-skeleton h-7 w-24 rounded-full" />
            <div className="ed-skeleton h-7 w-24 rounded-full" />
            <div className="ed-skeleton h-7 w-24 rounded-full" />
          </div>
        </div>
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="ed-card p-4 space-y-2.5 lg:col-span-3">
            <div className="ed-skeleton h-4 w-28" />
            <div className="ed-skeleton h-8 w-full" />
            <div className="ed-skeleton h-8 w-full" />
            <div className="ed-skeleton h-8 w-full" />
          </div>
          <div className="ed-card p-6 space-y-4 lg:col-span-9">
            <div className="ed-skeleton h-7 w-64 max-w-full" />
            <div className="ed-skeleton h-4 w-full" />
            <div className="ed-skeleton h-4 w-5/6" />
            <div className="ed-skeleton h-36 w-full" />
          </div>
        </div>
      </div>
    );
  }

  const topic = topicData?.topic;

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-6 sm:px-6 space-y-5">
      <section className="ed-card p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="ed-eyebrow text-[var(--ed-green)]">MODULE 2 // TECH DOCS — LEARNING FROM SCRATCH ({categories.length} CATEGORIES)</div>
            <h1 className="mt-1 text-2xl font-bold text-[var(--ed-text)]">Programming &amp; Computer Science Documentation</h1>
          </div>
          {lastVisited && (
            <button
              type="button"
              onClick={() => {
                setActiveTechSlug(lastVisited.technology_id);
                loadTechTree(lastVisited.technology_id, lastVisited.slug);
              }}
              className="inline-flex cursor-pointer items-center gap-2 rounded-[6px] border border-[var(--ed-green-border)] bg-[var(--ed-green-soft)] px-3 py-1.5 font-mono text-[11.5px] font-bold text-[var(--ed-green)]"
            >
              <Clock className="h-3.5 w-3.5" />
              <span>Resume: {lastVisited.title}</span>
            </button>
          )}
        </div>

        <div className="mt-4 flex flex-wrap gap-1.5">
          {categories.map((cat) => (
            <button
              key={cat.slug}
              type="button"
              onClick={() => handleSelectTech(cat.slug)}
              className={`cursor-pointer rounded-full px-3 py-1 font-mono text-[11.5px] font-bold transition-colors ${
                activeTechSlug === cat.slug
                  ? 'bg-[var(--ed-green)] text-white'
                  : 'border border-[var(--ed-border)] bg-[var(--ed-bg)] text-[var(--ed-text-secondary)] hover:border-[var(--ed-green)]'
              }`}
            >
              {cat.category} {cat.completedCount > 0 ? `(${cat.completedCount}/${cat.topic_count})` : ''}
            </button>
          ))}
        </div>
      </section>

      {error && <div className="ed-card border-rose-500/40 bg-rose-500/10 p-4 text-sm text-rose-500">{error}</div>}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: Technology -> Path -> Module -> Chapter -> Topic */}
        <aside className="ed-card p-4 self-start lg:col-span-3 max-h-[780px] overflow-y-auto space-y-4">
          {techTree && (
            <>
              <div>
                <div className="font-mono text-[10.5px] font-bold text-[var(--ed-green)]">{techTree.technology.badge}</div>
                <div className="text-[16px] font-bold text-[var(--ed-text)]">{techTree.technology.name}</div>
                <div className="mt-1 text-[12px] text-[var(--ed-text-muted)]">{techTree.totalTopics} topics</div>
              </div>
              {techTree.learningPaths.map((lp) => (
                <div key={lp.id} className="space-y-2 border-t border-[var(--ed-border)] pt-3">
                  <div className="text-[13px] font-bold text-[var(--ed-text)]">{lp.title}</div>
                  {lp.modules.map((m) => (
                    <div key={m.id} className="space-y-1.5">
                      {m.chapters.map((ch) => (
                        <div key={ch.id} className="space-y-1">
                          <div className="font-mono text-[10.5px] font-bold text-[var(--ed-text-muted)] uppercase">{ch.title}</div>
                          {ch.topics.map((t) => {
                            const active = topic?.slug === t.slug;
                            return (
                              <button
                                key={t.id}
                                type="button"
                                onClick={() => openTopic(t.slug)}
                                className={`flex w-full cursor-pointer items-center justify-between gap-2 rounded-[5px] px-2.5 py-1.5 text-left text-[12.5px] ${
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
                </div>
              ))}
            </>
          )}
        </aside>

        {/* Center/Right: Documentation Reader */}
        <article className="ed-card p-6 sm:p-8 lg:col-span-9 space-y-6">
          {!topic ? (
            <div className="py-12 text-center text-sm text-[var(--ed-text-muted)]">Select a topic from the left sidebar to start learning.</div>
          ) : (
            <>
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[var(--ed-border)] pb-4">
                <div>
                  <div className="font-mono text-[11px] font-bold text-[var(--ed-text-muted)]">
                    {topic.technologyName} / {topic.pathTitle} / {topic.chapterTitle}
                  </div>
                  <h2 className="mt-1.5 text-2xl font-bold text-[var(--ed-text)] sm:text-3xl">{topic.title}</h2>
                  <span className="mt-2 inline-block rounded bg-[var(--ed-green-soft)] px-2 py-0.5 font-mono text-[11px] font-bold text-[var(--ed-green)]">
                    {topic.level}
                  </span>
                </div>

                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={handleBookmark}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-[6px] border border-[var(--ed-border)] px-3 py-1.5 font-mono text-[12px] font-bold text-[var(--ed-text-secondary)] hover:border-[var(--ed-green)]"
                  >
                    <Bookmark className="h-3.5 w-3.5 text-[var(--ed-green)]" />
                    <span>Bookmark</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleToggleComplete}
                    className={`inline-flex cursor-pointer items-center gap-1.5 rounded-[6px] px-3 py-1.5 font-mono text-[12px] font-bold ${
                      topic.isCompleted
                        ? 'border border-[var(--ed-green)] bg-[var(--ed-green-soft)] text-[var(--ed-green)]'
                        : 'bg-[var(--ed-green)] text-white hover:bg-[var(--ed-green-hover)]'
                    }`}
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    <span>{topic.isCompleted ? 'Completed' : 'Mark Complete'}</span>
                  </button>
                </div>
              </div>

              <div className="ed-prose text-[15px] leading-[1.7] text-[var(--ed-text-secondary)] whitespace-pre-line">
                {topic.explanationMd}
              </div>

              {topic.subtopics?.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {topic.subtopics.map((st, idx) => (
                    <span key={idx} className="rounded-full border border-[var(--ed-border)] bg-[var(--ed-bg)] px-3 py-1 font-mono text-[11px] text-[var(--ed-text-secondary)]">
                      {st}
                    </span>
                  ))}
                </div>
              )}

              {topic.syntaxBlock && (
                <CodeBlock code={topic.syntaxBlock} language={topic.codeLanguage || 'text'} title="Syntax Pattern" showLineNumbers={false} onCopy={() => onToast('Syntax copied')} />
              )}

              {topic.codeExample && (
                <CodeBlock code={topic.codeExample} language={topic.codeLanguage || 'text'} title="Worked Code Example" output={topic.expectedOutput} onCopy={() => onToast('Code copied')} />
              )}

              {topic.stepByStep?.length > 0 && (
                <div className="rounded-[8px] border border-[var(--ed-border)] bg-[var(--ed-bg)] p-4">
                  <div className="ed-eyebrow text-[var(--ed-green)]">STEP-BY-STEP EXPLANATION</div>
                  <ol className="mt-2.5 list-decimal space-y-1.5 pl-5 text-[14px] text-[var(--ed-text)]">
                    {topic.stepByStep.map((s, i) => <li key={i}>{s}</li>)}
                  </ol>
                </div>
              )}

              {topic.practicalExample && (
                <div className="rounded-[8px] border border-[var(--ed-green-border)] bg-[var(--ed-green-soft)] p-4 text-[14px] text-[var(--ed-text)]">
                  <strong className="font-mono text-[11px] text-[var(--ed-green)] uppercase">Practical Use Case: </strong>
                  {topic.practicalExample}
                </div>
              )}

              {topic.commonMistakes?.length > 0 && (
                <div className="rounded-[8px] border border-amber-500/35 bg-amber-500/10 p-4">
                  <div className="flex items-center gap-1.5 font-mono text-[11.5px] font-bold text-amber-600 dark:text-amber-300">
                    <AlertTriangle className="h-4 w-4" />
                    <span>COMMON MISTAKES &amp; PITFALLS</span>
                  </div>
                  <ul className="mt-2 list-disc space-y-1 pl-5 text-[13.5px] text-[var(--ed-text)]">
                    {topic.commonMistakes.map((m, i) => <li key={i}>{m}</li>)}
                  </ul>
                </div>
              )}

              {topic.interviewQuestions?.length > 0 && (
                <div className="rounded-[8px] border border-[var(--ed-border)] bg-[var(--ed-bg)] p-4">
                  <div className="ed-eyebrow text-[var(--ed-green)]">RELATED INTERVIEW QUESTIONS</div>
                  <ul className="mt-2 space-y-1.5 text-[14px] text-[var(--ed-text-secondary)]">
                    {topic.interviewQuestions.map((iq, i) => <li key={i}>• {iq}</li>)}
                  </ul>
                </div>
              )}

              {topic.relatedProblems?.length > 0 && (
                <div>
                  <div className="ed-eyebrow text-[var(--ed-green)]">PRACTICE CODING PROBLEMS</div>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {topic.relatedProblems.map((p) => (
                      <button
                        key={p.slug}
                        type="button"
                        onClick={() => onOpenProblem(p.slug)}
                        className="inline-flex cursor-pointer items-center gap-2 rounded-[6px] border border-[var(--ed-border)] bg-[var(--ed-bg)] px-3 py-1.5 font-mono text-[12px] font-bold text-[var(--ed-text)] hover:border-[var(--ed-green)]"
                      >
                        <Code2 className="h-3.5 w-3.5 text-[var(--ed-green)]" />
                        <span>{p.title} ({p.difficulty})</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Previous / Next navigation */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--ed-border)] pt-5">
                {topicData.prevTopic ? (
                  <button
                    type="button"
                    onClick={() => openTopic(topicData.prevTopic.slug)}
                    className="inline-flex cursor-pointer items-center gap-2 rounded-[6px] border border-[var(--ed-border)] bg-[var(--ed-bg)] px-4 py-2 font-mono text-[12px] font-bold text-[var(--ed-text)] hover:border-[var(--ed-green)]"
                  >
                    <ChevronLeft className="h-4 w-4" />
                    <span>{topicData.prevTopic.title}</span>
                  </button>
                ) : <div />}

                {topicData.nextTopic && (
                  <button
                    type="button"
                    onClick={() => openTopic(topicData.nextTopic.slug)}
                    className="inline-flex cursor-pointer items-center gap-2 rounded-[6px] bg-[var(--ed-green)] px-4 py-2 font-mono text-[12px] font-bold text-white hover:bg-[var(--ed-green-hover)]"
                  >
                    <span>Next: {topicData.nextTopic.title}</span>
                    <ChevronRight className="h-4 w-4" />
                  </button>
                )}
              </div>

              {topicData.relatedTopics?.length > 0 && (
                <div className="border-t border-[var(--ed-border)] pt-4">
                  <div className="flex items-center gap-1.5 font-mono text-[11px] font-bold text-[var(--ed-text-muted)] uppercase">
                    <BookOpen className="h-3.5 w-3.5" />
                    <span>Related Topics in This Path</span>
                  </div>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {topicData.relatedTopics.map((rt) => (
                      <button
                        key={rt.slug}
                        type="button"
                        onClick={() => openTopic(rt.slug)}
                        className="cursor-pointer rounded border border-[var(--ed-border)] bg-[var(--ed-bg)] px-2.5 py-1 text-[12px] text-[var(--ed-text-secondary)] hover:border-[var(--ed-green)] hover:text-[var(--ed-green)]"
                      >
                        {rt.title}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}
        </article>
      </div>
    </div>
  );
}
