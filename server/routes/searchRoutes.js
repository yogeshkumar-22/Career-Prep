import { sendJson } from '../httpUtils.js';

export function registerSearchRoutes({ route, db }) {
  // Unified server-side search across ALL modules (replaces eager 1.10 MB client index!)
  route('GET', /^\/api\/v1\/search$/, async ({ res, searchParams }) => {
    const q = (searchParams.get('q') || '').trim().toLowerCase();
    const limit = Math.min(30, Math.max(1, Number(searchParams.get('limit') || 18)));
    const like = `%${q}%`;
    const results = [];

    // Subjects (across ALL programs & regulations!)
    const subjects = q
      ? db.prepare(`
          SELECT s.id, s.code, s.name, r.label AS reg_label, r.program_id, sem.semester_number
          FROM subjects s
          JOIN academic_regulations r ON r.id = s.regulation_id
          LEFT JOIN subject_semesters ss ON ss.subject_id = s.id
          LEFT JOIN semesters sem ON sem.id = ss.semester_id
          WHERE lower(s.name) LIKE ? OR lower(s.code) LIKE ?
          LIMIT 6
        `).all(like, like)
      : db.prepare(`
          SELECT s.id, s.code, s.name, r.label AS reg_label, r.program_id, sem.semester_number
          FROM subjects s
          JOIN academic_regulations r ON r.id = s.regulation_id AND r.program_id = 'btech-cse' AND r.is_reference_seed = 1
          LEFT JOIN subject_semesters ss ON ss.subject_id = s.id
          LEFT JOIN semesters sem ON sem.id = ss.semester_id
          ORDER BY sem.semester_number LIMIT 4
        `).all();
    for (const s of subjects) {
      results.push({
        id: `sub-${s.id}`,
        type: 'Academic Subject',
        title: `${s.code} — ${s.name}`,
        subtitle: `Sem ${s.semester_number || '?'} • ${s.program_id}`,
        route: { portal: 'academic', subjectId: s.id, semNumber: s.semester_number },
      });
    }

    // Tech Docs topics (published only for global search)
    const docs = q
      ? db.prepare(`
          SELECT dt.slug, dt.title, dt.level, t.slug AS tech_slug, t.name AS tech_name
          FROM documentation_topics dt
          JOIN documentation_chapters dc ON dc.id = dt.chapter_id
          JOIN learning_modules lm ON lm.id = dc.learning_module_id
          JOIN learning_paths lp ON lp.id = lm.learning_path_id
          JOIN technologies t ON t.id = lp.technology_id
          WHERE dt.workflow_status = 'PUBLISHED' AND (
            lower(dt.title) LIKE ? OR lower(t.name) LIKE ? OR
            lower(dt.subtopics_json) LIKE ? OR lower(dt.explanation_md) LIKE ?
          )
          LIMIT 6
        `).all(like, like, like, like)
      : db.prepare(`
          SELECT dt.slug, dt.title, dt.level, t.slug AS tech_slug, t.name AS tech_name
          FROM documentation_topics dt
          JOIN documentation_chapters dc ON dc.id = dt.chapter_id
          JOIN learning_modules lm ON lm.id = dc.learning_module_id
          JOIN learning_paths lp ON lp.id = lm.learning_path_id
          JOIN technologies t ON t.id = lp.technology_id
          WHERE dt.workflow_status = 'PUBLISHED' AND t.slug = 'lang-python' LIMIT 3
        `).all();
    for (const d of docs) {
      results.push({
        id: `doc-${d.slug}`,
        type: 'Tech Doc',
        title: d.title,
        subtitle: `${d.tech_name} • ${d.level}`,
        route: { portal: 'docs', techSlug: d.tech_slug, docTopicSlug: d.slug },
      });
    }

    // Coding Questions
    const probs = q
      ? db.prepare(`SELECT slug, display_number, title, difficulty, topic_label FROM coding_questions WHERE is_published = 1 AND (lower(title) LIKE ? OR lower(topic_label) LIKE ?) LIMIT 5`).all(like, like)
      : db.prepare(`SELECT slug, display_number, title, difficulty, topic_label FROM coding_questions WHERE is_published = 1 ORDER BY display_number LIMIT 2`).all();
    for (const p of probs) {
      results.push({
        id: `cq-${p.slug}`,
        type: 'Coding Problem',
        title: `${p.display_number || ''}. ${p.title}`,
        subtitle: `${p.difficulty} • ${p.topic_label}`,
        route: { portal: 'coding', problemSlug: p.slug },
      });
    }

    // Interview Q&As
    if (q) {
      const iqs = db.prepare(`SELECT id, topic, title, difficulty FROM interview_questions WHERE lower(question_text) LIKE ? OR lower(expected_answer) LIKE ? LIMIT 5`).all(like, like);
      for (const iq of iqs) {
        results.push({
          id: `iq-${iq.id}`,
          type: 'Interview Q&A',
          title: iq.title,
          subtitle: `${iq.topic} • ${iq.difficulty}`,
          route: { portal: 'interview', topic: iq.topic, q },
        });
      }
    }

    // Companies
    const comps = q
      ? db.prepare(`SELECT slug, name, industry, tier FROM companies WHERE lower(name) LIKE ? OR lower(industry) LIKE ? LIMIT 4`).all(like, like)
      : db.prepare(`SELECT slug, name, industry, tier FROM companies ORDER BY name LIMIT 2`).all();
    for (const c of comps) {
      results.push({
        id: `comp-${c.slug}`,
        type: 'Company',
        title: c.name,
        subtitle: `${c.industry || 'Tech'} • ${c.tier || ''}`,
        route: { portal: 'placement', placementTab: 'company', companySlug: c.slug },
      });
    }

    sendJson(res, 200, { query: q, results: results.slice(0, limit) });
  });
}
