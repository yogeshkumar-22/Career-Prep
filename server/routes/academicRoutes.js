import { safeJsonParse } from '../db.js';
import { readJsonBody, sendJson, HttpError } from '../httpUtils.js';
import { requireAuth } from '../auth.js';

export function registerAcademicRoutes({ route, db }) {
  // Public catalog: university -> institution -> programs -> regulations -> semesters
  route('GET', /^\/api\/v1\/catalog\/academic$/, async ({ res }) => {
    const universities = db.prepare('SELECT * FROM universities').all();
    const institutions = db.prepare('SELECT * FROM institutions').all();
    const programs = db.prepare(`
      SELECT id, institution_id, degree, code, legacy_code_aliases_json, name, program_group, duration_years, total_semesters
      FROM academic_programs WHERE is_active = 1 ORDER BY id
    `).all().map((p) => ({
      ...p,
      legacyCodeAliases: safeJsonParse(p.legacy_code_aliases_json, []),
    }));
    const regulations = db.prepare(`
      SELECT r.id, r.program_id, r.code, r.label, r.admission_batches_json, r.is_latest_published, r.is_reference_seed,
             r.verification_status, r.notes,
             sd.source_url AS curriculum_url, sd.title AS curriculum_title, sd.can_download
      FROM academic_regulations r
      LEFT JOIN source_documents sd ON sd.id = r.curriculum_source_doc_id
      ORDER BY r.is_reference_seed ASC, r.is_latest_published DESC, r.code DESC
    `).all().map((r) => ({
      ...r,
      admissionBatches: safeJsonParse(r.admission_batches_json, []),
    }));
    const materialCategories = db.prepare('SELECT id, code, label, description FROM material_categories ORDER BY id').all();
    const outcomes = db.prepare('SELECT program_id, outcome_type, code, title, statement, source_url FROM program_outcomes ORDER BY outcome_type, code').all();

    sendJson(res, 200, { universities, institutions, programs, regulations, materialCategories, outcomes });
  });

  // Dynamic semester list for any regulation (zero frontend hardcoding)
  route('GET', /^\/api\/v1\/catalog\/regulations\/([^/]+)\/semesters$/, async ({ res, params }) => {
    const regId = decodeURIComponent(params[0]);
    const semesters = db.prepare(`
      SELECT s.id, s.semester_number, s.year_number, s.title, s.summary, s.total_credits, s.is_published,
             (SELECT COUNT(*) FROM subject_semesters ss WHERE ss.semester_id = s.id) AS subject_count
      FROM semesters s WHERE s.regulation_id = ? ORDER BY s.semester_number
    `).all(regId);
    if (!semesters.length) throw new HttpError(404, 'Regulation not found.', 'NOT_FOUND');
    sendJson(res, 200, { regulationId: regId, semesters });
  });

  // Student's academic profile (selected program, regulation, semester, CGPA)
  route('GET', /^\/api\/v1\/me\/academic-profile$/, async ({ res, user }) => {
    requireAuth(user);
    const profile = db.prepare(`
      SELECT uap.*, p.code AS program_code, p.name AS program_name,
             r.code AS regulation_code, r.label AS regulation_label, r.verification_status AS regulation_status,
             sem.semester_number, sem.year_number, sem.title AS semester_title
      FROM user_academic_profiles uap
      JOIN academic_programs p ON p.id = uap.program_id
      JOIN academic_regulations r ON r.id = uap.regulation_id
      JOIN semesters sem ON sem.id = uap.selected_semester_id
      WHERE uap.user_id = ?
    `).get(user.id);
    sendJson(res, 200, { profile: profile || null });
  });

  route('PUT', /^\/api\/v1\/me\/academic-profile$/, async ({ req, res, user }) => {
    requireAuth(user);
    const body = await readJsonBody(req);
    const programId = String(body.programId || '').trim();
    const regulationId = String(body.regulationId || '').trim();
    const semesterNumber = Number(body.semesterNumber);
    const cgpa = body.cgpa === '' || body.cgpa == null ? null : Number(body.cgpa);

    if (!programId || !regulationId || !Number.isInteger(semesterNumber) || semesterNumber < 1 || semesterNumber > 12) {
      throw new HttpError(400, 'programId, regulationId, and valid semesterNumber (1..12) are required.', 'INVALID_PROFILE');
    }
    if (cgpa !== null && (!Number.isFinite(cgpa) || cgpa < 0 || cgpa > 10)) {
      throw new HttpError(400, 'CGPA must be between 0.0 and 10.0.', 'INVALID_CGPA');
    }

    const reg = db.prepare('SELECT id FROM academic_regulations WHERE id = ? AND program_id = ?').get(regulationId, programId);
    if (!reg) throw new HttpError(400, 'Regulation does not belong to selected program.', 'MISMATCHED_REGULATION');

    const sem = db.prepare('SELECT id FROM semesters WHERE regulation_id = ? AND semester_number = ?').get(regulationId, semesterNumber);
    if (!sem) throw new HttpError(404, 'Semester not found for selected regulation.', 'SEMESTER_NOT_FOUND');

    const existing = db.prepare('SELECT user_id FROM user_academic_profiles WHERE user_id = ?').get(user.id);
    if (existing) {
      db.prepare(`
        UPDATE user_academic_profiles
        SET program_id = ?, regulation_id = ?, selected_semester_id = ?, cgpa = ?, admission_year = ?, updated_at = datetime('now')
        WHERE user_id = ?
      `).run(programId, regulationId, sem.id, cgpa, body.admissionYear ? Number(body.admissionYear) : null, user.id);
    } else {
      db.prepare(`
        INSERT INTO user_academic_profiles (user_id, program_id, regulation_id, selected_semester_id, cgpa, admission_year)
        VALUES (?, ?, ?, ?, ?, ?)
      `).run(user.id, programId, regulationId, sem.id, cgpa, body.admissionYear ? Number(body.admissionYear) : null);
    }

    sendJson(res, 200, { ok: true, programId, regulationId, semesterId: sem.id, semesterNumber, cgpa });
  });

  // Dynamic semester-wise subjects loader (supports authenticated profile OR public query params!)
  route('GET', /^\/api\/v1\/academic\/subjects$/, async ({ res, searchParams, user }) => {
    let regulationId = searchParams.get('regulationId') || '';
    let semesterNumber = searchParams.get('semester') ? Number(searchParams.get('semester')) : null;

    if ((!regulationId || !semesterNumber) && user) {
      const prof = db.prepare(`
        SELECT uap.regulation_id, sem.semester_number
        FROM user_academic_profiles uap
        JOIN semesters sem ON sem.id = uap.selected_semester_id
        WHERE uap.user_id = ?
      `).get(user.id);
      if (prof) {
        if (!regulationId) regulationId = prof.regulation_id;
        if (!semesterNumber) semesterNumber = prof.semester_number;
      }
    }

    if (!regulationId) {
      regulationId = 'btech-cse-reg-campusstack-ref';
    }
    if (!semesterNumber) semesterNumber = 1;

    const sem = db.prepare(`
      SELECT id, regulation_id, semester_number, year_number, title, summary, total_credits
      FROM semesters WHERE regulation_id = ? AND semester_number = ?
    `).get(regulationId, semesterNumber);
    if (!sem) {
      sendJson(res, 200, { regulationId, semesterNumber, semester: null, subjects: [] });
      return;
    }

    const rows = db.prepare(`
      SELECT s.id, s.code, s.name, s.overview, s.credits, s.lecture_hours, s.tutorial_hours, s.practical_hours,
             s.course_type, s.elective_classification, s.has_lab_component, s.verification_status, s.source_url,
             ss.is_mandatory, ss.elective_bucket, ss.display_order,
             (SELECT COUNT(*) FROM units u WHERE u.subject_id = s.id) AS unit_count,
             (SELECT COUNT(*) FROM topics t JOIN chapters c ON c.id = t.chapter_id JOIN units u ON u.id = c.unit_id WHERE u.subject_id = s.id) AS topic_count,
             (SELECT COUNT(*) FROM study_materials m WHERE m.subject_id = s.id) AS material_count,
             (SELECT COUNT(DISTINCT qt.question_id) FROM question_topics qt JOIN topics t ON t.id = qt.topic_id JOIN chapters c ON c.id = t.chapter_id JOIN units u ON u.id = c.unit_id WHERE u.subject_id = s.id) AS problem_count
      FROM subject_semesters ss
      JOIN subjects s ON s.id = ss.subject_id
      WHERE ss.semester_id = ?
      ORDER BY ss.display_order, s.code
    `).all(sem.id);

    const progressMap = new Map();
    if (user && rows.length > 0) {
      const doneRows = db.prepare(`
        SELECT u.subject_id, COUNT(utp.topic_id) AS completed
        FROM user_topic_progress utp
        JOIN topics t ON t.id = utp.topic_id
        JOIN chapters c ON c.id = t.chapter_id
        JOIN units u ON u.id = c.unit_id
        WHERE utp.user_id = ? AND utp.status = 'COMPLETED'
        GROUP BY u.subject_id
      `).all(user.id);
      for (const d of doneRows) progressMap.set(d.subject_id, d.completed);
    }

    const subjects = rows.map((s) => {
      const completed = progressMap.get(s.id) || 0;
      return {
        ...s,
        topicsCompleted: completed,
        completionPct: s.topic_count > 0 ? Math.round((completed / s.topic_count) * 100) : 0,
      };
    });

    sendJson(res, 200, { regulationId, semesterNumber, semester: sem, subjects });
  });

  // Complete subject syllabus: overview, COs, objectives, units -> chapters -> topics, materials, coding problems
  route('GET', /^\/api\/v1\/academic\/subjects\/([^/]+)$/, async ({ res, params, user }) => {
    const subjectId = decodeURIComponent(params[0]);
    const subject = db.prepare(`
      SELECT s.*, r.code AS regulation_code, r.label AS regulation_label, r.program_id, r.is_reference_seed
      FROM subjects s
      JOIN academic_regulations r ON r.id = s.regulation_id
      WHERE s.id = ?
    `).get(subjectId);
    if (!subject) throw new HttpError(404, 'Subject not found.', 'NOT_FOUND');

    const completedTopics = new Set(
      user
        ? db.prepare(`SELECT topic_id FROM user_topic_progress WHERE user_id = ? AND status = 'COMPLETED'`).all(user.id).map((r) => r.topic_id)
        : []
    );

    const units = db.prepare('SELECT * FROM units WHERE subject_id = ? ORDER BY unit_number').all(subjectId);
    const enrichedUnits = units.map((u) => {
      const chapters = db.prepare('SELECT * FROM chapters WHERE unit_id = ? ORDER BY chapter_number').all(u.id);
      return {
        ...u,
        chapters: chapters.map((ch) => {
          const topics = db.prepare('SELECT * FROM topics WHERE chapter_id = ? ORDER BY sort_order').all(ch.id);
          return {
            ...ch,
            topics: topics.map((t) => ({
              id: t.id,
              slug: t.slug,
              title: t.title,
              sortOrder: t.sort_order,
              estimatedReadMinutes: t.estimated_read_minutes,
              difficulty: t.difficulty,
              keyTakeaways: safeJsonParse(t.key_takeaways_json, []),
              notesMarkdown: t.notes_markdown,
              codeTitle: t.code_title,
              codeExample: t.code_example,
              codeOutput: t.code_output,
              vivaQuestions: safeJsonParse(t.viva_questions_json, []),
              quiz: safeJsonParse(t.quiz_json, []),
              linkedDocSlug: t.linked_doc_slug,
              linkedProblemSlug: t.linked_problem_slug,
              linkedInterviewTopic: t.linked_interview_topic,
              isCompleted: completedTopics.has(t.id),
              subtopics: db.prepare('SELECT id, sort_order, title, notes_md FROM subtopics WHERE topic_id = ? ORDER BY sort_order').all(t.id),
              materials: db.prepare(`
                SELECT m.id, m.title, m.description, m.body_markdown, m.file_url, m.external_url,
                       m.source_attribution, m.exam_year, m.size_label, m.verification_status,
                       mc.code AS category_code, mc.label AS category_label
                FROM study_materials m
                JOIN material_categories mc ON mc.id = m.category_id
                WHERE m.topic_id = ?
                ORDER BY mc.id, m.title
              `).all(t.id),
            })),
          };
        }),
      };
    });

    const subjectMaterials = db.prepare(`
      SELECT m.id, m.title, m.description, m.body_markdown, m.file_url, m.external_url,
             m.source_attribution, m.exam_year, m.size_label, m.verification_status, m.topic_id,
             mc.code AS category_code, mc.label AS category_label
      FROM study_materials m
      JOIN material_categories mc ON mc.id = m.category_id
      WHERE m.subject_id = ?
      ORDER BY mc.id, m.title
    `).all(subjectId);

    const relatedProblems = db.prepare(`
      SELECT DISTINCT cq.id, cq.slug, cq.display_number, cq.title, cq.difficulty, cq.topic_label
      FROM coding_questions cq
      LEFT JOIN question_topics qt ON qt.question_id = cq.id
      LEFT JOIN topics t ON t.id = qt.topic_id
      LEFT JOIN chapters c ON c.id = t.chapter_id
      LEFT JOIN units u ON u.id = c.unit_id
      WHERE cq.primary_subject_id = ? OR u.subject_id = ?
      ORDER BY cq.display_number
    `).all(subjectId, subjectId);

    const allTopics = enrichedUnits.flatMap((u) => u.chapters.flatMap((c) => c.topics));
    const completedCount = allTopics.filter((t) => t.isCompleted).length;

    const canonicalTechDocs = db.prepare(`
      SELECT dt.id, dt.slug, dt.title, dt.level, dt.estimated_minutes,
             t.slug AS technology_slug, t.name AS technology_name,
             tsm.mapping_type, tsm.confidence
      FROM topic_subject_mappings tsm
      JOIN documentation_topics dt ON dt.id = tsm.doc_topic_id
      JOIN documentation_chapters dc ON dc.id = dt.chapter_id
      JOIN learning_modules lm ON lm.id = dc.learning_module_id
      JOIN learning_paths lp ON lp.id = lm.learning_path_id
      JOIN technologies t ON t.id = lp.technology_id
      WHERE tsm.subject_id = ? AND dt.workflow_status = 'PUBLISHED'
      ORDER BY tsm.mapping_type = 'PRIMARY' DESC, tsm.confidence DESC, dt.title
      LIMIT 16
    `).all(subjectId);

    const externalResources = db.prepare(`
      SELECT DISTINCT er.id, er.title, er.canonical_url, er.resource_type, er.http_status,
             cs.name AS source_name, cl.spdx_code AS license_spdx
      FROM topic_subject_mappings tsm
      JOIN topic_resources tr ON tr.doc_topic_id = tsm.doc_topic_id
      JOIN educational_resources er ON er.id = tr.resource_id
      JOIN content_sources cs ON cs.id = er.source_id
      JOIN content_licenses cl ON cl.id = er.license_id
      WHERE tsm.subject_id = ? AND er.workflow_status IN ('APPROVED','PUBLISHED')
      ORDER BY er.title LIMIT 10
    `).all(subjectId);

    sendJson(res, 200, {
      subject: {
        ...subject,
        objectives: safeJsonParse(subject.objectives_json, []),
        courseOutcomes: safeJsonParse(subject.course_outcomes_json, []),
        textbooks: safeJsonParse(subject.textbooks_json, []),
        referenceBooks: safeJsonParse(subject.reference_books_json, []),
        assessmentStructure: safeJsonParse(subject.assessment_structure_json, null),
      },
      units: enrichedUnits,
      materials: subjectMaterials,
      relatedProblems,
      canonicalTechDocs,
      externalResources,
      progress: {
        topicsCompleted: completedCount,
        topicsTotal: allTopics.length,
        completionPct: allTopics.length > 0 ? Math.round((completedCount / allTopics.length) * 100) : 0,
      },
    });
  });

  // Mark topic completion and roll up user_subject_progress
  route('PUT', /^\/api\/v1\/me\/topics\/([^/]+)\/progress$/, async ({ req, res, params, user }) => {
    requireAuth(user);
    const topicId = decodeURIComponent(params[0]);
    const body = await readJsonBody(req);
    const status = ['NOT_STARTED', 'IN_PROGRESS', 'COMPLETED'].includes(body.status) ? body.status : 'COMPLETED';

    const topicRow = db.prepare(`
      SELECT t.id, u.subject_id
      FROM topics t
      JOIN chapters c ON c.id = t.chapter_id
      JOIN units u ON u.id = c.unit_id
      WHERE t.id = ?
    `).get(topicId);
    if (!topicRow) throw new HttpError(404, 'Topic not found.', 'NOT_FOUND');

    const completedAt = status === 'COMPLETED' ? new Date().toISOString() : null;
    db.prepare(`
      INSERT INTO user_topic_progress (user_id, topic_id, status, completed_at, last_accessed_at)
      VALUES (?, ?, ?, ?, datetime('now'))
      ON CONFLICT (user_id, topic_id) DO UPDATE SET
        status = excluded.status,
        completed_at = excluded.completed_at,
        last_accessed_at = datetime('now')
    `).run(user.id, topicId, status, completedAt);

    // Recompute subject rollup
    const total = db.prepare(`
      SELECT COUNT(*) AS cnt FROM topics t
      JOIN chapters c ON c.id = t.chapter_id
      JOIN units u ON u.id = c.unit_id
      WHERE u.subject_id = ?
    `).get(topicRow.subject_id).cnt;

    const done = db.prepare(`
      SELECT COUNT(*) AS cnt FROM user_topic_progress utp
      JOIN topics t ON t.id = utp.topic_id
      JOIN chapters c ON c.id = t.chapter_id
      JOIN units u ON u.id = c.unit_id
      WHERE utp.user_id = ? AND u.subject_id = ? AND utp.status = 'COMPLETED'
    `).get(user.id, topicRow.subject_id).cnt;

    const pct = total > 0 ? Number(((done / total) * 100).toFixed(2)) : 0;
    db.prepare(`
      INSERT INTO user_subject_progress (user_id, subject_id, topics_completed, topics_total, completion_pct, last_accessed_at, updated_at)
      VALUES (?, ?, ?, ?, ?, datetime('now'), datetime('now'))
      ON CONFLICT (user_id, subject_id) DO UPDATE SET
        topics_completed = excluded.topics_completed,
        topics_total = excluded.topics_total,
        completion_pct = excluded.completion_pct,
        last_accessed_at = datetime('now'),
        updated_at = datetime('now')
    `).run(user.id, topicRow.subject_id, done, total, pct);

    sendJson(res, 200, { topicId, subjectId: topicRow.subject_id, status, topicsCompleted: done, topicsTotal: total, completionPct: pct });
  });
}
