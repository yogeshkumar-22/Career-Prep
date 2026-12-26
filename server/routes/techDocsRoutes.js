import { safeJsonParse } from '../db.js';
import { readJsonBody, sendJson, HttpError } from '../httpUtils.js';
import { requireAuth } from '../auth.js';

function isPrivileged(user) {
  return Boolean(user && (user.roles?.includes('admin') || user.roles?.includes('moderator')));
}

export function registerTechDocsRoutes({ route, db }) {
  // List all Tech Doc categories (21+) with published topic counts and user progress
  route('GET', /^\/api\/v1\/tech-docs\/categories$/, async ({ res, user }) => {
    const canSeeDrafts = isPrivileged(user);
    const rows = db.prepare(`
      SELECT t.id, t.slug, t.category, t.name, t.badge, t.summary, t.sort_order,
             (SELECT COUNT(*) FROM documentation_topics dt
              JOIN documentation_chapters dc ON dc.id = dt.chapter_id
              JOIN learning_modules lm ON lm.id = dc.learning_module_id
              JOIN learning_paths lp ON lp.id = lm.learning_path_id
              WHERE lp.technology_id = t.id
                AND (? = 1 OR dt.workflow_status = 'PUBLISHED')) AS topic_count
      FROM technologies t
      WHERE t.is_published = 1
      ORDER BY t.sort_order, t.name
    `).all(canSeeDrafts ? 1 : 0);

    const completedMap = new Map();
    let lastVisited = null;
    if (user) {
      const doneRows = db.prepare(`
        SELECT lp.technology_id, COUNT(dp.doc_topic_id) AS completed
        FROM documentation_progress dp
        JOIN documentation_topics dt ON dt.id = dp.doc_topic_id
        JOIN documentation_chapters dc ON dc.id = dt.chapter_id
        JOIN learning_modules lm ON lm.id = dc.learning_module_id
        JOIN learning_paths lp ON lp.id = lm.learning_path_id
        WHERE dp.user_id = ? AND dp.is_completed = 1 AND dt.workflow_status = 'PUBLISHED'
        GROUP BY lp.technology_id
      `).all(user.id);
      for (const r of doneRows) completedMap.set(r.technology_id, r.completed);

      lastVisited = db.prepare(`
        SELECT dt.slug, dt.title, lp.technology_id, t.name AS technology_name, dp.last_visited_at
        FROM documentation_progress dp
        JOIN documentation_topics dt ON dt.id = dp.doc_topic_id
        JOIN documentation_chapters dc ON dc.id = dt.chapter_id
        JOIN learning_modules lm ON lm.id = dc.learning_module_id
        JOIN learning_paths lp ON lp.id = lm.learning_path_id
        JOIN technologies t ON t.id = lp.technology_id
        WHERE dp.user_id = ? AND dt.workflow_status = 'PUBLISHED'
        ORDER BY dp.last_visited_at DESC LIMIT 1
      `).get(user.id) || null;
    }

    const totalPublishedTopics = db.prepare(`SELECT COUNT(*) AS c FROM documentation_topics WHERE workflow_status = 'PUBLISHED'`).get().c;
    const totalPublishedResources = db.prepare(`SELECT COUNT(*) AS c FROM educational_resources WHERE workflow_status IN ('APPROVED','PUBLISHED')`).get().c;

    sendJson(res, 200, {
      categories: rows.map((r) => ({
        ...r,
        completedCount: completedMap.get(r.id) || 0,
        completionPct: r.topic_count > 0 ? Math.round(((completedMap.get(r.id) || 0) / r.topic_count) * 100) : 0,
      })),
      lastVisited,
      totals: {
        technologies: rows.length,
        publishedTopics: totalPublishedTopics,
        verifiedResources: totalPublishedResources,
      },
    });
  });

  // Dedicated paginated search across technologies, paths, chapters, topics, subtopics & concepts
  route('GET', /^\/api\/v1\/tech-docs\/search$/, async ({ res, searchParams, user }) => {
    const q = (searchParams.get('q') || '').trim().toLowerCase();
    const tech = (searchParams.get('tech') || '').trim();
    const difficulty = (searchParams.get('difficulty') || '').trim();
    const page = Math.max(1, Number(searchParams.get('page') || 1));
    const limit = Math.min(40, Math.max(1, Number(searchParams.get('limit') || 20)));
    const offset = (page - 1) * limit;
    const canSeeDrafts = isPrivileged(user);

    const where = [];
    const args = [];
    if (!canSeeDrafts) where.push(`dt.workflow_status = 'PUBLISHED'`);
    if (tech && tech !== 'all') {
      where.push(`t.slug = ?`);
      args.push(tech);
    }
    if (difficulty && difficulty !== 'All') {
      where.push(`dt.level = ?`);
      args.push(difficulty);
    }
    if (q) {
      const like = `%${q}%`;
      where.push(`(
        lower(dt.title) LIKE ? OR lower(dc.title) LIKE ? OR lower(lp.title) LIKE ? OR
        lower(t.name) LIKE ? OR lower(dt.subtopics_json) LIKE ? OR
        lower(coalesce(dc2.key_concepts_json, '')) LIKE ? OR lower(dt.explanation_md) LIKE ?
      )`);
      args.push(like, like, like, like, like, like, like);
    }
    const whereSql = where.length ? `WHERE ${where.join(' AND ')}` : '';

    const countRow = db.prepare(`
      SELECT COUNT(*) AS cnt
      FROM documentation_topics dt
      JOIN documentation_chapters dc ON dc.id = dt.chapter_id
      JOIN learning_modules lm ON lm.id = dc.learning_module_id
      JOIN learning_paths lp ON lp.id = lm.learning_path_id
      JOIN technologies t ON t.id = lp.technology_id
      LEFT JOIN documentation_content dc2 ON dc2.doc_topic_id = dt.id
      ${whereSql}
    `).get(...args);

    const items = db.prepare(`
      SELECT dt.id, dt.slug, dt.title, dt.level, dt.estimated_minutes, dt.workflow_status,
             dc.title AS chapter_title, lp.title AS path_title,
             t.slug AS technology_slug, t.name AS technology_name,
             (SELECT COUNT(*) FROM documentation_examples de WHERE de.doc_topic_id = dt.id) AS example_count,
             (SELECT COUNT(*) FROM topic_resources tr WHERE tr.doc_topic_id = dt.id) AS resource_count
      FROM documentation_topics dt
      JOIN documentation_chapters dc ON dc.id = dt.chapter_id
      JOIN learning_modules lm ON lm.id = dc.learning_module_id
      JOIN learning_paths lp ON lp.id = lm.learning_path_id
      JOIN technologies t ON t.id = lp.technology_id
      LEFT JOIN documentation_content dc2 ON dc2.doc_topic_id = dt.id
      ${whereSql}
      ORDER BY t.sort_order, lp.sort_order, lm.module_number, dc.chapter_number, dt.sort_order
      LIMIT ? OFFSET ?
    `).all(...args, limit, offset);

    sendJson(res, 200, {
      query: q,
      items,
      pagination: {
        page,
        limit,
        total: countRow.cnt,
        totalPages: Math.max(1, Math.ceil(countRow.cnt / limit)),
      },
    });
  });

  // Full tree for a technology: paths -> modules -> chapters -> topics (optional ?difficulty=)
  route('GET', /^\/api\/v1\/tech-docs\/technologies\/([^/]+)$/, async ({ res, params, searchParams, user }) => {
    const slug = decodeURIComponent(params[0]);
    const difficulty = (searchParams.get('difficulty') || '').trim();
    const canSeeDrafts = isPrivileged(user);

    const tech = db.prepare('SELECT * FROM technologies WHERE slug = ? OR id = ?').get(slug, slug);
    if (!tech) throw new HttpError(404, 'Technology not found.', 'NOT_FOUND');

    const doneSet = new Set(
      user
        ? db.prepare('SELECT doc_topic_id FROM documentation_progress WHERE user_id = ? AND is_completed = 1').all(user.id).map((r) => r.doc_topic_id)
        : []
    );

    const paths = db.prepare('SELECT * FROM learning_paths WHERE technology_id = ? ORDER BY sort_order').all(tech.id);
    const orderedTopics = [];
    const enrichedPaths = paths.map((lp) => {
      const modules = db.prepare('SELECT * FROM learning_modules WHERE learning_path_id = ? ORDER BY module_number').all(lp.id);
      return {
        ...lp,
        modules: modules.map((m) => {
          const chapters = db.prepare('SELECT * FROM documentation_chapters WHERE learning_module_id = ? ORDER BY chapter_number').all(m.id);
          return {
            ...m,
            chapters: chapters.map((ch) => {
              let sql = `SELECT id, slug, title, level, sort_order, estimated_minutes, workflow_status FROM documentation_topics WHERE chapter_id = ?`;
              const qArgs = [ch.id];
              if (!canSeeDrafts) sql += ` AND workflow_status = 'PUBLISHED'`;
              if (difficulty && difficulty !== 'All') {
                sql += ` AND level = ?`;
                qArgs.push(difficulty);
              }
              sql += ` ORDER BY sort_order`;
              const topics = db.prepare(sql).all(...qArgs);
              return {
                ...ch,
                topics: topics.map((t) => {
                  orderedTopics.push(t);
                  return { ...t, isCompleted: doneSet.has(t.id) };
                }),
              };
            }).filter((ch) => ch.topics.length > 0),
          };
        }).filter((m) => m.chapters.length > 0),
      };
    }).filter((lp) => lp.modules.length > 0);

    sendJson(res, 200, { technology: tech, learningPaths: enrichedPaths, totalTopics: orderedTopics.length });
  });

  // Single canonical documentation topic with ALL 17 sections, multi-lang examples,
  // exercises, prerequisites, related topics, mapped academic subjects, external resources & provenance
  route('GET', /^\/api\/v1\/tech-docs\/topics\/([^/]+)$/, async ({ res, params, user }) => {
    const slug = decodeURIComponent(params[0]);
    const canSeeDrafts = isPrivileged(user);

    const row = db.prepare(`
      SELECT dt.*, dc.title AS chapter_title, dc.id AS chapter_id,
             lm.title AS module_title, lp.id AS path_id, lp.title AS path_title,
             t.slug AS technology_slug, t.name AS technology_name, t.category AS technology_category,
             cl.spdx_code AS license_spdx, cl.name AS license_name, cl.license_url
      FROM documentation_topics dt
      JOIN documentation_chapters dc ON dc.id = dt.chapter_id
      JOIN learning_modules lm ON lm.id = dc.learning_module_id
      JOIN learning_paths lp ON lp.id = lm.learning_path_id
      JOIN technologies t ON t.id = lp.technology_id
      LEFT JOIN content_licenses cl ON cl.id = dt.license_id
      WHERE dt.slug = ? OR dt.id = ?
    `).get(slug, slug);
    if (!row) throw new HttpError(404, 'Documentation topic not found.', 'NOT_FOUND');
    if (row.workflow_status !== 'PUBLISHED' && !canSeeDrafts) {
      throw new HttpError(404, 'Documentation topic is not published yet.', 'NOT_PUBLISHED');
    }

    const structured = db.prepare('SELECT * FROM documentation_content WHERE doc_topic_id = ?').get(row.id) || null;
    const examples = db.prepare(`
      SELECT id, language, title, code_content, expected_output, explanation_steps_json,
             is_verified_output, verification_method, verified_at, origin_type
      FROM documentation_examples
      WHERE doc_topic_id = ?
      ORDER BY sort_order
    `).all(row.id).map((ex) => ({
      id: ex.id,
      language: ex.language,
      title: ex.title,
      code: ex.code_content,
      expectedOutput: ex.expected_output,
      steps: safeJsonParse(ex.explanation_steps_json, []),
      isVerifiedOutput: Boolean(ex.is_verified_output),
      verificationMethod: ex.verification_method,
      verifiedAt: ex.verified_at,
      originType: ex.origin_type,
    }));

    const exercises = db.prepare(`
      SELECT id, sort_order, exercise_type, difficulty, prompt_md, options_json, answer_index, hint_md, solution_md, linked_problem_slug
      FROM documentation_exercises
      WHERE doc_topic_id = ?
      ORDER BY sort_order
    `).all(row.id).map((ex) => ({
      id: ex.id,
      type: ex.exercise_type,
      difficulty: ex.difficulty,
      prompt: ex.prompt_md,
      options: safeJsonParse(ex.options_json, []),
      answerIndex: ex.answer_index,
      hint: ex.hint_md,
      solution: ex.solution_md,
      linkedProblemSlug: ex.linked_problem_slug,
    }));

    const prerequisites = db.prepare(`
      SELECT dt.id, dt.slug, dt.title, dt.level, t.slug AS technology_slug, t.name AS technology_name
      FROM topic_prerequisites tp
      JOIN documentation_topics dt ON dt.id = tp.prerequisite_doc_topic_id
      JOIN documentation_chapters dc ON dc.id = dt.chapter_id
      JOIN learning_modules lm ON lm.id = dc.learning_module_id
      JOIN learning_paths lp ON lp.id = lm.learning_path_id
      JOIN technologies t ON t.id = lp.technology_id
      WHERE tp.doc_topic_id = ? AND (? = 1 OR dt.workflow_status = 'PUBLISHED')
    `).all(row.id, canSeeDrafts ? 1 : 0);

    const graphRelated = db.prepare(`
      SELECT DISTINCT dt.id, dt.slug, dt.title, dt.level, t.slug AS technology_slug, t.name AS technology_name, trt.relation_label
      FROM topic_related_topics trt
      JOIN documentation_topics dt ON dt.id = trt.related_doc_topic_id
      JOIN documentation_chapters dc ON dc.id = dt.chapter_id
      JOIN learning_modules lm ON lm.id = dc.learning_module_id
      JOIN learning_paths lp ON lp.id = lm.learning_path_id
      JOIN technologies t ON t.id = lp.technology_id
      WHERE trt.doc_topic_id = ? AND (? = 1 OR dt.workflow_status = 'PUBLISHED')
      ORDER BY trt.weight DESC LIMIT 8
    `).all(row.id, canSeeDrafts ? 1 : 0);

    const mappedSubjects = db.prepare(`
      SELECT s.id, s.code, s.name, s.verification_status, r.code AS regulation_code, r.is_reference_seed,
             sem.semester_number, tsm.mapping_type
      FROM topic_subject_mappings tsm
      JOIN subjects s ON s.id = tsm.subject_id
      JOIN academic_regulations r ON r.id = s.regulation_id
      LEFT JOIN subject_semesters ss ON ss.subject_id = s.id
      LEFT JOIN semesters sem ON sem.id = ss.semester_id
      WHERE tsm.doc_topic_id = ?
      ORDER BY r.is_reference_seed DESC, COALESCE(sem.semester_number, 99), s.code
      LIMIT 12
    `).all(row.id);

    const externalResources = db.prepare(`
      SELECT er.id, er.title, er.canonical_url, er.category, er.metadata_description,
             er.resource_type, er.permission_status, er.verification_status, er.http_status, er.last_verified_at,
             cs.name AS source_name, cs.collection_mode, cs.ai_crawlers_blocked,
             cl.spdx_code AS license_spdx, cl.name AS license_name, tr.is_primary
      FROM topic_resources tr
      JOIN educational_resources er ON er.id = tr.resource_id
      JOIN content_sources cs ON cs.id = er.source_id
      JOIN content_licenses cl ON cl.id = er.license_id
      WHERE tr.doc_topic_id = ? AND er.workflow_status IN ('APPROVED','PUBLISHED')
      ORDER BY tr.is_primary DESC, tr.sort_order, er.title
    `).all(row.id);

    // Siblings for prev/next within same learning path
    const siblings = db.prepare(`
      SELECT dt.id, dt.slug, dt.title, dt.level
      FROM documentation_topics dt
      JOIN documentation_chapters dc ON dc.id = dt.chapter_id
      JOIN learning_modules lm ON lm.id = dc.learning_module_id
      WHERE lm.learning_path_id = ? AND (? = 1 OR dt.workflow_status = 'PUBLISHED')
      ORDER BY lm.module_number, dc.chapter_number, dt.sort_order
    `).all(row.path_id, canSeeDrafts ? 1 : 0);
    const idx = siblings.findIndex((s) => s.id === row.id);
    const prevTopic = idx > 0 ? siblings[idx - 1] : null;
    const nextTopic = idx >= 0 && idx < siblings.length - 1 ? siblings[idx + 1] : null;

    let isCompleted = false;
    let isBookmarked = false;
    if (user) {
      db.prepare(`
        INSERT INTO documentation_progress (user_id, doc_topic_id, is_completed, last_visited_at)
        VALUES (?, ?, 0, datetime('now'))
        ON CONFLICT (user_id, doc_topic_id) DO UPDATE SET last_visited_at = datetime('now')
      `).run(user.id, row.id);
      const prog = db.prepare('SELECT is_completed FROM documentation_progress WHERE user_id = ? AND doc_topic_id = ?').get(user.id, row.id);
      isCompleted = Boolean(prog?.is_completed);
      const bm = db.prepare(`SELECT id FROM user_bookmarks WHERE user_id = ? AND bookmark_type = 'TECH_DOC' AND target_id = ?`).get(user.id, row.slug);
      isBookmarked = Boolean(bm);
    }

    const relatedProblemSlugs = safeJsonParse(row.related_problem_slugs_json, []);
    const relatedProblems = relatedProblemSlugs.length
      ? relatedProblemSlugs
          .map((ps) => db.prepare('SELECT id, slug, title, difficulty, topic_label FROM coding_questions WHERE slug = ?').get(ps))
          .filter(Boolean)
      : [];

    sendJson(res, 200, {
      topic: {
        id: row.id,
        slug: row.slug,
        title: row.title,
        level: row.level,
        estimatedMinutes: row.estimated_minutes || 15,
        workflowStatus: row.workflow_status,
        versionNumber: row.version_number || 1,
        originType: row.origin_type || 'ORIGINAL_PLATFORM',
        license: {
          spdxCode: row.license_spdx || 'CAMPUSSTACK-ORIGINAL',
          name: row.license_name || 'CampusStack Original Educational Content',
          url: row.license_url || null,
        },
        lastVerifiedAt: row.last_verified_at,
        chapterTitle: row.chapter_title,
        moduleTitle: row.module_title,
        pathTitle: row.path_title,
        technologySlug: row.technology_slug,
        technologyName: row.technology_name,
        technologyCategory: row.technology_category,
        learningObjectives: safeJsonParse(row.learning_objectives_json, []),
        prerequisitesSummary: row.prerequisites_summary,
        // Legacy flat fields preserved for compatibility
        explanationMd: row.explanation_md,
        syntaxBlock: row.syntax_block,
        codeLanguage: row.code_language,
        codeExample: row.code_example,
        expectedOutput: row.expected_output,
        stepByStep: safeJsonParse(row.step_by_step_json, []),
        practicalExample: row.practical_example,
        commonMistakes: safeJsonParse(row.common_mistakes_json, []),
        interviewQuestions: safeJsonParse(row.interview_questions_json, []),
        subtopics: safeJsonParse(row.subtopics_json, []),
        // Rich 17-section structured content
        structuredContent: structured ? {
          introduction: structured.introduction,
          definition: structured.definition,
          detailedExplanationMd: structured.detailed_explanation_md,
          keyConcepts: safeJsonParse(structured.key_concepts_json, []),
          syntaxNotes: structured.syntax_notes,
          realWorldApplications: safeJsonParse(structured.real_world_applications_json, []),
          advantages: safeJsonParse(structured.advantages_json, []),
          disadvantages: safeJsonParse(structured.disadvantages_json, []),
          commonMistakes: safeJsonParse(structured.common_mistakes_json, []),
          interviewQa: safeJsonParse(structured.interview_qa_json, []),
          references: safeJsonParse(structured.references_json, []),
          attributionNote: structured.attribution_note,
        } : null,
        examples,
        exercises,
        prerequisites,
        mappedSubjects,
        externalResources,
        relatedProblems,
        isCompleted,
        isBookmarked,
      },
      prevTopic,
      nextTopic,
      relatedTopics: graphRelated.length ? graphRelated : siblings.filter((s) => s.id !== row.id).slice(0, 6),
    });
  });

  // Canonical docs mapped to an academic subject (used by Academic Materials & deep links)
  route('GET', /^\/api\/v1\/tech-docs\/subjects\/([^/]+)\/mapping$/, async ({ res, params }) => {
    const subjectId = decodeURIComponent(params[0]);
    const docs = db.prepare(`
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
    `).all(subjectId);

    const resources = db.prepare(`
      SELECT DISTINCT er.id, er.title, er.canonical_url, er.resource_type, er.http_status,
             cs.name AS source_name, cl.spdx_code AS license_spdx
      FROM topic_subject_mappings tsm
      JOIN topic_resources tr ON tr.doc_topic_id = tsm.doc_topic_id
      JOIN educational_resources er ON er.id = tr.resource_id
      JOIN content_sources cs ON cs.id = er.source_id
      JOIN content_licenses cl ON cl.id = er.license_id
      WHERE tsm.subject_id = ? AND er.workflow_status IN ('APPROVED','PUBLISHED')
      ORDER BY er.title LIMIT 12
    `).all(subjectId);

    sendJson(res, 200, { subjectId, canonicalDocs: docs, externalResources: resources });
  });

  route('PUT', /^\/api\/v1\/tech-docs\/topics\/([^/]+)\/progress$/, async ({ req, res, params, user }) => {
    requireAuth(user);
    const slug = decodeURIComponent(params[0]);
    const body = await readJsonBody(req);
    const topic = db.prepare('SELECT id FROM documentation_topics WHERE slug = ? OR id = ?').get(slug, slug);
    if (!topic) throw new HttpError(404, 'Documentation topic not found.', 'NOT_FOUND');

    const isCompleted = body.isCompleted !== false ? 1 : 0;
    db.prepare(`
      INSERT INTO documentation_progress (user_id, doc_topic_id, is_completed, completed_at, last_visited_at)
      VALUES (?, ?, ?, ?, datetime('now'))
      ON CONFLICT (user_id, doc_topic_id) DO UPDATE SET
        is_completed = excluded.is_completed,
        completed_at = excluded.completed_at,
        last_visited_at = datetime('now')
    `).run(user.id, topic.id, isCompleted, isCompleted ? new Date().toISOString() : null);

    sendJson(res, 200, { topicId: topic.id, isCompleted: Boolean(isCompleted) });
  });
}
