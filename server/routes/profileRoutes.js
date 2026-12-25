import crypto from 'node:crypto';
import { safeJsonParse } from '../db.js';
import { readJsonBody, sendJson, HttpError } from '../httpUtils.js';
import { requireAuth } from '../auth.js';

export function registerProfileRoutes({ route, db }) {
  // Unified Student Profile & Placement Readiness Dashboard
  route('GET', /^\/api\/v1\/me\/profile$/, async ({ res, user }) => {
    requireAuth(user);
    const academic = db.prepare(`
      SELECT uap.*, p.code AS program_code, p.name AS program_name,
             r.code AS regulation_code, r.label AS regulation_label,
             sem.semester_number, sem.year_number, sem.title AS semester_title
      FROM user_academic_profiles uap
      LEFT JOIN academic_programs p ON p.id = uap.program_id
      LEFT JOIN academic_regulations r ON r.id = uap.regulation_id
      LEFT JOIN semesters sem ON sem.id = uap.selected_semester_id
      WHERE uap.user_id = ?
    `).get(user.id);

    const skills = db.prepare('SELECT id, skill_name, skill_type, proficiency FROM user_skills WHERE user_id = ? ORDER BY skill_name').all(user.id);

    // Roll-up metrics across ALL 4 modules
    const topicsTotal = academic
      ? db.prepare(`
          SELECT COUNT(*) AS cnt FROM topics t
          JOIN chapters c ON c.id = t.chapter_id
          JOIN units u ON u.id = c.unit_id
          JOIN subject_semesters ss ON ss.subject_id = u.subject_id
          WHERE ss.semester_id = ?
        `).get(academic.selected_semester_id).cnt
      : 0;

    const topicsCompleted = academic
      ? db.prepare(`
          SELECT COUNT(*) AS cnt FROM user_topic_progress utp
          JOIN topics t ON t.id = utp.topic_id
          JOIN chapters c ON c.id = t.chapter_id
          JOIN units u ON u.id = c.unit_id
          JOIN subject_semesters ss ON ss.subject_id = u.subject_id
          WHERE utp.user_id = ? AND utp.status = 'COMPLETED' AND ss.semester_id = ?
        `).get(user.id, academic.selected_semester_id).cnt
      : 0;

    const codingTotal = db.prepare('SELECT COUNT(*) AS cnt FROM coding_questions WHERE is_published = 1').get().cnt;
    const codingSolved = db.prepare(`SELECT COUNT(DISTINCT question_id) AS cnt FROM user_question_submissions WHERE user_id = ? AND verdict = 'ACCEPTED'`).get(user.id).cnt;

    const docsTotal = db.prepare('SELECT COUNT(*) AS cnt FROM documentation_topics').get().cnt;
    const docsCompleted = db.prepare('SELECT COUNT(*) AS cnt FROM documentation_progress WHERE user_id = ? AND is_completed = 1').get(user.id).cnt;

    const mockSessionsCount = db.prepare('SELECT COUNT(*) AS cnt FROM mock_interview_sessions WHERE user_id = ?').get(user.id).cnt;
    const latestResumeScore = db.prepare('SELECT overall_score, created_at FROM resume_analyses WHERE user_id = ? ORDER BY created_at DESC LIMIT 1').get(user.id) || null;
    const resumeHistory = db.prepare(`
      SELECT ra.id, ra.overall_score, ra.created_at, r.title AS resume_title, rv.version_number
      FROM resume_analyses ra
      JOIN resume_versions rv ON rv.id = ra.resume_version_id
      JOIN student_resumes r ON r.id = rv.resume_id
      WHERE ra.user_id = ?
      ORDER BY ra.created_at DESC LIMIT 10
    `).all(user.id);

    const bookmarks = db.prepare('SELECT id, bookmark_type, target_id, title, meta, route_json, created_at FROM user_bookmarks WHERE user_id = ? ORDER BY created_at DESC').all(user.id)
      .map((b) => ({ ...b, route: safeJsonParse(b.route_json, {}) }));

    const checklistMap = academic ? safeJsonParse(academic.company_prep_checklist_json, {}) : {};
    const companiesPrepared = Object.keys(checklistMap).filter((k) => (checklistMap[k] || []).length > 0).length;
    const companiesTotal = db.prepare('SELECT COUNT(*) AS cnt FROM companies').get().cnt;

    sendJson(res, 200, {
      user: { id: user.id, email: user.email, fullName: user.fullName, roles: user.roles },
      academicProfile: academic ? {
        programId: academic.program_id,
        programCode: academic.program_code,
        programName: academic.program_name,
        regulationId: academic.regulation_id,
        regulationCode: academic.regulation_code,
        regulationLabel: academic.regulation_label,
        semesterNumber: academic.semester_number,
        yearNumber: academic.year_number,
        semesterTitle: academic.semester_title,
        cgpa: academic.cgpa,
      } : null,
      skills,
      readiness: {
        academic: { completed: topicsCompleted, total: topicsTotal, pct: topicsTotal ? Math.round((topicsCompleted / topicsTotal) * 100) : 0 },
        dsa: { solved: codingSolved, total: codingTotal, pct: codingTotal ? Math.round((codingSolved / codingTotal) * 100) : 0 },
        techDocs: { completed: docsCompleted, total: docsTotal, pct: docsTotal ? Math.round((docsCompleted / docsTotal) * 100) : 0 },
        interview: { mockSessionsCompleted: mockSessionsCount },
        resume: { latestScore: latestResumeScore?.overall_score ?? null, lastAnalyzedAt: latestResumeScore?.created_at ?? null, history: resumeHistory },
        companyPrep: { companiesStarted: companiesPrepared, totalCompanies: companiesTotal },
      },
      bookmarks,
    });
  });

  // Add/update user skills
  route('PUT', /^\/api\/v1\/me\/skills$/, async ({ req, res, user }) => {
    requireAuth(user);
    const body = await readJsonBody(req);
    const skills = Array.isArray(body.skills) ? body.skills : [];
    db.prepare('DELETE FROM user_skills WHERE user_id = ?').run(user.id);
    const ins = db.prepare('INSERT OR IGNORE INTO user_skills (id, user_id, skill_name, skill_type, proficiency) VALUES (?, ?, ?, ?, ?)');
    for (const s of skills.slice(0, 80)) {
      const name = String(typeof s === 'string' ? s : s.name || '').trim();
      if (!name) continue;
      ins.run(crypto.randomUUID(), user.id, name, s.type || 'TECHNICAL', s.proficiency || 'Intermediate');
    }
    sendJson(res, 200, { ok: true });
  });

  // Bookmarks CRUD
  route('GET', /^\/api\/v1\/me\/bookmarks$/, async ({ res, user }) => {
    requireAuth(user);
    const rows = db.prepare('SELECT id, bookmark_type, target_id, title, meta, route_json, created_at FROM user_bookmarks WHERE user_id = ? ORDER BY created_at DESC').all(user.id)
      .map((b) => ({ ...b, route: safeJsonParse(b.route_json, {}) }));
    sendJson(res, 200, { bookmarks: rows });
  });

  route('POST', /^\/api\/v1\/me\/bookmarks$/, async ({ req, res, user }) => {
    requireAuth(user);
    const body = await readJsonBody(req);
    const type = String(body.bookmarkType || '').toUpperCase();
    const valid = ['SUBJECT', 'TOPIC', 'STUDY_MATERIAL', 'CODING_QUESTION', 'TECH_DOC', 'INTERVIEW_QUESTION', 'COMPANY'];
    if (!valid.includes(type) || !body.targetId || !body.title) {
      throw new HttpError(400, 'Valid bookmarkType, targetId, and title are required.', 'INVALID_BOOKMARK');
    }
    const id = crypto.randomUUID();
    db.prepare(`
      INSERT OR REPLACE INTO user_bookmarks (id, user_id, bookmark_type, target_id, title, meta, route_json)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).run(id, user.id, type, String(body.targetId), String(body.title).slice(0, 200), body.meta || null, JSON.stringify(body.route || {}));
    sendJson(res, 201, { id, ok: true });
  });

  route('DELETE', /^\/api\/v1\/me\/bookmarks\/([^/]+)$/, async ({ res, params, user }) => {
    requireAuth(user);
    const id = decodeURIComponent(params[0]);
    db.prepare('DELETE FROM user_bookmarks WHERE (id = ? OR target_id = ?) AND user_id = ?').run(id, id, user.id);
    sendJson(res, 200, { ok: true });
  });
}
