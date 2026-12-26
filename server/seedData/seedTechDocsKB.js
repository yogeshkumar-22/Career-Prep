import crypto from 'node:crypto';
import { safeJsonParse } from '../db.js';
import { CONTENT_LICENSES, CONTENT_SOURCES, VERIFIED_EDUCATIONAL_RESOURCES } from './techDocsSources.js';
import { EXTRA_STANDALONE_TECH_CATEGORIES, PART_A_PATHS } from './techDocsPathsPartA.js';
import { PART_B_PATHS } from './techDocsPathsPartB.js';

function sid(prefix, key) {
  return `${prefix}_${crypto.createHash('sha256').update(`${prefix}:${key}`).digest('hex').slice(0, 20)}`;
}

// Keyword -> canonical Tech Doc slugs for dynamic subject-to-doc mapping across ALL CSE subjects
// (both CAMPUSSTACK-REF and official legacy video-page subjects). Zero duplicate doc content!
const SUBJECT_TO_DOCS_RULES = [
  { match: /\bprogramming in c\b|c programming/i, docs: ['lang-c-beginner', 'pf-variables-types', 'pf-control-flow-loops', 'pf-functions-recursion'] },
  { match: /digital logic/i, docs: ['coa-number-systems', 'pf-computer-basics'] },
  { match: /electrical|electronics|mechanics|physics|chemistry|environmental|mathematics|probability|economics|communication|legal|ethical|entrepreneurship|bioinformatics/i, docs: ['pf-computer-basics', 'pf-algorithms-flowcharts'] },
  { match: /python/i, docs: ['py-intro', 'py-variables', 'py-datatypes', 'py-functions', 'py-lists', 'py-dicts', 'py-oop', 'py-modules'] },
  { match: /linux|git|unix|workshop/i, docs: ['git-workflow', 'git-branching-pr', 'pf-debugging'] },
  { match: /data structures|algorithm design|design & analysis|competitive coding/i, docs: ['dsa-complexity', 'dsa-arrays', 'dsa-strings', 'dsa-linked-lists', 'dsa-stacks', 'dsa-queues', 'dsa-trees-bst', 'dsa-graphs-traversal', 'dsa-searching', 'dsa-sorting', 'dsa-greedy', 'dsa-dp', 'dsa-backtracking'] },
  { match: /object-oriented|oop/i, docs: ['oop-pillars', 'oop-solid-design', 'lang-cpp-beginner', 'lang-java-beginner'] },
  { match: /java programming/i, docs: ['lang-java-beginner', 'lang-java-intermediate', 'oop-pillars', 'oop-solid-design'] },
  { match: /computer organi[sz]ation|architecture/i, docs: ['coa-pipeline-cache', 'coa-number-systems', 'coa-cache-mapping'] },
  { match: /signals|microprocessors|microcontrollers|embedded|iot|edge/i, docs: ['coa-number-systems', 'coa-pipeline-cache'] },
  { match: /discrete mathematics/i, docs: ['dsa-graphs-traversal', 'dsa-trees-bst', 'pf-functions-recursion'] },
  { match: /operating system/i, docs: ['os-processes-threads', 'os-cpu-scheduling', 'os-sync-deadlocks', 'os-virtual-memory'] },
  { match: /automata|compiler/i, docs: ['dsa-stacks', 'dsa-trees-bst', 'dsa-strings'] },
  { match: /software engineering|software testing/i, docs: ['se-sdlc-testing', 'se-architecture-patterns', 'pf-debugging', 'git-branching-pr'] },
  { match: /database|dbms|mysql|php/i, docs: ['dbms-fundamentals', 'dbms-er-relational', 'dbms-normalization', 'dbms-transactions-acid', 'dbms-indexing-recovery', 'sql-joins-aggregation', 'sql-ctes-window-functions'] },
  { match: /computer networks/i, docs: ['cn-http-tcp', 'cn-routing-congestion', 'cn-app-protocols'] },
  { match: /artificial intelligence|information retrieval/i, docs: ['ai-search-heuristics', 'aiml-intro'] },
  { match: /machine learning|data mining/i, docs: ['aiml-intro', 'sql-joins-aggregation', 'dl-neural-networks'] },
  { match: /deep learning|generative ai|llm/i, docs: ['dl-neural-networks', 'aiml-intro'] },
  { match: /web tech|web design|mobile application/i, docs: ['web-html-semantics', 'web-css-flexbox-grid', 'web-frontend-state', 'be-rest-design', 'lang-js-beginner'] },
  { match: /cryptography|network security/i, docs: ['sec-crypto-basics', 'sec-owasp-top10'] },
  { match: /distributed systems|system design|big data|streaming|sre|reliability/i, docs: ['sd-sharding-reliability', 'be-caching-queues', 'tech-sysdesign-beginner'] },
  { match: /cloud computing|devops/i, docs: ['cloud-service-models', 'cloud-docker-k8s', 'git-branching-pr'] },
  { match: /blockchain/i, docs: ['sec-crypto-basics', 'sd-sharding-reliability'] },
  { match: /aptitude|interview|resume|capstone/i, docs: ['dsa-complexity', 'dsa-arrays', 'dbms-fundamentals', 'os-processes-threads', 'cn-http-tcp'] },
];

const TECH_DEFAULT_RESOURCES = {
  'prog-fundamentals': ['res-gfg-dsa', 'res-py-tutorial'],
  'lang-c': ['res-gfg-c', 'res-prog-c'],
  'lang-cpp': ['res-cpp-tut', 'res-cpp-stl', 'res-gfg-cpp', 'res-prog-cpp'],
  'lang-java': ['res-java-learn', 'res-java-col', 'res-gfg-java', 'res-prog-java'],
  'lang-python': ['res-py-tutorial', 'res-gfg-python', 'res-prog-python'],
  'lang-js': ['res-mdn-js', 'res-mdn-closures', 'res-mdn-promises'],
  'cs-dsa': ['res-gfg-dsa', 'res-prog-dsa'],
  'cs-oop': ['res-java-oop'],
  'cs-dbms': ['res-gfg-dbms', 'res-pg-mvcc', 'res-pg-indexes', 'res-tpt-dbms'],
  'cs-os': ['res-ostep', 'res-gfg-os'],
  'cs-cn': ['res-mdn-http', 'res-gfg-cn'],
  'cs-coa': ['res-tp-coa', 'res-gfg-coa'],
  'cs-se': ['res-tp-se', 'res-gfg-se'],
  'web-dev': ['res-mdn-html', 'res-mdn-css', 'res-react-dev', 'res-w3-html', 'res-w3-css'],
  'backend-dev': ['res-mdn-http', 'res-gfg-sysdesign'],
  'lang-sql': ['res-pg-sql', 'res-pg-tut', 'res-w3-sql'],
  'tools-git': ['res-pro-git'],
  'tech-sysdesign': ['res-gfg-sysdesign'],
  'tech-aiml': ['res-sklearn', 'res-pytorch', 'res-gfg-ml'],
  'tech-cloud': ['res-docker', 'res-k8s', 'res-gfg-cloud'],
  'tech-cybersecurity': ['res-owasp-top10', 'res-mdn-security'],
};

const DRAFT_DEMO_TOPICS = [
  {
    techSlug: 'backend-dev',
    chapterId: 'dchap-be-rest',
    slug: 'be-graphql-vs-rest-draft',
    title: 'GraphQL vs REST API Trade-offs (Draft)',
    level: 'Intermediate',
    workflowStatus: 'IN_REVIEW',
    explanation: 'Working draft comparing REST resource endpoints with GraphQL schema-driven queries for complex frontend views. Awaiting technical review before publishing.',
    intro: 'REST and GraphQL solve API data fetching with different trade-offs around caching, over-fetching, and operational complexity.',
    definition: 'GraphQL exposes a strongly typed schema over a single endpoint letting clients request exact field trees, whereas REST maps resources to HTTP URLs.',
  },
];

export function seedTechDocsKnowledgeBase(db) {
  const now = '2026-12-25T17:40:00Z';

  // 1. Content Licenses
  const insLic = db.prepare(`
    INSERT OR IGNORE INTO content_licenses
    (id, spdx_code, name, permits_storage, permits_modification, permits_commercial, requires_attribution, share_alike, link_only_policy, license_url, summary)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  for (const l of CONTENT_LICENSES) {
    insLic.run(l.id, l.spdxCode, l.name, l.permitsStorage, l.permitsModification, l.permitsCommercial, l.requiresAttribution, l.shareAlike, l.linkOnlyPolicy, l.licenseUrl, l.summary);
  }

  // 2. Content Sources
  const insSrc = db.prepare(`
    INSERT OR IGNORE INTO content_sources
    (id, slug, name, domain, base_url, source_kind, robots_txt_url, robots_checked_at, robots_http_status, ai_crawlers_blocked, disallowed_paths_json, tos_url, tos_summary, license_id, collection_mode, rate_limit_ms, notes)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  for (const s of CONTENT_SOURCES) {
    insSrc.run(
      s.id, s.slug, s.name, s.domain, s.baseUrl, s.sourceKind,
      s.robotsTxtUrl, s.robotsCheckedAt, s.robotsHttpStatus, s.aiCrawlersBlocked,
      JSON.stringify(s.disallowedPaths), s.tosUrl, s.tosSummary,
      s.licenseId, s.collectionMode, s.rateLimitMs, s.notes
    );
  }

  // 3. Verified External Educational Resources (metadata + URL only — zero copied articles!)
  const insRes = db.prepare(`
    INSERT OR IGNORE INTO educational_resources
    (id, source_id, license_id, canonical_url, title, category, metadata_description, resource_type, content_type, permission_status, verification_status, workflow_status, http_status, last_verified_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  for (const r of VERIFIED_EDUCATIONAL_RESOURCES) {
    insRes.run(
      r.id, r.sourceId, r.licenseId, r.url, r.title, r.category, r.desc,
      r.type, 'EXTERNAL_METADATA_ONLY', 'LINK_ONLY_METADATA', 'URL_REACHABLE_200',
      r.status, 200, now
    );
  }

  // 4. Add standalone Cloud & Cybersecurity categories (total 21 technologies)
  const insTech = db.prepare(`
    INSERT OR IGNORE INTO technologies (id, slug, category, name, badge, summary, sort_order)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);
  const maxSort = db.prepare('SELECT COALESCE(MAX(sort_order), 0) AS m FROM technologies').get().m;
  EXTRA_STANDALONE_TECH_CATEGORIES.forEach((cat, idx) => {
    insTech.run(cat.slug, cat.slug, cat.category, cat.name, cat.badge, cat.summary, maxSort + idx + 1);
  });

  // 5. Insert canonical Part A & Part B paths + 17-section content + examples + exercises
  const insLP = db.prepare(`INSERT OR IGNORE INTO learning_paths (id, technology_id, slug, title, level, description, sort_order) VALUES (?, ?, ?, ?, ?, ?, ?)`);
  const insMod = db.prepare(`INSERT OR IGNORE INTO learning_modules (id, learning_path_id, module_number, title) VALUES (?, ?, ?, ?)`);
  const insDC = db.prepare(`INSERT OR IGNORE INTO documentation_chapters (id, learning_module_id, chapter_number, title) VALUES (?, ?, ?, ?)`);
  const insDT = db.prepare(`
    INSERT OR IGNORE INTO documentation_topics
    (id, chapter_id, slug, title, sort_order, level, explanation_md, syntax_block, code_language, code_example, expected_output, step_by_step_json, practical_example, common_mistakes_json, interview_questions_json, related_problem_slugs_json, related_topic_slugs_json, subtopics_json, workflow_status, estimated_minutes, prerequisites_summary, learning_objectives_json, origin_type, license_id, version_number, published_at, last_verified_at, is_canonical)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)
  `);
  const insContent = db.prepare(`
    INSERT OR IGNORE INTO documentation_content
    (doc_topic_id, introduction, definition, detailed_explanation_md, key_concepts_json, syntax_notes, real_world_applications_json, advantages_json, disadvantages_json, common_mistakes_json, interview_qa_json, references_json, attribution_note)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  const insEx = db.prepare(`
    INSERT OR IGNORE INTO documentation_examples
    (id, doc_topic_id, sort_order, language, title, code_content, expected_output, explanation_steps_json, is_verified_output, verification_method, verified_at, origin_type, license_id)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'ORIGINAL_PLATFORM', 'lic-campusstack-original')
  `);
  const insExercise = db.prepare(`
    INSERT OR IGNORE INTO documentation_exercises
    (id, doc_topic_id, sort_order, exercise_type, difficulty, prompt_md, options_json, answer_index, hint_md, solution_md, linked_problem_slug)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  const insTR = db.prepare(`
    INSERT OR IGNORE INTO topic_resources (doc_topic_id, resource_id, relevance_score, sort_order, is_primary)
    VALUES (?, ?, ?, ?, ?)
  `);

  const allNewPaths = [...PART_A_PATHS, ...PART_B_PATHS];
  const graphPrereqs = [];
  const graphRelated = [];
  let newTopicsSeeded = 0;

  for (const p of allNewPaths) {
    const nextOrder = (db.prepare('SELECT COALESCE(MAX(sort_order), 0) AS m FROM learning_paths WHERE technology_id = ?').get(p.techSlug).m) + 1;
    insLP.run(p.pathId, p.techSlug, p.pathSlug, p.pathTitle, p.pathLevel, p.pathDesc, nextOrder);
    insMod.run(p.moduleId, p.pathId, 1, p.moduleTitle);

    for (const ch of p.chapters) {
      insDC.run(ch.id, p.moduleId, ch.number, ch.title);
      ch.topics.forEach((t, tIdx) => {
        const primaryEx = t.examples?.[0] || null;
        insDT.run(
          t.slug, ch.id, t.slug, t.title, tIdx + 1, t.level,
          t.explanation, t.syntax || null, primaryEx?.lang || 'text',
          primaryEx?.code || null, primaryEx?.output || null,
          JSON.stringify(primaryEx?.steps || []),
          (t.apps || [])[0] || null,
          JSON.stringify(t.mistakes || []),
          JSON.stringify(t.interviews || []),
          JSON.stringify(t.relatedProblems || []),
          JSON.stringify(t.related || []),
          JSON.stringify(t.keyConcepts || []),
          'PUBLISHED', t.estimatedMinutes || 15,
          (t.prereqs || []).length ? `Recommended prior reading: ${t.prereqs.join(', ')}` : 'None (beginner friendly)',
          JSON.stringify(t.objectives || []),
          'ORIGINAL_PLATFORM', 'lic-campusstack-original', 1, now, now
        );

        const refs = (t.resourceIds || []).map((rid) => {
          const row = db.prepare('SELECT title, canonical_url FROM educational_resources WHERE id = ?').get(rid);
          return row ? { title: row.title, url: row.canonical_url } : null;
        }).filter(Boolean);

        insContent.run(
          t.slug, t.intro, t.definition, t.explanation,
          JSON.stringify(t.keyConcepts || []), t.syntax || null,
          JSON.stringify(t.apps || []), JSON.stringify(t.pros || []),
          JSON.stringify(t.cons || []), JSON.stringify(t.mistakes || []),
          JSON.stringify((t.interviews || []).map((q) => ({ q, note: 'Review related module and worked example.' }))),
          JSON.stringify(refs),
          'Original explanation authored for CampusStack ITER/SOA. External links are provided strictly as metadata references.'
        );

        (t.examples || []).forEach((ex, eIdx) => {
          insEx.run(
            sid('dox', `${t.slug}-${ex.lang}-${eIdx}`),
            t.slug, eIdx + 1, ex.lang, ex.title, ex.code, ex.output,
            JSON.stringify(ex.steps || []), 0,
            ['html', 'css', 'bash'].includes(ex.lang) ? 'CONCEPTUAL' : 'STATIC_REVIEW',
            now
          );
        });

        (t.exercises || []).forEach((ex, eIdx) => {
          insExercise.run(
            sid('dex', `${t.slug}-${eIdx}`),
            t.slug, eIdx + 1, ex.type || 'KNOWLEDGE_CHECK', ex.diff || t.level,
            ex.prompt, JSON.stringify(ex.options || []),
            ex.answerIndex ?? null, ex.hint || null, ex.solution || null,
            (t.relatedProblems || [])[0] || null
          );
        });
        if ((t.relatedProblems || []).length > 0) {
          insExercise.run(
            sid('dex', `${t.slug}-codinglink`),
            t.slug, (t.exercises?.length || 0) + 1, 'CODING_LINK', t.level,
            `Apply "${t.title}" inside the Coding Practice Arena: solve ${t.relatedProblems[0]}.`,
            '[]', null, null, null, t.relatedProblems[0]
          );
        }

        (t.resourceIds || []).forEach((rid, rIdx) => {
          insTR.run(t.slug, rid, rIdx === 0 ? 0.98 : 0.9, rIdx + 1, rIdx === 0 ? 1 : 0);
        });

        for (const pre of t.prereqs || []) graphPrereqs.push([t.slug, pre]);
        for (const rel of t.related || []) graphRelated.push([t.slug, rel]);
        newTopicsSeeded++;
      });
    }
  }

  // Seed 1 IN_REVIEW demo topic to demonstrate admin draft->review->publish workflow
  for (const dt of DRAFT_DEMO_TOPICS) {
    insDT.run(
      dt.slug, dt.chapterId, dt.slug, dt.title, 99, dt.level,
      dt.explanation, null, 'text', null, null, '[]', null, '[]', '[]', '[]', '[]', '[]',
      dt.workflowStatus, 15, 'be-rest-design', JSON.stringify(['Compare REST vs GraphQL trade-offs']),
      'ORIGINAL_PLATFORM', 'lic-campusstack-original', 1, null, now
    );
    insContent.run(
      dt.slug, dt.intro, dt.definition, dt.explanation,
      '["Typed schema","Over/under-fetching"]', null, '[]', '[]', '[]', '[]', '[]', '[]',
      'Draft awaiting reviewer approval before student publication.'
    );
    db.prepare(`
      INSERT OR IGNORE INTO content_reviews (id, entity_type, entity_id, from_status, to_status, decision_note)
      VALUES (?, 'DOC_TOPIC', ?, 'DRAFT', 'IN_REVIEW', 'Seeded sample awaiting moderator/admin review.')
    `).run(sid('rev', dt.slug), dt.slug);
  }

  // 6. Enrich ALL existing documentation_topics (Python 16 + Mastery + Starter) with structured content & license!
  const existingTopics = db.prepare(`
    SELECT dt.*, t.slug AS tech_slug, t.name AS tech_name
    FROM documentation_topics dt
    JOIN documentation_chapters dc ON dc.id = dt.chapter_id
    JOIN learning_modules lm ON lm.id = dc.learning_module_id
    JOIN learning_paths lp ON lp.id = lm.learning_path_id
    JOIN technologies t ON t.id = lp.technology_id
  `).all();

  const updTopicMeta = db.prepare(`
    UPDATE documentation_topics
    SET license_id = COALESCE(license_id, 'lic-campusstack-original'),
        origin_type = COALESCE(origin_type, 'ORIGINAL_PLATFORM'),
        published_at = COALESCE(published_at, ?),
        last_verified_at = COALESCE(last_verified_at, ?)
    WHERE id = ?
  `);

  for (const row of existingTopics) {
    updTopicMeta.run(now, now, row.id);
    const hasContent = db.prepare('SELECT doc_topic_id FROM documentation_content WHERE doc_topic_id = ?').get(row.id);
    if (!hasContent) {
      const steps = safeJsonParse(row.step_by_step_json, []);
      const mistakes = safeJsonParse(row.common_mistakes_json, []);
      const interviews = safeJsonParse(row.interview_questions_json, []);
      const subtopics = safeJsonParse(row.subtopics_json, []);
      const defLine = String(row.explanation_md || '').split(/(?<=[.!?])\s+/)[0] || row.title;
      const defaultResIds = TECH_DEFAULT_RESOURCES[row.tech_slug] || [];
      const refs = defaultResIds.map((rid) => {
        const er = db.prepare('SELECT title, canonical_url FROM educational_resources WHERE id = ?').get(rid);
        return er ? { title: er.title, url: er.canonical_url } : null;
      }).filter(Boolean);

      insContent.run(
        row.id,
        `Core concept guide for ${row.title} inside the ${row.tech_name} track.`,
        defLine,
        row.explanation_md,
        JSON.stringify(subtopics.length ? subtopics : steps.slice(0, 4)),
        row.syntax_block || null,
        JSON.stringify(row.practical_example ? [row.practical_example] : [`Applied in ${row.tech_name} lab coursework, projects, and technical interviews.`]),
        JSON.stringify(['Builds foundational fluency for exams and coding rounds.', 'Reusable canonical topic shared across Academic Materials and Tech Docs.']),
        JSON.stringify(['Should be paired with hands-on exercises and coding problems for mastery.']),
        JSON.stringify(mistakes),
        JSON.stringify(interviews.map((q) => ({ q, note: 'Practice explaining clearly with an example.' }))),
        JSON.stringify(refs),
        'Original CampusStack documentation. External reference links are metadata-only pointers to official/educational sources.'
      );
    }

    // Ensure code example mirrored into documentation_examples
    const hasEx = db.prepare('SELECT id FROM documentation_examples WHERE doc_topic_id = ?').get(row.id);
    if (!hasEx && row.code_example) {
      const lang = (row.code_language || 'text').toLowerCase();
      insEx.run(
        sid('dox', `${row.id}-primary`),
        row.id, 1, lang, `${row.title} — Worked Example`,
        row.code_example, row.expected_output || null,
        row.step_by_step_json || '[]', 0,
        ['text', 'bash', 'html', 'css'].includes(lang) ? 'CONCEPTUAL' : 'STATIC_REVIEW',
        now
      );
    }

    // Ensure default exercises exist
    const hasExercise = db.prepare('SELECT id FROM documentation_exercises WHERE doc_topic_id = ?').get(row.id);
    if (!hasExercise) {
      const relProbs = safeJsonParse(row.related_problem_slugs_json, []);
      insExercise.run(
        sid('dex', `${row.id}-practice`),
        row.id, 1, relProbs.length ? 'CODING_LINK' : 'PRACTICE',
        ['Beginner', 'Intermediate', 'Advanced'].includes(row.level) ? row.level : 'Intermediate',
        `Explain "${row.title}" in your own words and trace the worked example on one custom edge-case input.`,
        '[]', null,
        'Walk line by line tracking variable values and boundary conditions.',
        'Check output mentally first, then compare against the expected output or local compiler.',
        relProbs[0] || null
      );
    }

    // Ensure external references attached
    const hasTR = db.prepare('SELECT doc_topic_id FROM topic_resources WHERE doc_topic_id = ?').get(row.id);
    if (!hasTR) {
      const resIds = TECH_DEFAULT_RESOURCES[row.tech_slug] || [];
      resIds.forEach((rid, rIdx) => {
        insTR.run(row.id, rid, 0.88, rIdx + 1, rIdx === 0 ? 1 : 0);
      });
    }
  }

  // 7. Insert prerequisite & related-topic edges (only between existing IDs)
  const validDocIds = new Set(db.prepare('SELECT id FROM documentation_topics').all().map((r) => r.id));
  const insPre = db.prepare('INSERT OR IGNORE INTO topic_prerequisites (doc_topic_id, prerequisite_doc_topic_id) VALUES (?, ?)');
  const insRel = db.prepare('INSERT OR IGNORE INTO topic_related_topics (doc_topic_id, related_doc_topic_id, relation_label, weight) VALUES (?, ?, ?, ?)');

  for (const [a, b] of graphPrereqs) {
    if (a !== b && validDocIds.has(a) && validDocIds.has(b)) insPre.run(a, b);
  }
  for (const [a, b] of graphRelated) {
    if (a !== b && validDocIds.has(a) && validDocIds.has(b)) {
      insRel.run(a, b, 'RELATED', 0.9);
      insRel.run(b, a, 'RELATED', 0.9);
    }
  }

  // Chain Python Fundamentals sequential prerequisites cleanly
  const pySeq = ['py-intro', 'py-install', 'py-variables', 'py-datatypes', 'py-operators', 'py-conditionals', 'py-loops', 'py-functions', 'py-lists', 'py-tuples', 'py-dicts', 'py-sets', 'py-file-handling', 'py-exceptions', 'py-oop', 'py-modules'];
  for (let i = 1; i < pySeq.length; i++) {
    if (validDocIds.has(pySeq[i]) && validDocIds.has(pySeq[i - 1])) {
      insPre.run(pySeq[i], pySeq[i - 1]);
    }
  }

  // 8. Map canonical Tech Docs topics <-> ALL B.Tech CSE Subjects (both REF & official legacy!)
  const cseSubjects = db.prepare(`
    SELECT s.id, s.code, s.name, r.code AS reg_code
    FROM subjects s
    JOIN academic_regulations r ON r.id = s.regulation_id
    WHERE r.program_id = 'btech-cse'
  `).all();

  const insTSM = db.prepare(`
    INSERT OR IGNORE INTO topic_subject_mappings (id, doc_topic_id, subject_id, unit_id, academic_topic_id, mapping_type, confidence, notes)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);

  let subjectMappingsCount = 0;
  for (const sub of cseSubjects) {
    const firstUnit = db.prepare('SELECT id FROM units WHERE subject_id = ? ORDER BY unit_number LIMIT 1').get(sub.id)?.id || null;
    const firstAcTopic = firstUnit ? db.prepare('SELECT t.id FROM topics t JOIN chapters c ON c.id = t.chapter_id WHERE c.unit_id = ? ORDER BY c.chapter_number, t.sort_order LIMIT 1').get(firstUnit)?.id || null : null;

    const matchedDocs = new Set();
    for (const rule of SUBJECT_TO_DOCS_RULES) {
      if (rule.match.test(sub.name)) {
        for (const dSlug of rule.docs) {
          if (validDocIds.has(dSlug)) matchedDocs.add(dSlug);
        }
      }
    }
    if (matchedDocs.size === 0 && validDocIds.has('pf-algorithms-flowcharts')) {
      matchedDocs.add('pf-algorithms-flowcharts');
    }

    let idx = 0;
    for (const docSlug of matchedDocs) {
      insTSM.run(
        sid('tsm', `${docSlug}-${sub.id}`),
        docSlug, sub.id, firstUnit, firstAcTopic,
        idx < 2 ? 'PRIMARY' : 'SUPPLEMENTARY',
        idx < 2 ? 0.95 : 0.85,
        `Canonical Tech Doc reused for ${sub.code} (${sub.reg_code}).`
      );
      subjectMappingsCount++;
      idx++;
    }
  }

  return {
    licenses: CONTENT_LICENSES.length,
    sources: CONTENT_SOURCES.length,
    educationalResources: VERIFIED_EDUCATIONAL_RESOURCES.length,
    newTopicsSeeded,
    draftReviewTopics: DRAFT_DEMO_TOPICS.length,
    subjectMappingsCount,
  };
}
