import crypto from 'node:crypto';
import { safeJsonParse } from '../db.js';
import { readJsonBody, sendJson, sanitizeUrl, HttpError } from '../httpUtils.js';
import { requireRole, writeAuditLog } from '../auth.js';
import {
  generateCurriculumSearchQueries,
  verifyExternalResourceUrls,
  recordDiscoveryRun,
  getDiscoveryRuns,
} from '../services/techDocsDiscovery.js';
import { validateTechDocsKnowledgeBase } from '../services/techDocsValidator.js';

const ALLOWED_TRANSITIONS = {
  DRAFT: ['IN_REVIEW', 'ARCHIVED'],
  IN_REVIEW: ['APPROVED', 'REJECTED', 'DRAFT'],
  APPROVED: ['PUBLISHED', 'IN_REVIEW', 'REJECTED', 'ARCHIVED'],
  PUBLISHED: ['ARCHIVED', 'IN_REVIEW'],
  REJECTED: ['DRAFT', 'IN_REVIEW'],
  ARCHIVED: ['DRAFT', 'IN_REVIEW'],
};

export function registerAdminTechDocsRoutes({ route, db }) {
  // List all documentation topics across ALL workflow states (admin/moderator)
  route('GET', /^\/api\/v1\/admin\/tech-docs\/topics$/, async ({ res, searchParams, user }) => {
    requireRole(user, ['admin', 'moderator']);
    const status = searchParams.get('status') || 'ALL';
    const q = (searchParams.get('q') || '').trim().toLowerCase();

    const where = [];
    const args = [];
    if (status && status !== 'ALL') {
      where.push('dt.workflow_status = ?');
      args.push(status);
    }
    if (q) {
      where.push('(lower(dt.title) LIKE ? OR lower(dt.slug) LIKE ? OR lower(t.name) LIKE ?)');
      args.push(`%${q}%`, `%${q}%`, `%${q}%`);
    }
    const whereSql = where.length ? `WHERE ${where.join(' AND ')}` : '';

    const topics = db.prepare(`
      SELECT dt.id, dt.slug, dt.title, dt.level, dt.workflow_status, dt.version_number,
             dt.origin_type, dt.license_id, dt.estimated_minutes, dt.published_at, dt.last_verified_at,
             t.slug AS technology_slug, t.name AS technology_name,
             lp.title AS path_title, dc.title AS chapter_title, dc.id AS chapter_id,
             (SELECT COUNT(*) FROM documentation_examples de WHERE de.doc_topic_id = dt.id) AS example_count,
             (SELECT COUNT(*) FROM topic_subject_mappings tsm WHERE tsm.doc_topic_id = dt.id) AS subject_count
      FROM documentation_topics dt
      JOIN documentation_chapters dc ON dc.id = dt.chapter_id
      JOIN learning_modules lm ON lm.id = dc.learning_module_id
      JOIN learning_paths lp ON lp.id = lm.learning_path_id
      JOIN technologies t ON t.id = lp.technology_id
      ${whereSql}
      ORDER BY
        CASE dt.workflow_status WHEN 'IN_REVIEW' THEN 1 WHEN 'DRAFT' THEN 2 WHEN 'APPROVED' THEN 3 WHEN 'REJECTED' THEN 4 ELSE 5 END,
        t.sort_order, dt.title
      LIMIT 200
    `).all(...args);

    const chapters = db.prepare(`
      SELECT dc.id, dc.title, lp.title AS path_title, t.slug AS tech_slug, t.name AS tech_name
      FROM documentation_chapters dc
      JOIN learning_modules lm ON lm.id = dc.learning_module_id
      JOIN learning_paths lp ON lp.id = lm.learning_path_id
      JOIN technologies t ON t.id = lp.technology_id
      ORDER BY t.sort_order, lp.sort_order, dc.chapter_number
    `).all();

    sendJson(res, 200, { topics, chapters });
  });

  // Create new canonical Tech Doc topic (always starts in DRAFT or IN_REVIEW — never silently PUBLISHED!)
  route('POST', /^\/api\/v1\/admin\/tech-docs\/topics$/, async ({ req, res, user }) => {
    requireRole(user, ['admin']);
    const body = await readJsonBody(req);
    const title = String(body.title || '').trim();
    const chapterId = String(body.chapterId || '').trim();
    const slug = String(body.slug || title.toLowerCase().replace(/[^a-z0-9]+/g, '-')).replace(/^-|-$/g, '');
    const level = ['Beginner', 'Intermediate', 'Advanced'].includes(body.level) ? body.level : 'Beginner';
    const explanation = String(body.explanation || '').trim();

    if (!title || !slug || !chapterId || !explanation) {
      throw new HttpError(400, 'title, chapterId, and explanation are required.', 'INVALID_DOC_TOPIC');
    }
    const ch = db.prepare('SELECT id FROM documentation_chapters WHERE id = ?').get(chapterId);
    if (!ch) throw new HttpError(400, 'Invalid chapterId.', 'INVALID_CHAPTER');
    const dup = db.prepare('SELECT id FROM documentation_topics WHERE slug = ? OR id = ?').get(slug, slug);
    if (dup) throw new HttpError(409, 'A topic with that slug already exists.', 'DUPLICATE_TOPIC');

    const startStatus = body.workflowStatus === 'IN_REVIEW' ? 'IN_REVIEW' : 'DRAFT';
    const nextSort = (db.prepare('SELECT COALESCE(MAX(sort_order), 0) AS m FROM documentation_topics WHERE chapter_id = ?').get(chapterId).m) + 1;

    db.prepare(`
      INSERT INTO documentation_topics
      (id, chapter_id, slug, title, sort_order, level, explanation_md, syntax_block, code_language, code_example, expected_output, workflow_status, estimated_minutes, origin_type, license_id, version_number, author_user_id)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'ADMIN_AUTHORED', 'lic-campusstack-original', 1, ?)
    `).run(
      slug, chapterId, slug, title, nextSort, level, explanation,
      body.syntaxBlock || null, body.codeLanguage || 'python', body.codeExample || null, body.expectedOutput || null,
      startStatus, Math.max(5, Math.min(180, Number(body.estimatedMinutes || 15))), user.id
    );

    db.prepare(`
      INSERT INTO documentation_content (doc_topic_id, introduction, definition, detailed_explanation_md, key_concepts_json, attribution_note)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(
      slug,
      String(body.introduction || explanation.slice(0, 180)),
      String(body.definition || explanation.split(/(?<=[.!?])\s+/)[0] || title),
      explanation,
      JSON.stringify(Array.isArray(body.keyConcepts) ? body.keyConcepts : []),
      'Authored directly by platform administrator.'
    );

    if (body.codeExample) {
      db.prepare(`
        INSERT INTO documentation_examples (id, doc_topic_id, sort_order, language, title, code_content, expected_output, is_verified_output, verification_method, origin_type, license_id)
        VALUES (?, ?, 1, ?, ?, ?, ?, 0, 'STATIC_REVIEW', 'ADMIN_AUTHORED', 'lic-campusstack-original')
      `).run(crypto.randomUUID(), slug, String(body.codeLanguage || 'python').toLowerCase(), `${title} Example`, body.codeExample, body.expectedOutput || null);
    }

    db.prepare(`
      INSERT INTO content_reviews (id, entity_type, entity_id, from_status, to_status, reviewer_user_id, decision_note)
      VALUES (?, 'DOC_TOPIC', ?, NULL, ?, ?, 'Initial topic authored.')
    `).run(crypto.randomUUID(), slug, startStatus, user.id);

    writeAuditLog(db, { actorUserId: user.id, action: 'ADMIN_CREATE_DOC_TOPIC', entityType: 'documentation_topic', entityId: slug, metadata: { title, startStatus } });
    sendJson(res, 201, { id: slug, slug, workflowStatus: startStatus, ok: true });
  });

  // Update topic & snapshot previous version into content_versions
  route('PATCH', /^\/api\/v1\/admin\/tech-docs\/topics\/([^/]+)$/, async ({ req, res, params, user }) => {
    requireRole(user, ['admin']);
    const id = decodeURIComponent(params[0]);
    const body = await readJsonBody(req);
    const existing = db.prepare('SELECT * FROM documentation_topics WHERE id = ? OR slug = ?').get(id, id);
    if (!existing) throw new HttpError(404, 'Documentation topic not found.', 'NOT_FOUND');

    const prevContent = db.prepare('SELECT * FROM documentation_content WHERE doc_topic_id = ?').get(existing.id);
    db.prepare(`
      INSERT INTO content_versions (id, doc_topic_id, version_number, snapshot_json, change_summary, created_by)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(
      crypto.randomUUID(), existing.id, existing.version_number || 1,
      JSON.stringify({ topic: existing, content: prevContent }),
      String(body.changeSummary || 'Updated via Admin CMS'),
      user.id
    );

    const nextVer = (existing.version_number || 1) + 1;
    const title = body.title != null ? String(body.title).trim() : existing.title;
    const explanation = body.explanation != null ? String(body.explanation) : existing.explanation_md;
    const level = ['Beginner', 'Intermediate', 'Advanced'].includes(body.level) ? body.level : existing.level;

    db.prepare(`
      UPDATE documentation_topics
      SET title = ?, level = ?, explanation_md = ?, version_number = ?, updated_at = datetime('now')
      WHERE id = ?
    `).run(title, level, explanation, nextVer, existing.id);

    if (prevContent) {
      db.prepare(`
        UPDATE documentation_content
        SET introduction = COALESCE(?, introduction),
            definition = COALESCE(?, definition),
            detailed_explanation_md = ?,
            updated_at = datetime('now')
        WHERE doc_topic_id = ?
      `).run(body.introduction ?? null, body.definition ?? null, explanation, existing.id);
    }

    writeAuditLog(db, { actorUserId: user.id, action: 'ADMIN_UPDATE_DOC_TOPIC', entityType: 'documentation_topic', entityId: existing.id, metadata: { versionNumber: nextVer } });
    sendJson(res, 200, { id: existing.id, versionNumber: nextVer, ok: true });
  });

  // Strict Draft -> In Review -> Approved -> Published workflow transition
  route('POST', /^\/api\/v1\/admin\/tech-docs\/topics\/([^/]+)\/transition$/, async ({ req, res, params, user }) => {
    requireRole(user, ['admin', 'moderator']);
    const id = decodeURIComponent(params[0]);
    const body = await readJsonBody(req);
    const toStatus = String(body.toStatus || '').toUpperCase();
    const existing = db.prepare('SELECT id, workflow_status FROM documentation_topics WHERE id = ? OR slug = ?').get(id, id);
    if (!existing) throw new HttpError(404, 'Documentation topic not found.', 'NOT_FOUND');

    const allowed = ALLOWED_TRANSITIONS[existing.workflow_status] || [];
    if (!allowed.includes(toStatus)) {
      throw new HttpError(400, `Cannot transition from ${existing.workflow_status} to ${toStatus}. Allowed: ${allowed.join(', ')}`, 'INVALID_WORKFLOW_TRANSITION');
    }
    if (toStatus === 'PUBLISHED' && !user.roles.includes('admin')) {
      throw new HttpError(403, 'Only administrators can publish topics live.', 'FORBIDDEN');
    }

    db.prepare(`
      UPDATE documentation_topics
      SET workflow_status = ?, reviewer_user_id = ?,
          published_at = CASE WHEN ? = 'PUBLISHED' THEN datetime('now') ELSE published_at END,
          last_verified_at = datetime('now'),
          updated_at = datetime('now')
      WHERE id = ?
    `).run(toStatus, user.id, toStatus, existing.id);

    db.prepare(`
      INSERT INTO content_reviews (id, entity_type, entity_id, from_status, to_status, reviewer_user_id, decision_note)
      VALUES (?, 'DOC_TOPIC', ?, ?, ?, ?, ?)
    `).run(crypto.randomUUID(), existing.id, existing.workflow_status, toStatus, user.id, String(body.note || '').trim() || null);

    writeAuditLog(db, { actorUserId: user.id, action: `DOC_TOPIC_${toStatus}`, entityType: 'documentation_topic', entityId: existing.id, metadata: { from: existing.workflow_status, to: toStatus } });
    sendJson(res, 200, { id: existing.id, fromStatus: existing.workflow_status, toStatus, ok: true });
  });

  route('GET', /^\/api\/v1\/admin\/tech-docs\/topics\/([^/]+)\/versions$/, async ({ res, params, user }) => {
    requireRole(user, ['admin', 'moderator']);
    const id = decodeURIComponent(params[0]);
    const rows = db.prepare(`
      SELECT id, version_number, change_summary, created_at
      FROM content_versions WHERE doc_topic_id = ? ORDER BY version_number DESC
    `).all(id);
    sendJson(res, 200, { docTopicId: id, versions: rows });
  });

  // Create Learning Path (+ initial module & chapter)
  route('POST', /^\/api\/v1\/admin\/tech-docs\/paths$/, async ({ req, res, user }) => {
    requireRole(user, ['admin']);
    const body = await readJsonBody(req);
    const techId = String(body.technologySlug || '').trim();
    const title = String(body.title || '').trim();
    if (!techId || !title) throw new HttpError(400, 'technologySlug and title are required.', 'INVALID_PATH');
    const tech = db.prepare('SELECT id FROM technologies WHERE slug = ? OR id = ?').get(techId, techId);
    if (!tech) throw new HttpError(400, 'Invalid technologySlug.', 'INVALID_TECH');

    const slug = String(body.slug || title.toLowerCase().replace(/[^a-z0-9]+/g, '-')).replace(/^-|-$/g, '');
    const pathId = `lp-${slug}-${crypto.randomUUID().slice(0, 6)}`;
    const modId = `mod-${pathId}`;
    const chapId = `dchap-${pathId}`;
    const nextOrder = (db.prepare('SELECT COALESCE(MAX(sort_order), 0) AS m FROM learning_paths WHERE technology_id = ?').get(tech.id).m) + 1;

    db.prepare('INSERT INTO learning_paths (id, technology_id, slug, title, level, description, sort_order) VALUES (?, ?, ?, ?, ?, ?, ?)').run(
      pathId, tech.id, slug, title, body.level || 'Beginner', body.description || '', nextOrder
    );
    db.prepare('INSERT INTO learning_modules (id, learning_path_id, module_number, title) VALUES (?, ?, 1, ?)').run(
      modId, pathId, String(body.moduleTitle || 'Core Module')
    );
    db.prepare('INSERT INTO documentation_chapters (id, learning_module_id, chapter_number, title) VALUES (?, ?, 1, ?)').run(
      chapId, modId, String(body.chapterTitle || 'Getting Started')
    );

    writeAuditLog(db, { actorUserId: user.id, action: 'ADMIN_CREATE_LEARNING_PATH', entityType: 'learning_path', entityId: pathId, metadata: { techId: tech.id, title } });
    sendJson(res, 201, { pathId, moduleId: modId, chapterId: chapId, ok: true });
  });

  // External Educational Resources review queue & creation (metadata link only)
  route('GET', /^\/api\/v1\/admin\/tech-docs\/resources$/, async ({ res, searchParams, user }) => {
    requireRole(user, ['admin', 'moderator']);
    const status = searchParams.get('status') || 'ALL';
    const rows = db.prepare(`
      SELECT er.*, cs.name AS source_name, cs.collection_mode, cl.spdx_code AS license_spdx
      FROM educational_resources er
      JOIN content_sources cs ON cs.id = er.source_id
      JOIN content_licenses cl ON cl.id = er.license_id
      WHERE (? = 'ALL' OR er.workflow_status = ?)
      ORDER BY CASE er.workflow_status WHEN 'IN_REVIEW' THEN 1 WHEN 'DRAFT' THEN 2 WHEN 'APPROVED' THEN 3 ELSE 4 END, er.title
      LIMIT 200
    `).all(status, status);
    sendJson(res, 200, { resources: rows });
  });

  route('POST', /^\/api\/v1\/admin\/tech-docs\/resources$/, async ({ req, res, user }) => {
    requireRole(user, ['admin', 'moderator']);
    const body = await readJsonBody(req);
    const url = sanitizeUrl(body.canonicalUrl);
    const title = String(body.title || '').trim();
    const sourceId = String(body.sourceId || '').trim();
    if (!url || !title || !sourceId) {
      throw new HttpError(400, 'Valid http(s) canonicalUrl, title, and sourceId are required.', 'INVALID_RESOURCE');
    }
    const src = db.prepare('SELECT id, license_id FROM content_sources WHERE id = ?').get(sourceId);
    if (!src) throw new HttpError(400, 'Invalid sourceId.', 'INVALID_SOURCE');
    const dup = db.prepare('SELECT id FROM educational_resources WHERE canonical_url = ?').get(url);
    if (dup) throw new HttpError(409, 'Resource URL already registered.', 'DUPLICATE_URL');

    const id = `res-${crypto.randomUUID().slice(0, 12)}`;
    db.prepare(`
      INSERT INTO educational_resources
      (id, source_id, license_id, canonical_url, title, category, author_name, metadata_description, resource_type, content_type, permission_status, verification_status, workflow_status)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'EXTERNAL_METADATA_ONLY', 'LINK_ONLY_METADATA', 'DISCOVERED_UNVERIFIED', 'IN_REVIEW')
    `).run(
      id, src.id, body.licenseId || src.license_id, url, title,
      body.category || null, body.authorName || null,
      String(body.metadataDescription || '').slice(0, 400) || null,
      body.resourceType || 'ARTICLE_REF'
    );
    if (body.docTopicId) {
      const dt = db.prepare('SELECT id FROM documentation_topics WHERE id = ? OR slug = ?').get(body.docTopicId, body.docTopicId);
      if (dt) db.prepare('INSERT OR IGNORE INTO topic_resources (doc_topic_id, resource_id, is_primary) VALUES (?, ?, 0)').run(dt.id, id);
    }

    writeAuditLog(db, { actorUserId: user.id, action: 'ADMIN_ADD_RESOURCE_REF', entityType: 'educational_resource', entityId: id, metadata: { url } });
    sendJson(res, 201, { id, workflowStatus: 'IN_REVIEW', ok: true });
  });

  route('PATCH', /^\/api\/v1\/admin\/tech-docs\/resources\/([^/]+)\/review$/, async ({ req, res, params, user }) => {
    requireRole(user, ['admin', 'moderator']);
    const id = decodeURIComponent(params[0]);
    const body = await readJsonBody(req);
    const toStatus = String(body.workflowStatus || '').toUpperCase();
    if (!['APPROVED', 'PUBLISHED', 'REJECTED', 'IN_REVIEW'].includes(toStatus)) {
      throw new HttpError(400, 'Invalid workflowStatus.', 'INVALID_STATUS');
    }
    const existing = db.prepare('SELECT id, workflow_status FROM educational_resources WHERE id = ?').get(id);
    if (!existing) throw new HttpError(404, 'Resource not found.', 'NOT_FOUND');

    db.prepare(`UPDATE educational_resources SET workflow_status = ?, reviewer_user_id = ?, last_verified_at = datetime('now') WHERE id = ?`).run(
      toStatus, user.id, id
    );
    db.prepare(`
      INSERT INTO content_reviews (id, entity_type, entity_id, from_status, to_status, reviewer_user_id, decision_note)
      VALUES (?, 'EDUCATIONAL_RESOURCE', ?, ?, ?, ?, ?)
    `).run(crypto.randomUUID(), id, existing.workflow_status, toStatus, user.id, String(body.note || '').trim() || null);

    writeAuditLog(db, { actorUserId: user.id, action: `RESOURCE_${toStatus}`, entityType: 'educational_resource', entityId: id });
    sendJson(res, 200, { id, workflowStatus: toStatus, ok: true });
  });

  // Content Sources & Licenses registries
  route('GET', /^\/api\/v1\/admin\/tech-docs\/sources$/, async ({ res, user }) => {
    requireRole(user, ['admin', 'moderator']);
    const sources = db.prepare(`
      SELECT cs.*, cl.spdx_code, cl.name AS license_name, cl.link_only_policy,
             (SELECT COUNT(*) FROM educational_resources er WHERE er.source_id = cs.id) AS resource_count
      FROM content_sources cs
      JOIN content_licenses cl ON cl.id = cs.license_id
      ORDER BY cs.source_kind, cs.name
    `).all().map((s) => ({ ...s, disallowedPaths: safeJsonParse(s.disallowed_paths_json, []) }));
    const licenses = db.prepare('SELECT * FROM content_licenses ORDER BY id').all();
    sendJson(res, 200, { sources, licenses });
  });

  // Trigger curriculum query generation or live link verification
  route('POST', /^\/api\/v1\/admin\/tech-docs\/discover$/, async ({ req, res, user }) => {
    requireRole(user, ['admin']);
    const body = await readJsonBody(req);
    const mode = body.mode === 'LINK_VERIFICATION' ? 'LINK_VERIFICATION' : 'QUERY_GENERATION';

    if (mode === 'LINK_VERIFICATION') {
      const checked = await verifyExternalResourceUrls(db, { maxCount: Number(body.maxCount || 12) });
      const summary = { checkedCount: checked.length, reachable: checked.filter((c) => c.httpStatus >= 200 && c.httpStatus < 400).length, results: checked };
      const run = recordDiscoveryRun(db, { runType: 'LINK_VERIFICATION', summary, triggeredBy: user.id });
      writeAuditLog(db, { actorUserId: user.id, action: 'RUN_LINK_VERIFICATION', entityType: 'discovery_run', entityId: run.id });
      sendJson(res, 200, run);
      return;
    }

    const queries = generateCurriculumSearchQueries(db, {
      programId: String(body.programId || 'btech-cse'),
      regulationId: body.regulationId || null,
      limit: Number(body.limit || 80),
    });
    const summary = { totalQueriesGenerated: queries.length, sampleQueries: queries.slice(0, 12) };
    const run = recordDiscoveryRun(db, { runType: 'QUERY_GENERATION', summary, triggeredBy: user.id });
    writeAuditLog(db, { actorUserId: user.id, action: 'RUN_DISCOVERY_QUERIES', entityType: 'discovery_run', entityId: run.id });
    sendJson(res, 200, { ...run, queries });
  });

  route('GET', /^\/api\/v1\/admin\/tech-docs\/discovery-runs$/, async ({ res, user }) => {
    requireRole(user, ['admin', 'moderator']);
    sendJson(res, 200, { runs: getDiscoveryRuns(db, 20) });
  });

  route('GET', /^\/api\/v1\/admin\/tech-docs\/validation-report$/, async ({ res, user }) => {
    requireRole(user, ['admin', 'moderator']);
    const report = validateTechDocsKnowledgeBase(db);
    recordDiscoveryRun(db, { runType: 'QUALITY_VALIDATION', summary: report.summary, triggeredBy: user.id });
    sendJson(res, 200, report);
  });
}
