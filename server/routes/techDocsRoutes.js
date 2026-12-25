import { safeJsonParse } from '../db.js';
import { readJsonBody, sendJson, HttpError } from '../httpUtils.js';
import { requireAuth } from '../auth.js';

export function registerTechDocsRoutes({ route, db }) {
  // List all 19+ Tech Doc categories with counts and user progress
  route('GET', /^\/api\/v1\/tech-docs\/categories$/, async ({ res, user }) => {
    const rows = db.prepare(`
      SELECT t.id, t.slug, t.category, t.name, t.badge, t.summary, t.sort_order,
             (SELECT COUNT(*) FROM documentation_topics dt
              JOIN documentation_chapters dc ON dc.id = dt.chapter_id
              JOIN learning_modules lm ON lm.id = dc.learning_module_id
              JOIN learning_paths lp ON lp.id = lm.learning_path_id
              WHERE lp.technology_id = t.id) AS topic_count
      FROM technologies t
      WHERE t.is_published = 1
      ORDER BY t.sort_order, t.name
    `).all();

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
        WHERE dp.user_id = ? AND dp.is_completed = 1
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
        WHERE dp.user_id = ?
        ORDER BY dp.last_visited_at DESC LIMIT 1
      `).get(user.id) || null;
    }

    sendJson(res, 200, {
      categories: rows.map((r) => ({
        ...r,
        completedCount: completedMap.get(r.id) || 0,
        completionPct: r.topic_count > 0 ? Math.round(((completedMap.get(r.id) || 0) / r.topic_count) * 100) : 0,
      })),
      lastVisited,
    });
  });

  // Full tree for a technology: paths -> modules -> chapters -> topics
  route('GET', /^\/api\/v1\/tech-docs\/technologies\/([^/]+)$/, async ({ res, params, user }) => {
    const slug = decodeURIComponent(params[0]);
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
              const topics = db.prepare('SELECT id, slug, title, level, sort_order FROM documentation_topics WHERE chapter_id = ? ORDER BY sort_order').all(ch.id);
              return {
                ...ch,
                topics: topics.map((t) => {
                  orderedTopics.push(t);
                  return { ...t, isCompleted: doneSet.has(t.id) };
                }),
              };
            }),
          };
        }),
      };
    });

    sendJson(res, 200, { technology: tech, learningPaths: enrichedPaths, totalTopics: orderedTopics.length });
  });

  // Single documentation topic with prev/next navigation, code example, mistakes, interviews, related coding problems
  route('GET', /^\/api\/v1\/tech-docs\/topics\/([^/]+)$/, async ({ res, params, user }) => {
    const slug = decodeURIComponent(params[0]);
    const row = db.prepare(`
      SELECT dt.*, dc.title AS chapter_title, dc.id AS chapter_id,
             lm.title AS module_title, lp.id AS path_id, lp.title AS path_title,
             t.slug AS technology_slug, t.name AS technology_name, t.category AS technology_category
      FROM documentation_topics dt
      JOIN documentation_chapters dc ON dc.id = dt.chapter_id
      JOIN learning_modules lm ON lm.id = dc.learning_module_id
      JOIN learning_paths lp ON lp.id = lm.learning_path_id
      JOIN technologies t ON t.id = lp.technology_id
      WHERE dt.slug = ? OR dt.id = ?
    `).get(slug, slug);
    if (!row) throw new HttpError(404, 'Documentation topic not found.', 'NOT_FOUND');

    // Compute previous / next within the same learning path
    const siblings = db.prepare(`
      SELECT dt.id, dt.slug, dt.title, dt.level
      FROM documentation_topics dt
      JOIN documentation_chapters dc ON dc.id = dt.chapter_id
      JOIN learning_modules lm ON lm.id = dc.learning_module_id
      WHERE lm.learning_path_id = ?
      ORDER BY lm.module_number, dc.chapter_number, dt.sort_order
    `).all(row.path_id);
    const idx = siblings.findIndex((s) => s.id === row.id);
    const prevTopic = idx > 0 ? siblings[idx - 1] : null;
    const nextTopic = idx >= 0 && idx < siblings.length - 1 ? siblings[idx + 1] : null;

    let isCompleted = false;
    if (user) {
      db.prepare(`
        INSERT INTO documentation_progress (user_id, doc_topic_id, is_completed, last_visited_at)
        VALUES (?, ?, 0, datetime('now'))
        ON CONFLICT (user_id, doc_topic_id) DO UPDATE SET last_visited_at = datetime('now')
      `).run(user.id, row.id);
      const prog = db.prepare('SELECT is_completed FROM documentation_progress WHERE user_id = ? AND doc_topic_id = ?').get(user.id, row.id);
      isCompleted = Boolean(prog?.is_completed);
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
        chapterTitle: row.chapter_title,
        moduleTitle: row.module_title,
        pathTitle: row.path_title,
        technologySlug: row.technology_slug,
        technologyName: row.technology_name,
        technologyCategory: row.technology_category,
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
        relatedProblems,
        isCompleted,
      },
      prevTopic,
      nextTopic,
      relatedTopics: siblings.filter((s) => s.id !== row.id).slice(0, 6),
    });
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
