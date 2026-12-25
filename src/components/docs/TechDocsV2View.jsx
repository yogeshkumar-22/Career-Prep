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
  Search,
  ExternalLink,
  GraduationCap,
  ShieldCheck,
  Target,
  Lightbulb,
  ThumbsUp,
  ThumbsDown,
  HelpCircle,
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
  onOpenSubject,
  onRequireAuth,
  onToast,
}) {
  const [categories, setCategories] = useState([]);
  const [totals, setTotals] = useState({ technologies: 0, publishedTopics: 0, verifiedResources: 0 });
  const [lastVisited, setLastVisited] = useState(null);
  const [activeTechSlug, setActiveTechSlug] = useState(initialTechSlug || 'lang-python');
  const [difficultyFilter, setDifficultyFilter] = useState('All');
  const [techTree, setTechTree] = useState(null);
  const [topicData, setTopicData] = useState(null);
  const [activeExIdx, setActiveExIdx] = useState(0);
  const [exerciseAnswers, setExerciseAnswers] = useState({});
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadCategories = useCallback(async () => {
    try {
      const res = await apiFetch('/tech-docs/categories');
      setCategories(res.categories || buildLocalCategories());
      setLastVisited(res.lastVisited || null);
      if (res.totals) setTotals(res.totals);
    } catch {
      const localCats = buildLocalCategories();
      setCategories(localCats);
      setLastVisited(null);
      setTotals({
        technologies: localCats.length,
        publishedTopics: localCats.reduce((sum, c) => sum + c.topic_count, 0),
        verifiedResources: 0,
      });
    }
  }, []);

  const openTopic = useCallback(async (slug) => {
    try {
      setError(null);
      setActiveExIdx(0);
      setExerciseAnswers({});
      setSearchResults(null);
      const data = await apiFetch(`/tech-docs/topics/${encodeURIComponent(slug)}`);
      setTopicData(data);
    } catch (err) {
      if (err.code === 'STATIC_MODE' || !err.status || err.status >= 500) {
        setTopicData(buildLocalTopicData(slug));
      } else {
        setError(err.message);
      }
    }
  }, []);

  const loadTechTree = useCallback(async (slug, desiredTopicSlug = null, diff = difficultyFilter) => {
    try {
      setError(null);
      const qs = diff && diff !== 'All' ? `?difficulty=${encodeURIComponent(diff)}` : '';
      const tree = await apiFetch(`/tech-docs/technologies/${encodeURIComponent(slug)}${qs}`);
      setTechTree(tree);
      const allTopics = (tree.learningPaths || []).flatMap((lp) =>
        lp.modules.flatMap((m) => m.chapters.flatMap((c) => c.topics))
      );
      const pick = desiredTopicSlug || allTopics[0]?.slug;
      if (pick) await openTopic(pick);
      else setTopicData(null);
    } catch (err) {
      if (err.code === 'STATIC_MODE' || !err.status || err.status >= 500) {
        const localTree = buildLocalTechTree(slug);
        setTechTree(localTree);
        const firstSlug = desiredTopicSlug || localTree.learningPaths[0].modules[0].chapters[0].topics[0].slug;
        setTopicData(buildLocalTopicData(firstSlug));
      } else {
        setError(err.message);
      }
    }
  }, [openTopic, difficultyFilter]);

  useEffect(() => {
    (async () => {
      try {
        setLoading(true);
        await loadCategories();
        await loadTechTree(initialTechSlug || 'lang-python', initialTopicSlug, 'All');
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    })();
  }, [initialTechSlug, initialTopicSlug, loadCategories]);

  const handleSelectTech = (slug) => {
    setActiveTechSlug(slug);
    setSearchResults(null);
    loadTechTree(slug, null, difficultyFilter);
  };

  const handleDifficultyChange = (diff) => {
    setDifficultyFilter(diff);
    loadTechTree(activeTechSlug, null, diff);
  };

  const handleSearch = async (e) => {
    e.preventDefault();
    const q = searchQuery.trim();
    if (!q) { setSearchResults(null); return; }
    try {
      const data = await apiFetch(`/tech-docs/search?q=${encodeURIComponent(q)}&difficulty=${encodeURIComponent(difficultyFilter)}&limit=20`);
      setSearchResults(data);
    } catch (err) {
      onToast(err.message);
    }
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
      loadTechTree(activeTechSlug, topicData.topic.slug, difficultyFilter);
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
      setTopicData((prev) => ({ ...prev, topic: { ...prev.topic, isBookmarked: true } }));
      onToast('Documentation topic bookmarked');
    } catch (err) {
      onToast(err.message);
    }
  };

  const jumpToTopic = (techSlug, docSlug) => {
    setActiveTechSlug(techSlug);
    loadTechTree(techSlug, docSlug, 'All');
    setDifficultyFilter('All');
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
  const sc = topic?.structuredContent;
  const examples = topic?.examples || [];
  const activeExample = examples[activeExIdx] || examples[0] || null;

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-6 sm:px-6 space-y-5">
      <section className="ed-card p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="ed-eyebrow text-[var(--ed-green)]">
              TECH DOCS KNOWLEDGE BASE // {totals.technologies} CATEGORIES • {totals.publishedTopics} ORIGINAL TOPICS • {totals.verifiedResources} VERIFIED REFS
            </div>
            <h1 className="mt-1 text-2xl font-bold text-[var(--ed-text)]">Programming &amp; Computer Science Documentation</h1>
          </div>
          {lastVisited && (
            <button
              type="button"
              onClick={() => jumpToTopic(lastVisited.technology_id, lastVisited.slug)}
              className="inline-flex cursor-pointer items-center gap-2 rounded-[6px] border border-[var(--ed-green-border)] bg-[var(--ed-green-soft)] px-3 py-1.5 font-mono text-[11.5px] font-bold text-[var(--ed-green)]"
            >
              <Clock className="h-3.5 w-3.5" />
              <span>Resume: {lastVisited.title}</span>
            </button>
          )}
        </div>

        {/* Search + Difficulty Filter */}
        <form onSubmit={handleSearch} className="flex flex-wrap items-center gap-2">
          <div className="relative min-w-[240px] flex-1">
            <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-[var(--ed-text-muted)]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search technologies, paths, chapters, topics, subtopics..."
              className="h-9 w-full rounded-[6px] border border-[var(--ed-border)] bg-[var(--ed-bg)] pl-9 pr-3 text-[13px] text-[var(--ed-text)] outline-none focus:border-[var(--ed-green)]"
            />
          </div>
          <button type="submit" className="h-9 cursor-pointer rounded-[6px] bg-[var(--ed-green)] px-4 font-mono text-[12px] font-bold text-white hover:bg-[var(--ed-green-hover)]">
            Search
          </button>
          {searchResults && (
            <button type="button" onClick={() => { setSearchQuery(''); setSearchResults(null); }} className="h-9 cursor-pointer rounded-[6px] border border-[var(--ed-border)] px-3 font-mono text-[12px] text-[var(--ed-text-secondary)]">
              Clear
            </button>
          )}
          <div className="flex items-center gap-1 rounded-[6px] border border-[var(--ed-border)] bg-[var(--ed-bg)] p-1">
            {['All', 'Beginner', 'Intermediate', 'Advanced'].map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => handleDifficultyChange(d)}
                className={`cursor-pointer rounded px-2.5 py-1 font-mono text-[11px] font-bold ${
                  difficultyFilter === d ? 'bg-[var(--ed-green)] text-white' : 'text-[var(--ed-text-secondary)] hover:bg-[var(--ed-hover)]'
                }`}
              >
                {d}
              </button>
            ))}
          </div>
        </form>

        {/* Technology Pills */}
        <div className="flex flex-wrap gap-1.5">
          {categories.map((cat) => (
            <button
              key={cat.slug}
              type="button"
              onClick={() => handleSelectTech(cat.slug)}
              className={`cursor-pointer rounded-full px-3 py-1 font-mono text-[11px] font-bold transition-colors ${
                activeTechSlug === cat.slug && !searchResults
                  ? 'bg-[var(--ed-green)] text-white'
                  : 'border border-[var(--ed-border)] bg-[var(--ed-bg)] text-[var(--ed-text-secondary)] hover:border-[var(--ed-green)]'
              }`}
            >
              {cat.category} ({cat.completedCount > 0 ? `${cat.completedCount}/` : ''}{cat.topic_count})
            </button>
          ))}
        </div>
      </section>

      {error && <div className="ed-card border-rose-500/40 bg-rose-500/10 p-4 text-sm text-rose-500">{error}</div>}

      {/* Search Results Drawer */}
      {searchResults ? (
        <section className="ed-card p-6 space-y-4">
          <div className="ed-eyebrow text-[var(--ed-green)]">
            SEARCH RESULTS FOR &ldquo;{searchResults.query}&rdquo; ({searchResults.pagination.total})
          </div>
          {searchResults.items.length === 0 ? (
            <p className="text-sm text-[var(--ed-text-muted)]">No matching published documentation topics found.</p>
          ) : (
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
              {searchResults.items.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => jumpToTopic(item.technology_slug, item.slug)}
                  className="ed-card-hover cursor-pointer p-4 text-left"
                >
                  <div className="flex items-center justify-between font-mono text-[10.5px] font-bold">
                    <span className="text-[var(--ed-green)]">{item.technology_name}</span>
                    <span className="rounded bg-[var(--ed-bg)] px-1.5 py-0.5 text-[var(--ed-text-muted)]">{item.level}</span>
                  </div>
                  <div className="mt-1.5 font-bold text-[14.5px] text-[var(--ed-text)]">{item.title}</div>
                  <div className="mt-1 text-[12px] text-[var(--ed-text-muted)]">{item.path_title} / {item.chapter_title}</div>
                  <div className="mt-2 font-mono text-[10.5px] text-[var(--ed-text-secondary)]">
                    {item.estimated_minutes} min • {item.example_count} examples • {item.resource_count} refs
                  </div>
                </button>
              ))}
            </div>
          )}
        </section>
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Left: Technology -> Path -> Module -> Chapter -> Topic */}
          <aside className="ed-card p-4 self-start lg:col-span-3 max-h-[820px] overflow-y-auto space-y-4">
            {techTree && (
              <>
                <div>
                  <div className="font-mono text-[10.5px] font-bold text-[var(--ed-green)]">{techTree.technology.badge}</div>
                  <div className="text-[16px] font-bold text-[var(--ed-text)]">{techTree.technology.name}</div>
                  <div className="mt-1 text-[12px] text-[var(--ed-text-muted)]">{techTree.totalTopics} topics ({difficultyFilter})</div>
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

          {/* Main 17-Section Canonical Documentation Reader */}
          <article className="ed-card p-6 sm:p-8 lg:col-span-9 space-y-6">
            {!topic ? (
              <div className="py-12 text-center text-sm text-[var(--ed-text-muted)]">Select a topic from the left sidebar (or switch difficulty filter) to start learning.</div>
            ) : (
              <>
                <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[var(--ed-border)] pb-4">
                  <div className="min-w-0 max-w-3xl">
                    <div className="font-mono text-[11px] font-bold text-[var(--ed-text-muted)]">
                      {topic.technologyName} / {topic.pathTitle} / {topic.chapterTitle}
                    </div>
                    <h2 className="mt-1.5 text-2xl font-bold text-[var(--ed-text)] sm:text-3xl">{topic.title}</h2>
                    <div className="mt-2.5 flex flex-wrap items-center gap-2 font-mono text-[11px] font-bold">
                      <span className="rounded bg-[var(--ed-green-soft)] px-2 py-0.5 text-[var(--ed-green)]">{topic.level}</span>
                      <span className="rounded border border-[var(--ed-border)] bg-[var(--ed-bg)] px-2 py-0.5 text-[var(--ed-text-secondary)]">
                        {topic.estimatedMinutes} min read
                      </span>
                      <span className="inline-flex items-center gap-1 rounded border border-[var(--ed-border)] bg-[var(--ed-bg)] px-2 py-0.5 text-[var(--ed-text-secondary)]">
                        <ShieldCheck className="h-3 w-3 text-[var(--ed-green)]" />
                        {topic.originType === 'ORIGINAL_PLATFORM' ? 'Original Content' : topic.originType} • v{topic.versionNumber}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={handleBookmark}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-[6px] border border-[var(--ed-border)] px-3 py-1.5 font-mono text-[12px] font-bold text-[var(--ed-text-secondary)] hover:border-[var(--ed-green)]"
                    >
                      <Bookmark className="h-3.5 w-3.5 text-[var(--ed-green)]" />
                      <span>{topic.isBookmarked ? 'Bookmarked' : 'Bookmark'}</span>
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

                {/* Introduction & Definition */}
                {sc?.introduction && (
                  <p className="text-[16px] leading-[1.7] text-[var(--ed-text)] font-medium">{sc.introduction}</p>
                )}
                {sc?.definition && (
                  <div className="rounded-[8px] border-l-4 border-[var(--ed-green)] bg-[var(--ed-green-soft)] px-4 py-3 text-[14.5px] text-[var(--ed-text)]">
                    <div className="font-mono text-[10.5px] font-bold text-[var(--ed-green)] uppercase">Definition</div>
                    <p className="mt-1">{sc.definition}</p>
                  </div>
                )}

                {/* Learning Objectives & Prerequisites */}
                {(topic.learningObjectives?.length > 0 || topic.prerequisites?.length > 0) && (
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    {topic.learningObjectives?.length > 0 && (
                      <div className="rounded-[8px] border border-[var(--ed-border)] bg-[var(--ed-bg)] p-4">
                        <div className="flex items-center gap-1.5 font-mono text-[11px] font-bold text-[var(--ed-green)]">
                          <Target className="h-3.5 w-3.5" /> LEARNING OBJECTIVES
                        </div>
                        <ul className="mt-2 list-disc space-y-1 pl-5 text-[13.5px] text-[var(--ed-text-secondary)]">
                          {topic.learningObjectives.map((obj, i) => <li key={i}>{obj}</li>)}
                        </ul>
                      </div>
                    )}
                    {topic.prerequisites?.length > 0 && (
                      <div className="rounded-[8px] border border-[var(--ed-border)] bg-[var(--ed-bg)] p-4">
                        <div className="font-mono text-[11px] font-bold text-[var(--ed-green)]">PREREQUISITES</div>
                        <div className="mt-2 flex flex-wrap gap-1.5">
                          {topic.prerequisites.map((pre) => (
                            <button
                              key={pre.slug}
                              type="button"
                              onClick={() => jumpToTopic(pre.technology_slug, pre.slug)}
                              className="cursor-pointer rounded border border-[var(--ed-border)] bg-[var(--ed-surface)] px-2.5 py-1 text-[12px] font-medium text-[var(--ed-text)] hover:border-[var(--ed-green)] hover:text-[var(--ed-green)]"
                            >
                              {pre.title}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* Detailed Explanation */}
                <div className="text-[15.5px] leading-[1.75] text-[var(--ed-text-secondary)] whitespace-pre-line">
                  {sc?.detailedExplanationMd || topic.explanationMd}
                </div>

                {/* Key Concepts / Subtopics Chips */}
                {(sc?.keyConcepts?.length > 0 || topic.subtopics?.length > 0) && (
                  <div className="flex flex-wrap gap-2">
                    {(sc?.keyConcepts?.length ? sc.keyConcepts : topic.subtopics).map((st, idx) => (
                      <span key={idx} className="rounded-full border border-[var(--ed-border)] bg-[var(--ed-bg)] px-3 py-1 font-mono text-[11px] text-[var(--ed-text-secondary)]">
                        {st}
                      </span>
                    ))}
                  </div>
                )}

                {/* Syntax */}
                {topic.syntaxBlock && (
                  <CodeBlock code={topic.syntaxBlock} language={topic.codeLanguage || 'text'} title="Syntax / Pattern" showLineNumbers={false} onCopy={() => onToast('Syntax copied')} />
                )}

                {/* Multi-Language Verified Code Examples Tabs */}
                {activeExample ? (
                  <div className="space-y-2.5">
                    {examples.length > 1 && (
                      <div className="flex flex-wrap items-center gap-1.5">
                        {examples.map((ex, i) => (
                          <button
                            key={ex.id}
                            type="button"
                            onClick={() => setActiveExIdx(i)}
                            className={`cursor-pointer rounded-[6px] px-3 py-1 font-mono text-[11.5px] font-bold uppercase ${
                              i === activeExIdx ? 'bg-[var(--ed-green)] text-white' : 'border border-[var(--ed-border)] bg-[var(--ed-bg)] text-[var(--ed-text-secondary)]'
                            }`}
                          >
                            {ex.language}
                          </button>
                        ))}
                      </div>
                    )}
                    <CodeBlock
                      code={activeExample.code}
                      language={activeExample.language}
                      title={`${activeExample.title} ${activeExample.isVerifiedOutput ? `✓ Verified (${activeExample.verificationMethod})` : `• ${activeExample.verificationMethod}`}`}
                      output={activeExample.expectedOutput}
                      onCopy={() => onToast('Code copied')}
                    />
                    {activeExample.steps?.length > 0 && (
                      <div className="rounded-[8px] border border-[var(--ed-border)] bg-[var(--ed-bg)] p-4">
                        <div className="ed-eyebrow text-[var(--ed-green)]">STEP-BY-STEP CODE EXPLANATION</div>
                        <ol className="mt-2 list-decimal space-y-1 pl-5 text-[13.5px] text-[var(--ed-text)]">
                          {activeExample.steps.map((s, i) => <li key={i}>{s}</li>)}
                        </ol>
                      </div>
                    )}
                  </div>
                ) : topic.codeExample && (
                  <CodeBlock code={topic.codeExample} language={topic.codeLanguage || 'text'} title="Worked Code Example" output={topic.expectedOutput} onCopy={() => onToast('Code copied')} />
                )}

                {/* Real-World Applications, Pros & Cons */}
                {(sc?.realWorldApplications?.length > 0 || sc?.advantages?.length > 0 || sc?.disadvantages?.length > 0) && (
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                    {sc?.realWorldApplications?.length > 0 && (
                      <div className="rounded-[8px] border border-[var(--ed-border)] bg-[var(--ed-bg)] p-4">
                        <div className="flex items-center gap-1.5 font-mono text-[11px] font-bold text-[var(--ed-green)]">
                          <Lightbulb className="h-3.5 w-3.5" /> APPLICATIONS
                        </div>
                        <ul className="mt-2 list-disc space-y-1 pl-4 text-[13px] text-[var(--ed-text-secondary)]">
                          {sc.realWorldApplications.map((a, i) => <li key={i}>{a}</li>)}
                        </ul>
                      </div>
                    )}
                    {sc?.advantages?.length > 0 && (
                      <div className="rounded-[8px] border border-[var(--ed-green-border)] bg-[var(--ed-green-soft)] p-4">
                        <div className="flex items-center gap-1.5 font-mono text-[11px] font-bold text-[var(--ed-green)]">
                          <ThumbsUp className="h-3.5 w-3.5" /> ADVANTAGES
                        </div>
                        <ul className="mt-2 list-disc space-y-1 pl-4 text-[13px] text-[var(--ed-text)]">
                          {sc.advantages.map((a, i) => <li key={i}>{a}</li>)}
                        </ul>
                      </div>
                    )}
                    {sc?.disadvantages?.length > 0 && (
                      <div className="rounded-[8px] border border-rose-500/30 bg-rose-500/10 p-4">
                        <div className="flex items-center gap-1.5 font-mono text-[11px] font-bold text-rose-500">
                          <ThumbsDown className="h-3.5 w-3.5" /> TRADE-OFFS / LIMITS
                        </div>
                        <ul className="mt-2 list-disc space-y-1 pl-4 text-[13px] text-[var(--ed-text)]">
                          {sc.disadvantages.map((a, i) => <li key={i}>{a}</li>)}
                        </ul>
                      </div>
                    )}
                  </div>
                )}

                {/* Common Mistakes */}
                {(sc?.commonMistakes?.length > 0 || topic.commonMistakes?.length > 0) && (
                  <div className="rounded-[8px] border border-amber-500/35 bg-amber-500/10 p-4">
                    <div className="flex items-center gap-1.5 font-mono text-[11.5px] font-bold text-amber-600 dark:text-amber-300">
                      <AlertTriangle className="h-4 w-4" /> COMMON MISTAKES &amp; PITFALLS
                    </div>
                    <ul className="mt-2 list-disc space-y-1 pl-5 text-[13.5px] text-[var(--ed-text)]">
                      {(sc?.commonMistakes?.length ? sc.commonMistakes : topic.commonMistakes).map((m, i) => <li key={i}>{m}</li>)}
                    </ul>
                  </div>
                )}

                {/* Practice Exercises & Interactive Knowledge Checks */}
                {topic.exercises?.length > 0 && (
                  <div className="rounded-[8px] border border-[var(--ed-border)] bg-[var(--ed-bg)] p-4 space-y-3">
                    <div className="flex items-center gap-1.5 font-mono text-[11.5px] font-bold text-[var(--ed-green)]">
                      <HelpCircle className="h-4 w-4" /> KNOWLEDGE CHECK &amp; PRACTICE EXERCISES
                    </div>
                    {topic.exercises.map((ex, idx) => (
                      <div key={ex.id} className="space-y-2 border-t border-[var(--ed-border)] pt-3 first:border-t-0 first:pt-0">
                        <div className="text-[13.5px] font-semibold text-[var(--ed-text)]">
                          <span className="mr-2 rounded bg-[var(--ed-surface)] px-1.5 py-0.5 font-mono text-[10px] text-[var(--ed-green)]">{ex.type}</span>
                          {ex.prompt}
                        </div>
                        {ex.options?.length > 0 && (
                          <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                            {ex.options.map((opt, optIdx) => {
                              const chosen = exerciseAnswers[idx];
                              let cls = 'border-[var(--ed-border)] bg-[var(--ed-surface)] text-[var(--ed-text-secondary)]';
                              if (chosen !== undefined) {
                                if (optIdx === ex.answerIndex) cls = 'border-[var(--ed-green)] bg-[var(--ed-green-soft)] font-semibold text-[var(--ed-green)]';
                                else if (chosen === optIdx) cls = 'border-rose-500 bg-rose-500/10 text-rose-500';
                              }
                              return (
                                <button
                                  key={optIdx}
                                  type="button"
                                  onClick={() => setExerciseAnswers((p) => ({ ...p, [idx]: optIdx }))}
                                  className={`cursor-pointer rounded border px-3 py-1.5 text-left text-[12.5px] ${cls}`}
                                >
                                  {opt}
                                </button>
                              );
                            })}
                          </div>
                        )}
                        {ex.solution && (exerciseAnswers[idx] !== undefined || !ex.options?.length) && (
                          <div className="text-[12.5px] text-[var(--ed-text-secondary)]">
                            <strong>Explanation:</strong> {ex.solution}
                          </div>
                        )}
                        {ex.linkedProblemSlug && (
                          <button
                            type="button"
                            onClick={() => onOpenProblem(ex.linkedProblemSlug)}
                            className="inline-flex cursor-pointer items-center gap-1.5 font-mono text-[11.5px] font-bold text-[var(--ed-green)] hover:underline"
                          >
                            <Code2 className="h-3.5 w-3.5" /> Open Coding Problem: {ex.linkedProblemSlug}
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                )}

                {/* Interview Questions */}
                {topic.interviewQuestions?.length > 0 && (
                  <div className="rounded-[8px] border border-[var(--ed-border)] bg-[var(--ed-bg)] p-4">
                    <div className="ed-eyebrow text-[var(--ed-green)]">IMPORTANT INTERVIEW QUESTIONS</div>
                    <ul className="mt-2 space-y-1.5 text-[14px] text-[var(--ed-text-secondary)]">
                      {topic.interviewQuestions.map((iq, i) => <li key={i}>• {iq}</li>)}
                    </ul>
                  </div>
                )}

                {/* Related Coding Problems & Mapped Academic Subjects */}
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  {topic.relatedProblems?.length > 0 && (
                    <div className="rounded-[8px] border border-[var(--ed-border)] bg-[var(--ed-bg)] p-4">
                      <div className="ed-eyebrow text-[var(--ed-green)]">RELATED CODING PROBLEMS</div>
                      <div className="mt-2 flex flex-wrap gap-2">
                        {topic.relatedProblems.map((p) => (
                          <button
                            key={p.slug}
                            type="button"
                            onClick={() => onOpenProblem(p.slug)}
                            className="inline-flex cursor-pointer items-center gap-1.5 rounded-[6px] border border-[var(--ed-border)] bg-[var(--ed-surface)] px-3 py-1.5 font-mono text-[11.5px] font-bold text-[var(--ed-text)] hover:border-[var(--ed-green)]"
                          >
                            <Code2 className="h-3.5 w-3.5 text-[var(--ed-green)]" />
                            <span>{p.title} ({p.difficulty})</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {topic.mappedSubjects?.length > 0 && (
                    <div className="rounded-[8px] border border-[var(--ed-border)] bg-[var(--ed-bg)] p-4">
                      <div className="flex items-center gap-1.5 font-mono text-[11px] font-bold text-[var(--ed-green)]">
                        <GraduationCap className="h-3.5 w-3.5" /> REUSED IN B.TECH CSE SUBJECTS
                      </div>
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {topic.mappedSubjects.slice(0, 8).map((ms) => (
                          <button
                            key={ms.id}
                            type="button"
                            onClick={() => onOpenSubject && onOpenSubject(ms.id, ms.semester_number)}
                            className="cursor-pointer rounded border border-[var(--ed-border)] bg-[var(--ed-surface)] px-2.5 py-1 font-mono text-[11px] text-[var(--ed-text-secondary)] hover:border-[var(--ed-green)] hover:text-[var(--ed-green)]"
                          >
                            {ms.code}: {ms.name} {ms.semester_number ? `(S${ms.semester_number})` : ''}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* Verified External Reference Metadata */}
                {topic.externalResources?.length > 0 && (
                  <div className="rounded-[8px] border border-[var(--ed-border)] bg-[var(--ed-bg)] p-4 space-y-2.5">
                    <div className="ed-eyebrow text-[var(--ed-green)]">RECOMMENDED EXTERNAL REFERENCES (METADATA LINKS ONLY)</div>
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                      {topic.externalResources.map((er) => (
                        <a
                          key={er.id}
                          href={er.canonical_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex flex-col justify-between rounded-[6px] border border-[var(--ed-border)] bg-[var(--ed-surface)] p-3 transition-colors hover:border-[var(--ed-green)]"
                        >
                          <div className="flex items-start justify-between gap-2 text-[13px] font-semibold text-[var(--ed-text)]">
                            <span>{er.title}</span>
                            <ExternalLink className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--ed-green)]" />
                          </div>
                          <div className="mt-1.5 flex flex-wrap items-center gap-1.5 font-mono text-[10px] text-[var(--ed-text-muted)]">
                            <span className="rounded bg-[var(--ed-green-soft)] px-1.5 py-0.5 text-[var(--ed-green)]">{er.source_name}</span>
                            <span>{er.license_spdx}</span>
                            {er.http_status === 200 && <span className="text-emerald-600 dark:text-emerald-400">HTTP 200</span>}
                          </div>
                        </a>
                      ))}
                    </div>
                  </div>
                )}

                {/* Provenance / License Footer */}
                <div className="rounded-[6px] border border-[var(--ed-border)] bg-[var(--ed-bg)] px-4 py-2.5 font-mono text-[11px] text-[var(--ed-text-muted)]">
                  Provenance: <strong>{topic.originType}</strong> • License: <strong>{topic.license?.spdxCode}</strong> • Version: <strong>v{topic.versionNumber}</strong>
                  {topic.lastVerifiedAt && <> • Verified: <strong>{String(topic.lastVerifiedAt).slice(0, 10)}</strong></>}
                  {sc?.attributionNote && <div className="mt-1 font-sans text-[11.5px]">{sc.attributionNote}</div>}
                </div>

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
                      <span>Related Topics</span>
                    </div>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {topicData.relatedTopics.map((rt) => (
                        <button
                          key={rt.slug}
                          type="button"
                          onClick={() => (rt.technology_slug ? jumpToTopic(rt.technology_slug, rt.slug) : openTopic(rt.slug))}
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
      )}
    </div>
  );
}
