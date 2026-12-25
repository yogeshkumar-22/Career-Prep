import crypto from 'node:crypto';
import { safeJsonParse } from '../db.js';
import { readJsonBody, sendJson, parsePagination, HttpError } from '../httpUtils.js';
import { requireAuth } from '../auth.js';

export function registerInterviewRoutes({ route, db }) {
  route('GET', /^\/api\/v1\/interview\/categories$/, async ({ res }) => {
    const rows = db.prepare(`
      SELECT c.id, c.slug, c.name, c.description, c.sort_order,
             (SELECT COUNT(*) FROM interview_questions q WHERE q.category_id = c.id) AS question_count
      FROM interview_categories c ORDER BY c.sort_order
    `).all();
    sendJson(res, 200, { categories: rows });
  });

  route('GET', /^\/api\/v1\/interview\/questions$/, async ({ res, searchParams }) => {
    const category = searchParams.get('category') || '';
    const topic = searchParams.get('topic') || '';
    const difficulty = searchParams.get('difficulty') || '';
    const q = (searchParams.get('q') || '').trim().toLowerCase();
    const { page, limit, offset } = parsePagination(searchParams, 30, 100);

    const where = [];
    const args = [];
    if (category && category !== 'all') {
      where.push('iq.category_id = ?');
      args.push(category);
    }
    if (topic && topic !== 'All') {
      where.push('iq.topic = ?');
      args.push(topic);
    }
    if (difficulty && difficulty !== 'All') {
      where.push('iq.difficulty = ?');
      args.push(difficulty);
    }
    if (q) {
      where.push('(lower(iq.question_text) LIKE ? OR lower(iq.expected_answer) LIKE ? OR lower(iq.company_names_json) LIKE ?)');
      const like = `%${q}%`;
      args.push(like, like, like);
    }
    const whereSql = where.length ? `WHERE ${where.join(' AND ')}` : '';
    const total = db.prepare(`SELECT COUNT(*) AS cnt FROM interview_questions iq ${whereSql}`).get(...args).cnt;
    const rows = db.prepare(`
      SELECT iq.*, c.name AS category_name
      FROM interview_questions iq
      JOIN interview_categories c ON c.id = iq.category_id
      ${whereSql}
      ORDER BY iq.verification_status = 'CURATED_REFERENCE' DESC, iq.id
      LIMIT ? OFFSET ?
    `).all(...args, limit, offset);

    sendJson(res, 200, {
      questions: rows.map(formatIq),
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    });
  });

  // Random interview practice
  route('GET', /^\/api\/v1\/interview\/random$/, async ({ res, searchParams }) => {
    const category = searchParams.get('category') || '';
    const difficulty = searchParams.get('difficulty') || '';
    const count = Math.min(20, Math.max(1, Number(searchParams.get('count') || 5)));

    const where = [];
    const args = [];
    if (category && category !== 'all') { where.push('category_id = ?'); args.push(category); }
    if (difficulty && difficulty !== 'All') { where.push('difficulty = ?'); args.push(difficulty); }
    const whereSql = where.length ? `WHERE ${where.join(' AND ')}` : '';
    const rows = db.prepare(`SELECT * FROM interview_questions ${whereSql} ORDER BY RANDOM() LIMIT ?`).all(...args, count);
    sendJson(res, 200, { questions: rows.map(formatIq) });
  });

  // Mock interview session lifecycle
  route('POST', /^\/api\/v1\/interview\/mock-sessions$/, async ({ req, res, user }) => {
    requireAuth(user);
    const body = await readJsonBody(req);
    const categorySlug = body.category && body.category !== 'all' ? String(body.category) : null;
    const difficulty = body.difficulty && body.difficulty !== 'All' ? String(body.difficulty) : null;
    const count = Math.min(15, Math.max(3, Number(body.count || 5)));

    const where = [];
    const args = [];
    if (categorySlug) { where.push('category_id = ?'); args.push(categorySlug); }
    if (difficulty) { where.push('difficulty = ?'); args.push(difficulty); }
    const whereSql = where.length ? `WHERE ${where.join(' AND ')}` : '';
    const selected = db.prepare(`SELECT * FROM interview_questions ${whereSql} ORDER BY RANDOM() LIMIT ?`).all(...args, count);
    if (!selected.length) throw new HttpError(404, 'No questions match the selected filters.', 'NO_QUESTIONS');

    const sessionId = crypto.randomUUID();
    db.prepare(`
      INSERT INTO mock_interview_sessions (id, user_id, category_slug, difficulty, question_ids_json, responses_json, current_index, status)
      VALUES (?, ?, ?, ?, ?, '[]', 0, 'IN_PROGRESS')
    `).run(sessionId, user.id, categorySlug, difficulty, JSON.stringify(selected.map((s) => s.id)));

    sendJson(res, 201, {
      session: {
        id: sessionId,
        categorySlug,
        difficulty,
        status: 'IN_PROGRESS',
        currentIndex: 0,
        questions: selected.map(formatIq),
        responses: [],
      },
    });
  });

  route('POST', /^\/api\/v1\/interview\/mock-sessions\/([^/]+)\/answer$/, async ({ req, res, params, user }) => {
    requireAuth(user);
    const sessionId = decodeURIComponent(params[0]);
    const session = db.prepare('SELECT * FROM mock_interview_sessions WHERE id = ? AND user_id = ?').get(sessionId, user.id);
    if (!session) throw new HttpError(404, 'Mock interview session not found.', 'NOT_FOUND');

    const body = await readJsonBody(req);
    const questionId = String(body.questionId || '');
    const userAnswer = String(body.userAnswer || '').trim();
    const selfRating = ['NEED_WORK', 'PARTIAL', 'CONFIDENT'].includes(body.selfRating) ? body.selfRating : 'PARTIAL';

    const questionIds = safeJsonParse(session.question_ids_json, []);
    const responses = safeJsonParse(session.responses_json, []).filter((r) => r.questionId !== questionId);
    responses.push({
      questionId,
      userAnswer,
      selfRating,
      answeredAt: new Date().toISOString(),
      // Optional AI feedback explicitly NOT fabricated when no AI key configured!
      aiFeedback: null,
      aiFeedbackNote: 'No external AI feedback provider configured; review against the verified model answer below.',
    });

    const isComplete = responses.length >= questionIds.length;
    const nextIdx = Math.min(questionIds.length - 1, responses.length);
    db.prepare(`
      UPDATE mock_interview_sessions
      SET responses_json = ?, current_index = ?, status = ?, completed_at = ?
      WHERE id = ?
    `).run(
      JSON.stringify(responses),
      nextIdx,
      isComplete ? 'COMPLETED' : 'IN_PROGRESS',
      isComplete ? new Date().toISOString() : null,
      sessionId
    );

    sendJson(res, 200, { sessionId, status: isComplete ? 'COMPLETED' : 'IN_PROGRESS', responses, currentIndex: nextIdx });
  });

  route('GET', /^\/api\/v1\/me\/mock-sessions$/, async ({ res, user }) => {
    requireAuth(user);
    const rows = db.prepare(`
      SELECT id, category_slug, difficulty, question_ids_json, responses_json, status, started_at, completed_at
      FROM mock_interview_sessions WHERE user_id = ? ORDER BY started_at DESC LIMIT 20
    `).all(user.id).map((r) => ({
      id: r.id,
      categorySlug: r.category_slug,
      difficulty: r.difficulty,
      questionCount: safeJsonParse(r.question_ids_json, []).length,
      answeredCount: safeJsonParse(r.responses_json, []).length,
      status: r.status,
      startedAt: r.started_at,
      completedAt: r.completed_at,
    }));
    sendJson(res, 200, { sessions: rows });
  });
}

function formatIq(row) {
  return {
    id: row.id,
    categoryId: row.category_id,
    categoryName: row.category_name || row.category_id,
    topic: row.topic,
    difficulty: row.difficulty,
    title: row.title,
    question: row.question_text,
    expectedAnswer: row.expected_answer,
    explanation: row.explanation,
    example: row.example_text,
    followUp: row.follow_up,
    relatedProblemSlug: row.related_problem_slug,
    companies: safeJsonParse(row.company_names_json, []),
    source: row.source_label,
    verificationStatus: row.verification_status,
  };
}
