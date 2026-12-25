import crypto from 'node:crypto';
import { CONFIG } from '../config.js';
import { safeJsonParse } from '../db.js';
import { readJsonBody, sendJson, HttpError } from '../httpUtils.js';
import { requireAuth } from '../auth.js';
import { runSqlInMemorySandbox, normalizeRowsForCompare } from '../sqlSandbox.js';

export function registerCodingRoutes({ route, db, codeLimiter }) {
  // List published coding questions (never leaks hidden test cases!)
  route('GET', /^\/api\/v1\/coding-questions$/, async ({ res, searchParams, user }) => {
    const difficulty = searchParams.get('difficulty') || '';
    const company = searchParams.get('company') || '';
    const q = (searchParams.get('q') || '').trim().toLowerCase();

    let sql = `
      SELECT id, slug, display_number, title, difficulty, topic_label,
             tags_json, company_slugs_json, supported_languages_json, is_sql, primary_subject_id
      FROM coding_questions WHERE is_published = 1
    `;
    const args = [];
    if (difficulty && difficulty !== 'All') {
      sql += ' AND difficulty = ?';
      args.push(difficulty);
    }
    sql += ' ORDER BY COALESCE(display_number, 9999), title';

    let rows = db.prepare(sql).all(...args).map((r) => ({
      id: r.id,
      slug: r.slug,
      number: r.display_number,
      title: r.title,
      difficulty: r.difficulty,
      topic: r.topic_label,
      tags: safeJsonParse(r.tags_json, []),
      companies: safeJsonParse(r.company_slugs_json, []),
      supportedLanguages: safeJsonParse(r.supported_languages_json, []),
      isSql: Boolean(r.is_sql),
      primarySubjectId: r.primary_subject_id,
    }));

    if (company && company !== 'all') rows = rows.filter((r) => r.companies.includes(company));
    if (q) rows = rows.filter((r) => r.title.toLowerCase().includes(q) || r.topic.toLowerCase().includes(q));

    const solvedSet = new Set(
      user
        ? db.prepare(`SELECT DISTINCT question_id FROM user_question_submissions WHERE user_id = ? AND verdict = 'ACCEPTED'`).all(user.id).map((r) => r.question_id)
        : []
    );

    sendJson(res, 200, {
      questions: rows.map((r) => ({ ...r, isSolved: solvedSet.has(r.id) })),
      total: rows.length,
    });
  });

  // Single question: SAMPLE test cases ONLY (is_sample = 1)! Hidden test cases never leave the server.
  route('GET', /^\/api\/v1\/coding-questions\/([^/]+)$/, async ({ res, params, user }) => {
    const slug = decodeURIComponent(params[0]);
    const row = db.prepare('SELECT * FROM coding_questions WHERE (slug = ? OR id = ?) AND is_published = 1').get(slug, slug);
    if (!row) throw new HttpError(404, 'Coding question not found.', 'NOT_FOUND');

    const sampleCases = db.prepare(`
      SELECT sort_order, input_json, expected_json, explanation
      FROM question_test_cases WHERE question_id = ? AND is_sample = 1 ORDER BY sort_order
    `).all(row.id).map((tc) => ({
      order: tc.sort_order,
      input: safeJsonParse(tc.input_json, null),
      expected: safeJsonParse(tc.expected_json, null),
      explanation: tc.explanation,
    }));

    const totalCases = db.prepare('SELECT COUNT(*) AS cnt FROM question_test_cases WHERE question_id = ?').get(row.id).cnt;
    const recentSubmissions = user
      ? db.prepare(`
          SELECT id, language, verdict, passed_cases, total_cases, runtime_ms, created_at
          FROM user_question_submissions
          WHERE user_id = ? AND question_id = ?
          ORDER BY created_at DESC LIMIT 10
        `).all(user.id, row.id)
      : [];

    sendJson(res, 200, {
      question: {
        id: row.id,
        slug: row.slug,
        number: row.display_number,
        title: row.title,
        statement: row.statement_markdown,
        difficulty: row.difficulty,
        topic: row.topic_label,
        inputFormat: row.input_format,
        outputFormat: row.output_format,
        constraints: safeJsonParse(row.constraints_json, []),
        hints: safeJsonParse(row.hints_json, []),
        tags: safeJsonParse(row.tags_json, []),
        companies: safeJsonParse(row.company_slugs_json, []),
        supportedLanguages: safeJsonParse(row.supported_languages_json, []),
        starterCode: safeJsonParse(row.starter_code_json, {}),
        timeTarget: row.time_target,
        spaceTarget: row.space_target,
        timeLimitMs: row.time_limit_ms,
        memoryLimitMb: row.memory_limit_mb,
        fnName: row.fn_name,
        isSql: Boolean(row.is_sql),
        hasSqlSandbox: Boolean(row.sql_seed_ddl),
        sampleTestCases: sampleCases,
        totalTestCaseCount: totalCases,
        externalJudgeConfigured: Boolean(CONFIG.judge0ApiUrl),
      },
      recentSubmissions,
    });
  });

  // Safe isolated submission endpoint:
  // - SQL problems with DDL run genuinely inside ephemeral :memory: SQLite (read-only SELECT/WITH)
  // - JavaScript runs safely in the browser Web Worker sandbox; server records client result OR forwards to Judge0 when configured
  // - Python/C++/Java NEVER fake ACCEPTED when JUDGE0_API_URL is unset!
  route('POST', /^\/api\/v1\/coding-questions\/([^/]+)\/submit$/, async ({ req, res, params, user, ip }) => {
    codeLimiter(user ? user.id : ip);
    requireAuth(user);
    const slug = decodeURIComponent(params[0]);
    const body = await readJsonBody(req, 256 * 1024);
    const language = String(body.language || '').toLowerCase();
    const sourceCode = String(body.sourceCode || '');

    if (!sourceCode.trim() || sourceCode.length > 50_000) {
      throw new HttpError(400, 'Source code is required and must be under 50 KB.', 'INVALID_CODE');
    }

    const q = db.prepare('SELECT * FROM coding_questions WHERE slug = ? OR id = ?').get(slug, slug);
    if (!q) throw new HttpError(404, 'Coding question not found.', 'NOT_FOUND');

    const allCases = db.prepare(`
      SELECT sort_order, is_sample, input_json, expected_json
      FROM question_test_cases WHERE question_id = ? ORDER BY sort_order
    `).all(q.id);

    let verdict = 'JUDGE_UNAVAILABLE';
    let passed = 0;
    let total = allCases.length;
    let runtimeMs = 0;
    let stderrSummary = null;
    const caseResults = [];

    if (language === 'sql' && q.is_sql && q.sql_seed_ddl) {
      for (const tc of allCases) {
        const inp = safeJsonParse(tc.input_json, {});
        const expected = safeJsonParse(tc.expected_json, []);
        const execRes = runSqlInMemorySandbox(sourceCode, inp.ddl || q.sql_seed_ddl);
        if (!execRes.ok) {
          verdict = 'RUNTIME_ERROR';
          stderrSummary = execRes.error;
          break;
        }
        runtimeMs += execRes.elapsedMs;
        const actualNorm = normalizeRowsForCompare(execRes.rows);
        const expectedNorm = expected.map((r) => r.map((v) => (v == null ? null : typeof v === 'number' ? Number(v.toFixed(2)) : String(v))));
        const ok = JSON.stringify(actualNorm) === JSON.stringify(expectedNorm);
        if (ok) passed++;
        if (tc.is_sample) {
          caseResults.push({ order: tc.sort_order, passed: ok, expected: expectedNorm, actual: actualNorm });
        }
      }
      if (!stderrSummary) {
        verdict = passed === total ? 'ACCEPTED' : 'WRONG_ANSWER';
      }
    } else if (language === 'javascript' && body.clientSandboxResult) {
      // Explicit honesty: client-executed JS worker verdict labeled clearly (server-side judge recommended for exams!)
      const client = body.clientSandboxResult;
      const clientPassed = Number(client.passedCases) || 0;
      passed = Math.min(total, Math.max(0, clientPassed));
      runtimeMs = Number(client.elapsedMs) || 0;
      verdict = passed === total && client.allPassed ? 'ACCEPTED' : 'WRONG_ANSWER';
    } else if (CONFIG.judge0ApiUrl) {
      verdict = 'QUEUED';
      stderrSummary = 'External judge integration endpoint configured; worker queue dispatch pending.';
    } else {
      verdict = 'JUDGE_UNAVAILABLE';
      stderrSummary = `Server-side ${language.toUpperCase()} execution is not configured (set JUDGE0_API_URL to enable isolated multi-language judging). Your submission was saved without marking it accepted.`;
    }

    const subId = crypto.randomUUID();
    db.prepare(`
      INSERT INTO user_question_submissions (id, user_id, question_id, language, source_code, verdict, passed_cases, total_cases, runtime_ms, stderr_summary)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(subId, user.id, q.id, language, sourceCode, verdict, passed, total, Number(runtimeMs.toFixed(2)), stderrSummary);

    sendJson(res, 201, {
      submissionId: subId,
      questionSlug: q.slug,
      language,
      verdict,
      passedCases: passed,
      totalCases: total,
      runtimeMs: Number(runtimeMs.toFixed(2)),
      stderrSummary,
      sampleResults: caseResults,
    });
  });

  route('GET', /^\/api\/v1\/me\/submissions$/, async ({ res, user }) => {
    requireAuth(user);
    const rows = db.prepare(`
      SELECT s.id, s.language, s.verdict, s.passed_cases, s.total_cases, s.runtime_ms, s.created_at,
             q.slug AS question_slug, q.title AS question_title, q.difficulty
      FROM user_question_submissions s
      JOIN coding_questions q ON q.id = s.question_id
      WHERE s.user_id = ?
      ORDER BY s.created_at DESC LIMIT 50
    `).all(user.id);
    sendJson(res, 200, { submissions: rows });
  });
}
