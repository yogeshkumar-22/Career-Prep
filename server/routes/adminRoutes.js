import crypto from 'node:crypto';
import { safeJsonParse } from '../db.js';
import { readJsonBody, sendJson, sanitizeUrl, HttpError } from '../httpUtils.js';
import { requireRole, writeAuditLog } from '../auth.js';

export function registerAdminRoutes({ route, db }) {
  // Dashboard KPI overview
  route('GET', /^\/api\/v1\/admin\/overview$/, async ({ res, user }) => {
    requireRole(user, ['admin', 'moderator']);
    sendJson(res, 200, {
      counts: {
        users: db.prepare('SELECT COUNT(*) AS c FROM users').get().c,
        subjects: db.prepare('SELECT COUNT(*) AS c FROM subjects').get().c,
        studyMaterials: db.prepare('SELECT COUNT(*) AS c FROM study_materials').get().c,
        technologies: db.prepare('SELECT COUNT(*) AS c FROM technologies').get().c,
        docTopics: db.prepare('SELECT COUNT(*) AS c FROM documentation_topics').get().c,
        interviewQuestions: db.prepare('SELECT COUNT(*) AS c FROM interview_questions').get().c,
        codingQuestions: db.prepare('SELECT COUNT(*) AS c FROM coding_questions').get().c,
        companies: db.prepare('SELECT COUNT(*) AS c FROM companies').get().c,
        pendingExperiences: db.prepare(`SELECT COUNT(*) AS c FROM placement_experiences WHERE moderation_status = 'PENDING'`).get().c,
        openReports: db.prepare(`SELECT COUNT(*) AS c FROM content_moderation WHERE status = 'OPEN'`).get().c,
      },
      resumePolicy: safeJsonParse(db.prepare(`SELECT value_json FROM system_settings WHERE key = 'resume_policy'`).get()?.value_json, {}),
      recentAuditLogs: db.prepare(`
        SELECT a.id, a.action, a.entity_type, a.entity_id, a.metadata_json, a.created_at, u.email AS actor_email
        FROM audit_logs a LEFT JOIN users u ON u.id = a.actor_user_id
        ORDER BY a.created_at DESC LIMIT 25
      `).all().map((l) => ({ ...l, metadata: safeJsonParse(l.metadata_json, {}) })),
    });
  });

  // Add Study Material (Admin)
  route('POST', /^\/api\/v1\/admin\/materials$/, async ({ req, res, user }) => {
    requireRole(user, ['admin']);
    const body = await readJsonBody(req);
    const cat = db.prepare('SELECT id FROM material_categories WHERE code = ?').get(String(body.categoryCode || 'PDF_NOTES'));
    if (!cat) throw new HttpError(400, 'Invalid material category.', 'INVALID_CATEGORY');
    const sub = db.prepare('SELECT id FROM subjects WHERE id = ?').get(String(body.subjectId || ''));
    if (!sub) throw new HttpError(400, 'Valid subjectId is required.', 'INVALID_SUBJECT');
    const title = String(body.title || '').trim();
    if (!title) throw new HttpError(400, 'Title is required.', 'INVALID_TITLE');

    const id = crypto.randomUUID();
    db.prepare(`
      INSERT INTO study_materials (id, category_id, subject_id, unit_id, topic_id, title, description, body_markdown, external_url, source_attribution, exam_year, uploaded_by, verification_status)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      id, cat.id, sub.id, body.unitId || null, body.topicId || null,
      title, body.description || null, body.bodyMarkdown || null,
      sanitizeUrl(body.externalUrl), String(body.sourceAttribution || 'Admin Upload'),
      body.examYear ? Number(body.examYear) : null, user.id,
      body.verificationStatus || 'VERIFIED_OFFICIAL'
    );
    writeAuditLog(db, { actorUserId: user.id, action: 'ADMIN_CREATE_MATERIAL', entityType: 'study_material', entityId: id, metadata: { title } });
    sendJson(res, 201, { id, ok: true });
  });

  // Create/manage Tech Docs category (Admin)
  route('POST', /^\/api\/v1\/admin\/technologies$/, async ({ req, res, user }) => {
    requireRole(user, ['admin']);
    const body = await readJsonBody(req);
    const name = String(body.name || '').trim();
    const category = String(body.category || name).trim();
    const slug = String(body.slug || name.toLowerCase().replace(/[^a-z0-9]+/g, '-')).replace(/^-|-$/g, '');
    if (!name || !slug) throw new HttpError(400, 'Name and slug are required.', 'INVALID_TECH');
    const maxOrder = (db.prepare('SELECT MAX(sort_order) AS m FROM technologies').get()?.m || 0) + 1;
    db.prepare(`
      INSERT INTO technologies (id, slug, category, name, badge, summary, sort_order)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).run(slug, slug, category, name, body.badge || 'NEW', body.summary || '', maxOrder);
    writeAuditLog(db, { actorUserId: user.id, action: 'ADMIN_CREATE_TECH', entityType: 'technology', entityId: slug, metadata: { name } });
    sendJson(res, 201, { id: slug, slug, ok: true });
  });

  // Add Interview Question (Admin)
  route('POST', /^\/api\/v1\/admin\/interview-questions$/, async ({ req, res, user }) => {
    requireRole(user, ['admin']);
    const body = await readJsonBody(req);
    const categoryId = String(body.categoryId || 'technical');
    const cat = db.prepare('SELECT id FROM interview_categories WHERE id = ?').get(categoryId);
    if (!cat) throw new HttpError(400, 'Invalid interview categoryId.', 'INVALID_CATEGORY');
    const question = String(body.question || '').trim();
    const expectedAnswer = String(body.expectedAnswer || '').trim();
    if (!question || !expectedAnswer) throw new HttpError(400, 'question and expectedAnswer are required.', 'INVALID_IQ');

    const id = `iq-adm-${crypto.randomUUID().slice(0, 12)}`;
    db.prepare(`
      INSERT INTO interview_questions (id, category_id, topic, difficulty, title, question_text, expected_answer, explanation, company_names_json, source_label, verification_status)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      id, categoryId, String(body.topic || cat.id), String(body.difficulty || 'Core'),
      question.slice(0, 120), question, expectedAnswer, body.explanation || null,
      JSON.stringify(Array.isArray(body.companies) ? body.companies : []),
      String(body.source || 'Admin Curated'), 'CURATED_REFERENCE'
    );
    writeAuditLog(db, { actorUserId: user.id, action: 'ADMIN_CREATE_IQ', entityType: 'interview_question', entityId: id });
    sendJson(res, 201, { id, ok: true });
  });

  // Add Company + Eligibility + Skills (Admin)
  route('POST', /^\/api\/v1\/admin\/companies$/, async ({ req, res, user }) => {
    requireRole(user, ['admin']);
    const body = await readJsonBody(req);
    const name = String(body.name || '').trim();
    if (!name) throw new HttpError(400, 'Company name is required.', 'INVALID_COMPANY');
    const slug = String(body.slug || name.toLowerCase().replace(/[^a-z0-9]+/g, '-')).replace(/^-|-$/g, '');
    const exists = db.prepare('SELECT id FROM companies WHERE slug = ?').get(slug);
    if (exists) throw new HttpError(409, 'Company slug already exists.', 'DUPLICATE_COMPANY');

    db.prepare(`
      INSERT INTO companies (id, slug, name, short_code, industry, official_website, description, tier, last_known_visit_year, source_label, verification_status)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      slug, slug, name, String(body.shortCode || name.slice(0, 4).toUpperCase()),
      body.industry || 'Technology', sanitizeUrl(body.officialWebsite),
      body.description || null, body.tier || 'Campus Recruiter',
      body.lastKnownVisitYear ? Number(body.lastKnownVisitYear) : null,
      String(body.sourceLabel || 'Admin Entry'),
      body.verificationStatus === 'VERIFIED_OFFICIAL' ? 'VERIFIED_OFFICIAL' : 'UNVERIFIED_ADMIN_ENTRY'
    );

    db.prepare(`
      INSERT INTO company_eligibility (id, company_id, min_cgpa, eligible_branches_json, job_types_json, eligibility_notes, source_label, verification_status)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      `elig_${slug}`, slug,
      body.minCgpa != null && body.minCgpa !== '' ? Number(body.minCgpa) : null,
      JSON.stringify(Array.isArray(body.eligibleBranches) ? body.eligibleBranches : ['CSE']),
      JSON.stringify(Array.isArray(body.jobTypes) ? body.jobTypes : ['Full-Time']),
      body.eligibilityNotes || null, String(body.sourceLabel || 'Admin Entry'),
      body.verificationStatus === 'VERIFIED_OFFICIAL' ? 'VERIFIED_OFFICIAL' : 'UNVERIFIED_ADMIN_ENTRY'
    );

    const insSkill = db.prepare('INSERT OR IGNORE INTO company_skill_requirements (id, company_id, skill_name, requirement_type, weight) VALUES (?, ?, ?, ?, ?)');
    for (const sk of (Array.isArray(body.requiredSkills) ? body.requiredSkills : [])) {
      const s = String(sk).trim().toLowerCase();
      if (s) insSkill.run(crypto.randomUUID(), slug, s, 'REQUIRED', 1.5);
    }

    writeAuditLog(db, { actorUserId: user.id, action: 'ADMIN_CREATE_COMPANY', entityType: 'company', entityId: slug, metadata: { name } });
    sendJson(res, 201, { id: slug, slug, name, ok: true });
  });

  // Placement Experiences Moderation Queue (Moderator + Admin)
  route('GET', /^\/api\/v1\/admin\/experiences$/, async ({ res, searchParams, user }) => {
    requireRole(user, ['admin', 'moderator']);
    const status = searchParams.get('status') || 'PENDING';
    const rows = db.prepare(`
      SELECT pe.*, u.email AS author_email
      FROM placement_experiences pe LEFT JOIN users u ON u.id = pe.submitted_by
      WHERE (? = 'ALL' OR pe.moderation_status = ?)
      ORDER BY pe.created_at DESC LIMIT 100
    `).all(status, status).map((e) => ({
      ...e,
      interviewRounds: safeJsonParse(e.interview_rounds_json, []),
      questions: db.prepare('SELECT question_type, question_text FROM placement_experience_questions WHERE experience_id = ?').all(e.id),
    }));
    sendJson(res, 200, { experiences: rows });
  });

  route('PATCH', /^\/api\/v1\/admin\/experiences\/([^/]+)$/, async ({ req, res, params, user }) => {
    requireRole(user, ['admin', 'moderator']);
    const expId = decodeURIComponent(params[0]);
    const body = await readJsonBody(req);
    const status = String(body.moderationStatus || '').toUpperCase();
    if (!['APPROVED', 'REJECTED', 'PENDING'].includes(status)) {
      throw new HttpError(400, 'Invalid moderationStatus (APPROVED, REJECTED, PENDING).', 'INVALID_STATUS');
    }
    const exists = db.prepare('SELECT id FROM placement_experiences WHERE id = ?').get(expId);
    if (!exists) throw new HttpError(404, 'Experience not found.', 'NOT_FOUND');

    const isVerified = status === 'APPROVED' && body.isVerified ? 1 : 0;
    db.prepare(`
      UPDATE placement_experiences
      SET moderation_status = ?, is_verified = ?, moderator_note = ?, updated_at = datetime('now')
      WHERE id = ?
    `).run(status, isVerified, String(body.moderatorNote || '').trim() || null, expId);

    db.prepare(`
      INSERT INTO content_moderation (id, entity_type, entity_id, action_type, reviewed_by, reason, status, resolved_at)
      VALUES (?, 'placement_experience', ?, ?, ?, ?, 'RESOLVED', datetime('now'))
    `).run(crypto.randomUUID(), expId, status === 'APPROVED' ? 'APPROVE' : 'REJECT', user.id, body.moderatorNote || null);

    writeAuditLog(db, { actorUserId: user.id, action: `MODERATE_EXPERIENCE_${status}`, entityType: 'placement_experience', entityId: expId, metadata: { isVerified } });
    sendJson(res, 200, { id: expId, moderationStatus: status, isVerified: Boolean(isVerified) });
  });

  // Content Reports Queue
  route('GET', /^\/api\/v1\/admin\/reports$/, async ({ res, user }) => {
    requireRole(user, ['admin', 'moderator']);
    const rows = db.prepare(`SELECT * FROM content_moderation WHERE action_type = 'REPORT' ORDER BY status = 'OPEN' DESC, created_at DESC LIMIT 100`).all();
    sendJson(res, 200, { reports: rows });
  });

  route('PATCH', /^\/api\/v1\/admin\/reports\/([^/]+)$/, async ({ req, res, params, user }) => {
    requireRole(user, ['admin', 'moderator']);
    const id = decodeURIComponent(params[0]);
    const body = await readJsonBody(req);
    const status = ['RESOLVED', 'DISMISSED', 'OPEN'].includes(body.status) ? body.status : 'RESOLVED';
    db.prepare(`UPDATE content_moderation SET status = ?, reviewed_by = ?, resolved_at = datetime('now') WHERE id = ?`).run(status, user.id, id);
    writeAuditLog(db, { actorUserId: user.id, action: `REPORT_${status}`, entityType: 'content_moderation', entityId: id });
    sendJson(res, 200, { id, status });
  });

  // Resume System Policy Configuration (Admin only)
  route('PUT', /^\/api\/v1\/admin\/resume-policy$/, async ({ req, res, user }) => {
    requireRole(user, ['admin']);
    const body = await readJsonBody(req);
    const policy = {
      allowedExtensions: Array.isArray(body.allowedExtensions) ? body.allowedExtensions.map((e) => String(e).toLowerCase().replace(/^\./, '')) : ['pdf', 'docx', 'txt'],
      maxFileSizeMb: Math.min(20, Math.max(1, Number(body.maxFileSizeMb || 5))),
      retentionDays: Math.min(730, Math.max(7, Number(body.retentionDays || 180))),
      aiFeedbackEnabled: Boolean(body.aiFeedbackEnabled),
      aiDisclosure: String(body.aiDisclosure || 'External AI feedback requires explicit student consent.'),
    };
    db.prepare(`
      INSERT INTO system_settings (key, value_json, updated_by, updated_at)
      VALUES ('resume_policy', ?, ?, datetime('now'))
      ON CONFLICT (key) DO UPDATE SET value_json = excluded.value_json, updated_by = excluded.updated_by, updated_at = datetime('now')
    `).run(JSON.stringify(policy), user.id);
    writeAuditLog(db, { actorUserId: user.id, action: 'ADMIN_UPDATE_RESUME_POLICY', entityType: 'system_settings', entityId: 'resume_policy', metadata: policy });
    sendJson(res, 200, { policy });
  });
}
