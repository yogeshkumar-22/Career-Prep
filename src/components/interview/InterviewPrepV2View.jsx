import React, { useEffect, useState, useCallback, useMemo } from 'react';
import {
  Search,
  Shuffle,
  Bookmark,
  ChevronDown,
  ChevronUp,
  Play,
  CheckCircle2,
  History,
  Maximize2,
  Minimize2,
  RotateCcw,
} from 'lucide-react';
import { apiFetch } from '../../api/client';
import { INTERVIEW_QUESTIONS_BANK } from '../../data/docsAndInterviewData';

function normalizeLocalQuestion(q) {
  return {
    id: q.id,
    topic: q.topic,
    difficulty: q.difficulty || 'Core',
    verificationStatus: q.companies?.length ? q.companies.slice(0, 3).join(' • ') : 'VERIFIED',
    question: q.question,
    source: q.source || 'CampusStack Bank',
    expectedAnswer: q.shortAnswer || q.expectedAnswer || '',
    explanation: q.explanation || '',
    followUp: q.followUp || '',
    title: q.question,
  };
}

export default function InterviewPrepV2View({
  user,
  initialTopic = '',
  initialQuery = '',
  onRequireAuth,
  onToast,
}) {
  const [tab, setTab] = useState('browse'); // browse | mock | history
  const [categories, setCategories] = useState([]);
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [difficultyFilter, setDifficultyFilter] = useState('All');
  const [searchQ, setSearchQ] = useState(initialQuery || initialTopic || '');
  const [page, setPage] = useState(1);
  const [questions, setQuestions] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, total: 0, totalPages: 1 });
  const [expandedId, setExpandedId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [focusMode, setFocusMode] = useState(false);

  // Mock session state
  const [mockSession, setMockSession] = useState(null);
  const [mockAnswer, setMockAnswer] = useState('');
  const [showModelAnswer, setShowModelAnswer] = useState(false);
  const [mockRating, setMockRating] = useState('PARTIAL');
  const [history, setHistory] = useState([]);

  const localCategories = useMemo(() => {
    const counts = new Map();
    for (const q of INTERVIEW_QUESTIONS_BANK) {
      counts.set(q.topic, (counts.get(q.topic) || 0) + 1);
    }
    return [...counts.entries()].map(([topic, count]) => ({
      slug: topic,
      name: topic,
      question_count: count,
    }));
  }, []);

  const queryLocalQuestions = useCallback(
    (targetPage = 1, limit = 25) => {
      const qLower = searchQ.trim().toLowerCase();
      const filtered = INTERVIEW_QUESTIONS_BANK.filter((item) => {
        const byCat = categoryFilter === 'all' || item.topic === categoryFilter;
        const byDiff = difficultyFilter === 'All' || item.difficulty === difficultyFilter;
        const byText =
          !qLower ||
          item.question.toLowerCase().includes(qLower) ||
          (item.shortAnswer || '').toLowerCase().includes(qLower) ||
          item.topic.toLowerCase().includes(qLower) ||
          (item.companies || []).join(' ').toLowerCase().includes(qLower);
        return byCat && byDiff && byText;
      });
      const total = filtered.length;
      const totalPages = Math.max(1, Math.ceil(total / limit));
      const safePage = Math.min(Math.max(1, targetPage), totalPages);
      const slice = filtered.slice((safePage - 1) * limit, safePage * limit).map(normalizeLocalQuestion);
      return {
        questions: slice,
        pagination: { page: safePage, total, totalPages },
      };
    },
    [categoryFilter, difficultyFilter, searchQ]
  );

  useEffect(() => {
    apiFetch('/interview/categories')
      .then((d) => {
        if (Array.isArray(d?.categories) && d.categories.length > 0) {
          setCategories(d.categories);
        } else {
          setCategories(localCategories);
        }
      })
      .catch(() => setCategories(localCategories));
  }, [localCategories]);

  const loadQuestions = useCallback(
    async (targetPage = 1) => {
      setLoading(true);
      try {
        const params = new URLSearchParams({
          page: String(targetPage),
          limit: '25',
        });
        if (categoryFilter !== 'all') params.set('category', categoryFilter);
        if (difficultyFilter !== 'All') params.set('difficulty', difficultyFilter);
        if (searchQ.trim()) params.set('q', searchQ.trim());
        const res = await apiFetch(`/interview/questions?${params.toString()}`);
        setQuestions(res.questions || []);
        setPagination(res.pagination || { page: 1, total: 0, totalPages: 1 });
        setPage(targetPage);
      } catch {
        const local = queryLocalQuestions(targetPage, 25);
        setQuestions(local.questions);
        setPagination(local.pagination);
        setPage(local.pagination.page);
      } finally {
        setLoading(false);
      }
    },
    [categoryFilter, difficultyFilter, searchQ, queryLocalQuestions]
  );

  useEffect(() => {
    if (tab === 'browse') loadQuestions(1);
  }, [tab, categoryFilter, difficultyFilter, loadQuestions]);

  useEffect(() => {
    if (tab === 'history' && user) {
      apiFetch('/me/mock-sessions')
        .then((d) => setHistory(d.sessions || []))
        .catch(() => setHistory([]));
    }
  }, [tab, user]);

  const handleRandomPractice = async () => {
    try {
      const params = new URLSearchParams({ count: '5' });
      if (categoryFilter !== 'all') params.set('category', categoryFilter);
      if (difficultyFilter !== 'All') params.set('difficulty', difficultyFilter);
      const res = await apiFetch(`/interview/random?${params.toString()}`);
      setQuestions(res.questions || []);
      setPagination({ page: 1, total: (res.questions || []).length, totalPages: 1 });
      setExpandedId(res.questions?.[0]?.id || null);
      onToast('Loaded 5 random interview questions');
    } catch {
      const pool = INTERVIEW_QUESTIONS_BANK.filter(
        (item) =>
          (categoryFilter === 'all' || item.topic === categoryFilter) &&
          (difficultyFilter === 'All' || item.difficulty === difficultyFilter)
      );
      const shuffled = [...pool].sort(() => Math.random() - 0.5).slice(0, 5).map(normalizeLocalQuestion);
      setQuestions(shuffled);
      setPagination({ page: 1, total: shuffled.length, totalPages: 1 });
      setExpandedId(shuffled[0]?.id || null);
      onToast('Loaded 5 random interview questions');
    }
  };

  const handleStartMock = async () => {
    if (user) {
      try {
        const res = await apiFetch('/interview/mock-sessions', {
          method: 'POST',
          body: { category: categoryFilter, difficulty: difficultyFilter, count: 5 },
        });
        setMockSession(res.session);
        setMockAnswer('');
        setShowModelAnswer(false);
        setTab('mock');
        return;
      } catch {
        // fallback to local mock session below
      }
    }
    const pool = INTERVIEW_QUESTIONS_BANK.filter(
      (item) =>
        (categoryFilter === 'all' || item.topic === categoryFilter) &&
        (difficultyFilter === 'All' || item.difficulty === difficultyFilter)
    );
    const picked = [...pool].sort(() => Math.random() - 0.5).slice(0, 5).map(normalizeLocalQuestion);
    setMockSession({
      id: `local-${Date.now()}`,
      isLocal: true,
      status: 'IN_PROGRESS',
      currentIndex: 0,
      questions: picked,
      responses: [],
    });
    setMockAnswer('');
    setShowModelAnswer(false);
    setTab('mock');
  };

  const handleSubmitMockAnswer = async () => {
    if (!mockSession) return;
    const q = mockSession.questions[mockSession.currentIndex];
    if (!mockSession.isLocal) {
      try {
        const res = await apiFetch(`/interview/mock-sessions/${mockSession.id}/answer`, {
          method: 'POST',
          body: { questionId: q.id, userAnswer: mockAnswer, selfRating: mockRating },
        });
        setMockSession((prev) => ({
          ...prev,
          responses: res.responses,
          status: res.status,
          currentIndex: res.currentIndex,
        }));
        setMockAnswer('');
        setShowModelAnswer(false);
        if (res.status === 'COMPLETED') onToast('Mock interview completed — review your answers!');
        return;
      } catch (err) {
        onToast(err.message);
        return;
      }
    }
    const nextResponses = [
      ...mockSession.responses,
      { questionId: q.id, userAnswer: mockAnswer, selfRating: mockRating },
    ];
    const nextIndex = mockSession.currentIndex + 1;
    const done = nextIndex >= mockSession.questions.length;
    setMockSession((prev) => ({
      ...prev,
      responses: nextResponses,
      currentIndex: done ? prev.currentIndex : nextIndex,
      status: done ? 'COMPLETED' : 'IN_PROGRESS',
    }));
    setMockAnswer('');
    setShowModelAnswer(false);
    if (done) onToast('Mock interview completed — review your answers!');
  };

  const handleBookmark = async (iq) => {
    if (!user) {
      onRequireAuth();
      return;
    }
    try {
      await apiFetch('/me/bookmarks', {
        method: 'POST',
        body: {
          bookmarkType: 'INTERVIEW_QUESTION',
          targetId: iq.id,
          title: iq.title || iq.question,
          meta: `${iq.topic} • ${iq.difficulty}`,
          route: { portal: 'interview', topic: iq.topic },
        },
      });
      onToast('Interview question bookmarked');
    } catch (err) {
      onToast(err.message);
    }
  };

  const resetFilters = () => {
    setCategoryFilter('all');
    setDifficultyFilter('All');
    setSearchQ('');
  };

  const currentMockQ = mockSession ? mockSession.questions[mockSession.currentIndex] : null;

  return (
    <div className="mx-auto max-w-[1400px] px-4 py-6 sm:px-6 space-y-5">
      {!focusMode && (
        <section className="ed-card p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="ed-eyebrow text-[var(--ed-green)]">INTERVIEW PREPARATION</div>
              <h1 className="mt-1 text-2xl font-bold text-[var(--ed-text)]">
                Q&amp;A Bank, Random Drills &amp; Mock Interviews
              </h1>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {[
                { id: 'browse', label: 'Question Bank' },
                { id: 'mock', label: 'Mock Interview' },
                { id: 'history', label: 'Practice History', icon: History },
              ].map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTab(t.id)}
                  className={`cursor-pointer rounded-[8px] px-3.5 py-2 font-mono text-[12px] font-semibold transition-colors duration-150 ease-out ${
                    tab === t.id
                      ? 'bg-[var(--ed-green)] text-white'
                      : 'border border-[var(--ed-border)] bg-[var(--ed-bg)] text-[var(--ed-text-secondary)] hover:text-[var(--ed-text)]'
                  }`}
                >
                  {t.label}
                </button>
              ))}
              <button
                type="button"
                onClick={() => setFocusMode(true)}
                aria-label="Enter focused practice mode"
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-[8px] border border-[var(--ed-border)] bg-[var(--ed-bg)] px-3 py-2 font-mono text-[12px] font-semibold text-[var(--ed-text-secondary)] hover:border-[var(--ed-border-strong)] hover:text-[var(--ed-text)]"
              >
                <Maximize2 className="h-3.5 w-3.5" />
                <span>Focus Mode</span>
              </button>
            </div>
          </div>
        </section>
      )}

      {focusMode && (
        <div className="flex items-center justify-between rounded-[8px] border border-[var(--ed-border)] bg-[var(--ed-surface)] px-4 py-2">
          <span className="font-mono text-[11.5px] font-semibold text-[var(--ed-green)]">
            FOCUSED PRACTICE MODE
          </span>
          <button
            type="button"
            onClick={() => setFocusMode(false)}
            aria-label="Exit focused practice mode"
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-[6px] border border-[var(--ed-border)] px-2.5 py-1 font-mono text-[11px] font-semibold text-[var(--ed-text)]"
          >
            <Minimize2 className="h-3.5 w-3.5" />
            <span>Exit Focus</span>
          </button>
        </div>
      )}

      {tab === 'browse' && (
        <div className="space-y-4">
          <div className="ed-card p-4 space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative flex-1 min-w-[220px]">
                <Search className="pointer-events-none absolute top-2.5 left-3 h-4 w-4 text-[var(--ed-text-muted)]" />
                <input
                  id="interview-v2-search"
                  name="interview-v2-search"
                  type="text"
                  aria-label="Search interview questions"
                  value={searchQ}
                  onChange={(e) => setSearchQ(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && loadQuestions(1)}
                  placeholder="Search questions, answers, or topics..."
                  className="h-9 w-full rounded-[8px] border border-[var(--ed-border)] bg-[var(--ed-bg)] pr-3 pl-9 text-[13px] text-[var(--ed-text)] outline-none transition-colors duration-150 ease-out focus:border-[var(--ed-green)]"
                />
              </div>
              <select
                aria-label="Filter by difficulty"
                value={difficultyFilter}
                onChange={(e) => setDifficultyFilter(e.target.value)}
                className="h-9 rounded-[8px] border border-[var(--ed-border)] bg-[var(--ed-bg)] px-3 font-mono text-[12px] font-semibold text-[var(--ed-text)]"
              >
                {['All', 'Core', 'Medium', 'Hard'].map((d) => (
                  <option key={d} value={d}>{d}</option>
                ))}
              </select>
              <button
                type="button"
                onClick={() => loadQuestions(1)}
                className="h-9 cursor-pointer rounded-[8px] bg-[var(--ed-green)] px-4 font-mono text-[12px] font-semibold text-white transition-colors duration-150 ease-out hover:bg-[var(--ed-green-hover)]"
              >
                Search
              </button>
              <button
                type="button"
                onClick={handleRandomPractice}
                className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-[8px] border border-[var(--ed-border)] bg-[var(--ed-bg)] px-3 font-mono text-[12px] font-semibold text-[var(--ed-text)] transition-colors duration-150 ease-out hover:border-[var(--ed-green)]"
              >
                <Shuffle className="h-3.5 w-3.5 text-[var(--ed-green)]" />
                <span>Random 5</span>
              </button>
              <button
                type="button"
                onClick={handleStartMock}
                className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-[8px] border border-[var(--ed-green)] bg-[var(--ed-green-soft)] px-3 font-mono text-[12px] font-semibold text-[var(--ed-green)]"
              >
                <Play className="h-3.5 w-3.5" />
                <span>Start Mock</span>
              </button>
              {(categoryFilter !== 'all' || difficultyFilter !== 'All' || searchQ.trim()) && (
                <button
                  type="button"
                  onClick={resetFilters}
                  aria-label="Clear all filters"
                  className="inline-flex h-9 cursor-pointer items-center gap-1 rounded-[8px] border border-[var(--ed-border)] bg-[var(--ed-surface)] px-3 font-mono text-[11.5px] font-semibold text-[var(--ed-text-secondary)] hover:text-[var(--ed-text)]"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Clear</span>
                </button>
              )}
            </div>

            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => setCategoryFilter('all')}
                className={`cursor-pointer rounded-full px-3 py-1 font-mono text-[11px] font-semibold transition-colors duration-150 ease-out ${
                  categoryFilter === 'all'
                    ? 'bg-[var(--ed-green)] text-white'
                    : 'border border-[var(--ed-border)] bg-[var(--ed-bg)] text-[var(--ed-text-secondary)] hover:border-[var(--ed-border-strong)]'
                }`}
              >
                All Categories
              </button>
              {categories.map((c) => (
                <button
                  key={c.slug}
                  type="button"
                  onClick={() => setCategoryFilter(c.slug)}
                  className={`cursor-pointer rounded-full px-3 py-1 font-mono text-[11px] font-semibold transition-colors duration-150 ease-out ${
                    categoryFilter === c.slug
                      ? 'bg-[var(--ed-green)] text-white'
                      : 'border border-[var(--ed-border)] bg-[var(--ed-bg)] text-[var(--ed-text-secondary)] hover:border-[var(--ed-border-strong)]'
                  }`}
                >
                  {c.name.replace(/ Questions$/i, '')} ({c.question_count})
                </button>
              ))}
            </div>
          </div>

          {loading ? (
            <div className="space-y-2.5" aria-busy="true">
              {[1, 2, 3, 4].map((n) => (
                <div key={n} className="ed-card p-4 space-y-2">
                  <div className="ed-skeleton h-3.5 w-32" />
                  <div className="ed-skeleton h-5 w-3/4" />
                </div>
              ))}
            </div>
          ) : questions.length === 0 ? (
            <div className="ed-card p-10 text-center">
              <div className="text-[15px] font-semibold text-[var(--ed-text)]">
                No interview questions match your current filters
              </div>
              <p className="mt-1 text-[13px] text-[var(--ed-text-muted)]">
                Clear the search box or switch back to All Categories.
              </p>
              <button
                type="button"
                onClick={resetFilters}
                className="mt-4 inline-flex cursor-pointer items-center gap-1.5 rounded-[8px] bg-[var(--ed-green)] px-4 py-2 font-mono text-[12px] font-semibold text-white"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Reset Filters</span>
              </button>
            </div>
          ) : (
            <div className="space-y-2.5">
              {questions.map((iq) => {
                const open = expandedId === iq.id;
                return (
                  <div key={iq.id} className="ed-card overflow-hidden">
                    <div className="flex items-start justify-between gap-3 p-4">
                      <button
                        type="button"
                        onClick={() => setExpandedId(open ? null : iq.id)}
                        className="flex-1 cursor-pointer text-left"
                      >
                        <div className="flex flex-wrap items-center gap-2 font-mono text-[10.5px]">
                          <span className="rounded-[6px] bg-[var(--ed-green-soft)] px-2 py-0.5 font-semibold text-[var(--ed-green)]">
                            {iq.topic}
                          </span>
                          <span className="rounded-[6px] border border-[var(--ed-border)] px-2 py-0.5 text-[var(--ed-text-muted)]">
                            {iq.difficulty}
                          </span>
                          <span className="text-[var(--ed-text-muted)]">{iq.verificationStatus}</span>
                        </div>
                        <h2 className="mt-1.5 text-[15.5px] font-bold text-[var(--ed-text)]">{iq.question}</h2>
                      </button>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          aria-label="Bookmark question"
                          onClick={() => handleBookmark(iq)}
                          className="cursor-pointer rounded-[6px] p-1.5 text-[var(--ed-text-muted)] transition-colors duration-150 ease-out hover:text-[var(--ed-green)]"
                        >
                          <Bookmark className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          aria-label={open ? 'Collapse answer' : 'Expand answer'}
                          onClick={() => setExpandedId(open ? null : iq.id)}
                          className="cursor-pointer rounded-[6px] p-1.5 text-[var(--ed-text-muted)] hover:bg-[var(--ed-hover)]"
                        >
                          {open ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                        </button>
                      </div>
                    </div>
                    {open && (
                      <div className="border-t border-[var(--ed-border)] bg-[var(--ed-bg)] p-4 sm:p-5 space-y-2.5">
                        <div className="ed-eyebrow text-[var(--ed-green)]">EXPECTED MODEL ANSWER ({iq.source})</div>
                        <p className="ed-prose whitespace-pre-line text-[14.5px] text-[var(--ed-text)]">
                          {iq.expectedAnswer}
                        </p>
                        {iq.explanation && (
                          <p className="ed-prose text-[13px] text-[var(--ed-text-secondary)]">
                            <strong>Explanation:</strong> {iq.explanation}
                          </p>
                        )}
                        {iq.followUp && (
                          <p className="ed-prose text-[13px] text-[var(--ed-text-secondary)]">
                            <strong>Follow-up:</strong> {iq.followUp}
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {pagination.totalPages > 1 && (
            <div className="flex items-center justify-center gap-3 font-mono text-[12px]">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => loadQuestions(page - 1)}
                className="cursor-pointer rounded-[8px] border border-[var(--ed-border)] bg-[var(--ed-surface)] px-3 py-1.5 disabled:opacity-40"
              >
                Prev
              </button>
              <span className="text-[var(--ed-text-muted)]">
                Page {pagination.page} / {pagination.totalPages} ({pagination.total} Q&amp;As)
              </span>
              <button
                type="button"
                disabled={page >= pagination.totalPages}
                onClick={() => loadQuestions(page + 1)}
                className="cursor-pointer rounded-[8px] border border-[var(--ed-border)] bg-[var(--ed-surface)] px-3 py-1.5 disabled:opacity-40"
              >
                Next
              </button>
            </div>
          )}
        </div>
      )}

      {tab === 'mock' && (
        <div className="ed-card p-6">
          {!mockSession ? (
            <div className="py-10 text-center space-y-3">
              <h2 className="text-xl font-bold text-[var(--ed-text)]">One-by-One Mock Interview Session</h2>
              <p className="mx-auto max-w-[56ch] text-[14px] text-[var(--ed-text-secondary)]">
                Answer 5 curated questions sequentially, compare against verified model answers, and build interview confidence.
              </p>
              <button
                type="button"
                onClick={handleStartMock}
                className="inline-flex cursor-pointer items-center gap-2 rounded-[8px] bg-[var(--ed-green)] px-5 py-2.5 font-mono text-[12.5px] font-semibold text-white"
              >
                <Play className="h-4 w-4" />
                <span>Start 5-Question Mock</span>
              </button>
            </div>
          ) : mockSession.status === 'COMPLETED' ? (
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-[var(--ed-green)] font-bold text-lg">
                <CheckCircle2 className="h-5 w-5" />
                <span>Mock Interview Completed — Answer Review</span>
              </div>
              {mockSession.questions.map((q, idx) => {
                const resp = mockSession.responses.find((r) => r.questionId === q.id);
                return (
                  <div key={q.id} className="rounded-[8px] border border-[var(--ed-border)] bg-[var(--ed-bg)] p-4 space-y-2">
                    <div className="font-mono text-[11px] font-semibold text-[var(--ed-green)]">
                      Q{idx + 1} • {q.topic} • Self-Rating: {resp?.selfRating || '—'}
                    </div>
                    <div className="font-bold text-[var(--ed-text)]">{q.question}</div>
                    <div className="text-[13px] text-[var(--ed-text-secondary)]">
                      <strong>Your Answer:</strong> {resp?.userAnswer || '(blank)'}
                    </div>
                    <div className="ed-prose rounded-[8px] bg-[var(--ed-surface)] p-3 text-[13px] text-[var(--ed-text)]">
                      <strong>Model Answer:</strong> {q.expectedAnswer}
                    </div>
                  </div>
                );
              })}
              <button
                type="button"
                onClick={handleStartMock}
                className="cursor-pointer rounded-[8px] bg-[var(--ed-green)] px-4 py-2 font-mono text-[12px] font-semibold text-white"
              >
                Start Another Session
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="font-mono text-[12px] font-semibold text-[var(--ed-green)]">
                Question {mockSession.responses.length + 1} of {mockSession.questions.length} • {currentMockQ.topic}
              </div>
              <h2 className="text-xl font-bold text-[var(--ed-text)]">{currentMockQ.question}</h2>
              <textarea
                rows={5}
                value={mockAnswer}
                onChange={(e) => setMockAnswer(e.target.value)}
                placeholder="Type your spoken/written interview answer before revealing the model answer..."
                className="w-full rounded-[8px] border border-[var(--ed-border)] bg-[var(--ed-bg)] p-3 text-[14px] text-[var(--ed-text)] outline-none focus:border-[var(--ed-green)]"
              />
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => setShowModelAnswer(true)}
                  className="cursor-pointer rounded-[8px] border border-[var(--ed-border)] px-3 py-1.5 font-mono text-[12px] font-semibold text-[var(--ed-text)]"
                >
                  Reveal Model Answer
                </button>
                <select
                  aria-label="Self-rate your answer"
                  value={mockRating}
                  onChange={(e) => setMockRating(e.target.value)}
                  className="h-9 rounded-[8px] border border-[var(--ed-border)] bg-[var(--ed-bg)] px-2.5 font-mono text-[12px]"
                >
                  <option value="NEED_WORK">Self-rate: Needs Work</option>
                  <option value="PARTIAL">Self-rate: Partial</option>
                  <option value="CONFIDENT">Self-rate: Confident</option>
                </select>
                <button
                  type="button"
                  onClick={handleSubmitMockAnswer}
                  className="cursor-pointer rounded-[8px] bg-[var(--ed-green)] px-4 py-1.5 font-mono text-[12px] font-semibold text-white"
                >
                  Save &amp; Next
                </button>
              </div>
              {showModelAnswer && (
                <div className="rounded-[8px] border border-[var(--ed-green-border)] bg-[var(--ed-green-soft)] p-4 text-[14px] text-[var(--ed-text)]">
                  <div className="ed-eyebrow text-[var(--ed-green)]">VERIFIED MODEL ANSWER</div>
                  <p className="ed-prose mt-1.5 whitespace-pre-line">{currentMockQ.expectedAnswer}</p>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {tab === 'history' && (
        <div className="ed-card p-6">
          {!user ? (
            <div className="py-8 text-center">
              <p className="text-sm text-[var(--ed-text-secondary)]">Sign in to view your saved mock interview history.</p>
              <button
                type="button"
                onClick={onRequireAuth}
                className="mt-3 cursor-pointer rounded-[8px] bg-[var(--ed-green)] px-4 py-2 font-mono text-xs font-semibold text-white"
              >
                Sign In
              </button>
            </div>
          ) : history.length === 0 ? (
            <div className="py-8 text-center text-sm text-[var(--ed-text-muted)]">No mock sessions recorded yet.</div>
          ) : (
            <div className="divide-y divide-[var(--ed-border)]">
              {history.map((s) => (
                <div key={s.id} className="flex flex-wrap items-center justify-between gap-2 py-3 text-[13.5px]">
                  <div>
                    <div className="font-bold text-[var(--ed-text)]">
                      {s.categorySlug || 'Mixed Categories'} • {s.difficulty || 'All Levels'}
                    </div>
                    <div className="font-mono text-[11px] text-[var(--ed-text-muted)]">{s.startedAt}</div>
                  </div>
                  <div className="font-mono text-[12px] font-semibold text-[var(--ed-green)]">
                    {s.answeredCount}/{s.questionCount} answered • {s.status}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
