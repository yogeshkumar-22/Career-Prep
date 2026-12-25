import React, { useEffect, useState, useCallback } from 'react';
import {
  Search,
  Shuffle,
  Bookmark,
  ChevronDown,
  ChevronUp,
  Play,
  CheckCircle2,
  FolderOpen,
  ExternalLink,
  FileText,
  History,
} from 'lucide-react';
import { apiFetch } from '../../api/client';
import { PLACEMENT_DRIVE_FOLDER, PLACEMENT_DRIVE_RESOURCES } from '../../data/driveResourcesData';

export default function InterviewPrepV2View({
  user,
  initialTopic = '',
  initialQuery = '',
  onRequireAuth,
  onToast,
}) {
  const [tab, setTab] = useState('browse'); // browse | mock | history | resources
  const [categories, setCategories] = useState([]);
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [difficultyFilter, setDifficultyFilter] = useState('All');
  const [searchQ, setSearchQ] = useState(initialQuery || initialTopic || '');
  const [page, setPage] = useState(1);
  const [questions, setQuestions] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, total: 0, totalPages: 1 });
  const [expandedId, setExpandedId] = useState(null);

  // Mock session state
  const [mockSession, setMockSession] = useState(null);
  const [mockAnswer, setMockAnswer] = useState('');
  const [showModelAnswer, setShowModelAnswer] = useState(false);
  const [mockRating, setMockRating] = useState('PARTIAL');
  const [history, setHistory] = useState([]);
  const [error, setError] = useState(null);

  useEffect(() => {
    apiFetch('/interview/categories').then((d) => setCategories(d.categories || [])).catch(() => {});
  }, []);

  const loadQuestions = useCallback(async (targetPage = 1) => {
    try {
      setError(null);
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
    } catch (err) {
      setError(err.message);
    }
  }, [categoryFilter, difficultyFilter, searchQ]);

  useEffect(() => {
    if (tab === 'browse') loadQuestions(1);
  }, [tab, categoryFilter, difficultyFilter, loadQuestions]);

  useEffect(() => {
    if (tab === 'history' && user) {
      apiFetch('/me/mock-sessions').then((d) => setHistory(d.sessions || [])).catch(() => {});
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
    } catch (err) {
      onToast(err.message);
    }
  };

  const handleStartMock = async () => {
    if (!user) { onRequireAuth(); return; }
    try {
      const res = await apiFetch('/interview/mock-sessions', {
        method: 'POST',
        body: { category: categoryFilter, difficulty: difficultyFilter, count: 5 },
      });
      setMockSession(res.session);
      setMockAnswer('');
      setShowModelAnswer(false);
      setTab('mock');
    } catch (err) {
      onToast(err.message);
    }
  };

  const handleSubmitMockAnswer = async () => {
    if (!mockSession) return;
    const q = mockSession.questions[mockSession.currentIndex];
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
    } catch (err) {
      onToast(err.message);
    }
  };

  const handleBookmark = async (iq) => {
    if (!user) { onRequireAuth(); return; }
    try {
      await apiFetch('/me/bookmarks', {
        method: 'POST',
        body: {
          bookmarkType: 'INTERVIEW_QUESTION',
          targetId: iq.id,
          title: iq.title,
          meta: `${iq.topic} • ${iq.difficulty}`,
          route: { portal: 'interview', topic: iq.topic },
        },
      });
      onToast('Interview question bookmarked');
    } catch (err) {
      onToast(err.message);
    }
  };

  const currentMockQ = mockSession ? mockSession.questions[mockSession.currentIndex] : null;

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-6 sm:px-6 space-y-5">
      <section className="ed-card p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="ed-eyebrow text-[var(--ed-green)]">MODULE 3 // INTERVIEW PREPARATION (12 CATEGORIES)</div>
            <h1 className="mt-1 text-2xl font-bold text-[var(--ed-text)]">Q&amp;A Bank, Random Practice &amp; Mock Interviews</h1>
          </div>
          <div className="flex flex-wrap gap-2">
            {[
              { id: 'browse', label: 'Question Bank' },
              { id: 'mock', label: 'Mock Interview' },
              { id: 'history', label: 'Practice History', icon: History },
              { id: 'resources', label: `Drive Vault (${PLACEMENT_DRIVE_RESOURCES.length})`, icon: FolderOpen },
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`cursor-pointer rounded-[6px] px-3.5 py-2 font-mono text-[12px] font-bold ${
                  tab === t.id ? 'bg-[var(--ed-green)] text-white' : 'border border-[var(--ed-border)] bg-[var(--ed-bg)] text-[var(--ed-text-secondary)]'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      {error && <div className="ed-card border-rose-500/40 bg-rose-500/10 p-4 text-sm text-rose-500">{error}</div>}

      {tab === 'browse' && (
        <div className="space-y-4">
          <div className="ed-card p-4 space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative flex-1 min-w-[220px]">
                <Search className="pointer-events-none absolute top-2.5 left-3 h-4 w-4 text-[var(--ed-text-muted)]" />
                <input
                  type="text"
                  value={searchQ}
                  onChange={(e) => setSearchQ(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && loadQuestions(1)}
                  placeholder="Search questions, answers, or topics..."
                  className="h-9 w-full rounded-[6px] border border-[var(--ed-border)] bg-[var(--ed-bg)] pr-3 pl-9 text-[13px] text-[var(--ed-text)] outline-none focus:border-[var(--ed-green)]"
                />
              </div>
              <select
                value={difficultyFilter}
                onChange={(e) => setDifficultyFilter(e.target.value)}
                className="h-9 rounded-[6px] border border-[var(--ed-border)] bg-[var(--ed-bg)] px-3 font-mono text-[12px] font-bold text-[var(--ed-text)]"
              >
                {['All', 'Core', 'Medium', 'Hard'].map((d) => <option key={d} value={d}>{d}</option>)}
              </select>
              <button type="button" onClick={() => loadQuestions(1)} className="h-9 cursor-pointer rounded-[6px] bg-[var(--ed-green)] px-4 font-mono text-[12px] font-bold text-white">Search</button>
              <button type="button" onClick={handleRandomPractice} className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-[6px] border border-[var(--ed-border)] bg-[var(--ed-bg)] px-3 font-mono text-[12px] font-bold text-[var(--ed-text)] hover:border-[var(--ed-green)]">
                <Shuffle className="h-3.5 w-3.5 text-[var(--ed-green)]" />
                <span>Random 5</span>
              </button>
              <button type="button" onClick={handleStartMock} className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-[6px] border border-[var(--ed-green)] bg-[var(--ed-green-soft)] px-3 font-mono text-[12px] font-bold text-[var(--ed-green)]">
                <Play className="h-3.5 w-3.5" />
                <span>Start Mock</span>
              </button>
            </div>

            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => setCategoryFilter('all')}
                className={`cursor-pointer rounded-full px-3 py-1 font-mono text-[11px] font-bold ${categoryFilter === 'all' ? 'bg-[var(--ed-green)] text-white' : 'border border-[var(--ed-border)] bg-[var(--ed-bg)] text-[var(--ed-text-secondary)]'}`}
              >
                All Categories
              </button>
              {categories.map((c) => (
                <button
                  key={c.slug}
                  type="button"
                  onClick={() => setCategoryFilter(c.slug)}
                  className={`cursor-pointer rounded-full px-3 py-1 font-mono text-[11px] font-bold ${categoryFilter === c.slug ? 'bg-[var(--ed-green)] text-white' : 'border border-[var(--ed-border)] bg-[var(--ed-bg)] text-[var(--ed-text-secondary)]'}`}
                >
                  {c.name.replace(/ Questions$/i, '')} ({c.question_count})
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2.5">
            {questions.map((iq) => {
              const open = expandedId === iq.id;
              return (
                <div key={iq.id} className="ed-card overflow-hidden">
                  <div className="flex items-start justify-between gap-3 p-4">
                    <button type="button" onClick={() => setExpandedId(open ? null : iq.id)} className="flex-1 cursor-pointer text-left">
                      <div className="flex flex-wrap items-center gap-2 font-mono text-[10.5px]">
                        <span className="rounded bg-[var(--ed-green-soft)] px-2 py-0.5 font-bold text-[var(--ed-green)]">{iq.topic}</span>
                        <span className="rounded border border-[var(--ed-border)] px-2 py-0.5 text-[var(--ed-text-muted)]">{iq.difficulty}</span>
                        <span className="text-[var(--ed-text-muted)]">{iq.verificationStatus}</span>
                      </div>
                      <h2 className="mt-1.5 text-[15.5px] font-bold text-[var(--ed-text)]">{iq.question}</h2>
                    </button>
                    <div className="flex items-center gap-1">
                      <button type="button" aria-label="Bookmark question" onClick={() => handleBookmark(iq)} className="cursor-pointer rounded p-1.5 text-[var(--ed-text-muted)] hover:text-[var(--ed-green)]">
                        <Bookmark className="h-4 w-4" />
                      </button>
                      <button type="button" aria-label="Toggle answer" onClick={() => setExpandedId(open ? null : iq.id)} className="cursor-pointer rounded p-1.5 text-[var(--ed-text-muted)]">
                        {open ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                      </button>
                    </div>
                  </div>
                  {open && (
                    <div className="border-t border-[var(--ed-border)] bg-[var(--ed-bg)] p-4 space-y-2">
                      <div className="ed-eyebrow text-[var(--ed-green)]">EXPECTED MODEL ANSWER ({iq.source})</div>
                      <p className="whitespace-pre-line text-[14px] leading-relaxed text-[var(--ed-text)]">{iq.expectedAnswer}</p>
                      {iq.explanation && <p className="text-[13px] text-[var(--ed-text-secondary)]"><strong>Explanation:</strong> {iq.explanation}</p>}
                      {iq.followUp && <p className="text-[13px] text-[var(--ed-text-secondary)]"><strong>Follow-up:</strong> {iq.followUp}</p>}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {pagination.totalPages > 1 && (
            <div className="flex items-center justify-center gap-3 font-mono text-[12px]">
              <button type="button" disabled={page <= 1} onClick={() => loadQuestions(page - 1)} className="cursor-pointer rounded border border-[var(--ed-border)] bg-[var(--ed-surface)] px-3 py-1.5 disabled:opacity-40">Prev</button>
              <span className="text-[var(--ed-text-muted)]">Page {pagination.page} / {pagination.totalPages} ({pagination.total} Q&amp;As)</span>
              <button type="button" disabled={page >= pagination.totalPages} onClick={() => loadQuestions(page + 1)} className="cursor-pointer rounded border border-[var(--ed-border)] bg-[var(--ed-surface)] px-3 py-1.5 disabled:opacity-40">Next</button>
            </div>
          )}
        </div>
      )}

      {tab === 'mock' && (
        <div className="ed-card p-6">
          {!mockSession ? (
            <div className="py-10 text-center space-y-3">
              <h2 className="text-xl font-bold text-[var(--ed-text)]">One-by-One Mock Interview Session</h2>
              <p className="text-[14px] text-[var(--ed-text-secondary)]">Answer 5 curated questions sequentially, compare against verified model answers, and save your session history.</p>
              <button type="button" onClick={handleStartMock} className="inline-flex cursor-pointer items-center gap-2 rounded-[6px] bg-[var(--ed-green)] px-5 py-2.5 font-mono text-[12.5px] font-bold text-white">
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
                    <div className="font-mono text-[11px] font-bold text-[var(--ed-green)]">Q{idx + 1} • {q.topic} • Self-Rating: {resp?.selfRating || '—'}</div>
                    <div className="font-bold text-[var(--ed-text)]">{q.question}</div>
                    <div className="text-[13px] text-[var(--ed-text-secondary)]"><strong>Your Answer:</strong> {resp?.userAnswer || '(blank)'}</div>
                    <div className="rounded bg-[var(--ed-surface)] p-3 text-[13px] text-[var(--ed-text)]"><strong>Model Answer:</strong> {q.expectedAnswer}</div>
                  </div>
                );
              })}
              <button type="button" onClick={handleStartMock} className="cursor-pointer rounded-[6px] bg-[var(--ed-green)] px-4 py-2 font-mono text-[12px] font-bold text-white">Start Another Session</button>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="font-mono text-[12px] font-bold text-[var(--ed-green)]">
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
                <button type="button" onClick={() => setShowModelAnswer(true)} className="cursor-pointer rounded-[6px] border border-[var(--ed-border)] px-3 py-1.5 font-mono text-[12px] font-bold text-[var(--ed-text)]">
                  Reveal Model Answer
                </button>
                <select value={mockRating} onChange={(e) => setMockRating(e.target.value)} className="h-9 rounded-[6px] border border-[var(--ed-border)] bg-[var(--ed-bg)] px-2.5 font-mono text-[12px]">
                  <option value="NEED_WORK">Self-rate: Needs Work</option>
                  <option value="PARTIAL">Self-rate: Partial</option>
                  <option value="CONFIDENT">Self-rate: Confident</option>
                </select>
                <button type="button" onClick={handleSubmitMockAnswer} className="cursor-pointer rounded-[6px] bg-[var(--ed-green)] px-4 py-1.5 font-mono text-[12px] font-bold text-white">
                  Save &amp; Next
                </button>
              </div>
              {showModelAnswer && (
                <div className="rounded-[8px] border border-[var(--ed-green-border)] bg-[var(--ed-green-soft)] p-4 text-[14px] text-[var(--ed-text)]">
                  <div className="ed-eyebrow text-[var(--ed-green)]">VERIFIED MODEL ANSWER (NO EXTERNAL AI USED)</div>
                  <p className="mt-1.5 whitespace-pre-line">{currentMockQ.expectedAnswer}</p>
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
              <button type="button" onClick={onRequireAuth} className="mt-3 cursor-pointer rounded-[6px] bg-[var(--ed-green)] px-4 py-2 font-mono text-xs font-bold text-white">Sign In</button>
            </div>
          ) : history.length === 0 ? (
            <div className="py-8 text-center text-sm text-[var(--ed-text-muted)]">No mock sessions recorded yet.</div>
          ) : (
            <div className="divide-y divide-[var(--ed-border)]">
              {history.map((s) => (
                <div key={s.id} className="flex flex-wrap items-center justify-between gap-2 py-3 text-[13.5px]">
                  <div>
                    <div className="font-bold text-[var(--ed-text)]">{s.categorySlug || 'Mixed Categories'} • {s.difficulty || 'All Levels'}</div>
                    <div className="font-mono text-[11px] text-[var(--ed-text-muted)]">{s.startedAt}</div>
                  </div>
                  <div className="font-mono text-[12px] font-bold text-[var(--ed-green)]">{s.answeredCount}/{s.questionCount} answered • {s.status}</div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {tab === 'resources' && (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          <div className="ed-card md:col-span-2 lg:col-span-3 flex flex-wrap items-center justify-between gap-3 p-5">
            <div>
              <h2 className="text-lg font-bold text-[var(--ed-text)]">{PLACEMENT_DRIVE_FOLDER.name}</h2>
              <p className="text-[13px] text-[var(--ed-text-secondary)]">External Google Drive PDF handbooks (links open externally).</p>
            </div>
            <a href={PLACEMENT_DRIVE_FOLDER.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-[6px] bg-[var(--ed-green)] px-4 py-2 font-mono text-[12px] font-bold text-white">
              <FolderOpen className="h-4 w-4" />
              <span>Open Drive Folder</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>
          {PLACEMENT_DRIVE_RESOURCES.map((res) => (
            <div key={res.id} className="ed-card flex flex-col justify-between p-4">
              <div>
                <div className="flex justify-between font-mono text-[10.5px]">
                  <span className="rounded bg-[var(--ed-green-soft)] px-2 py-0.5 font-bold text-[var(--ed-green)]">{res.category}</span>
                  <span className="text-[var(--ed-text-muted)]">{res.size}</span>
                </div>
                <div className="mt-2 flex items-start gap-2 font-bold text-[15px] text-[var(--ed-text)]">
                  <FileText className="mt-0.5 h-4 w-4 shrink-0 text-[var(--ed-green)]" />
                  <span>{res.title}</span>
                </div>
                <p className="mt-1 text-[13px] text-[var(--ed-text-secondary)]">{res.summary}</p>
              </div>
              <a href={res.url} target="_blank" rel="noopener noreferrer" className="mt-3 inline-flex items-center justify-center gap-1.5 rounded-[6px] bg-[var(--ed-green)] py-1.5 font-mono text-[11.5px] font-bold text-white">
                <span>Open PDF</span>
                <ExternalLink className="h-3 w-3" />
              </a>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
