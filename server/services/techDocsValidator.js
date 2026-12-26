import { safeJsonParse } from '../db.js';

/**
 * Automated Quality & Compliance Validator for the Tech Docs Knowledge Base.
 * Checks:
 *  1. Duplicate canonical topic slugs / normalized titles
 *  2. Broken / non-200 / unchecked external URLs
 *  3. Unmapped academic subjects (CSE reference + official legacy)
 *  4. Missing structured content sections
 *  5. Missing or unverified code examples
 *  6. Missing / restricted license references
 *  7. Orphaned hierarchy nodes & prerequisite cycles
 *  8. Broken internal links (related_problem_slugs, prerequisites, related topics)
 */
export function validateTechDocsKnowledgeBase(db) {
  const totalTechCategories = db.prepare('SELECT COUNT(*) AS c FROM technologies').get().c;
  const totalLearningPaths = db.prepare('SELECT COUNT(*) AS c FROM learning_paths').get().c;
  const totalDocTopics = db.prepare('SELECT COUNT(*) AS c FROM documentation_topics').get().c;
  const publishedTopics = db.prepare(`SELECT COUNT(*) AS c FROM documentation_topics WHERE workflow_status = 'PUBLISHED'`).get().c;
  const awaitingReviewTopics = db.prepare(`SELECT COUNT(*) AS c FROM documentation_topics WHERE workflow_status IN ('DRAFT','IN_REVIEW','APPROVED')`).get().c;

  // Curriculum coverage (B.Tech CSE)
  const cseSubjects = db.prepare(`
    SELECT s.id, s.code, s.name, r.code AS regulation_code, r.is_reference_seed
    FROM subjects s
    JOIN academic_regulations r ON r.id = s.regulation_id
    WHERE r.program_id = 'btech-cse'
  `).all();
  const mappedSubjectRows = new Set(
    db.prepare('SELECT DISTINCT subject_id FROM topic_subject_mappings').all().map((r) => r.subject_id)
  );
  const unmappedCseSubjects = cseSubjects
    .filter((s) => !mappedSubjectRows.has(s.id))
    .map((s) => ({ id: s.id, code: s.code, name: s.name, regulationCode: s.regulation_code }));

  const totalCurriculumTopicsCse = db.prepare(`
    SELECT COUNT(*) AS c
    FROM topics t
    JOIN chapters c ON c.id = t.chapter_id
    JOIN units u ON u.id = c.unit_id
    JOIN subjects s ON s.id = u.subject_id
    JOIN academic_regulations r ON r.id = s.regulation_id
    WHERE r.program_id = 'btech-cse'
  `).get().c;

  // 1. Duplicate topic titles
  const duplicateTitles = db.prepare(`
    SELECT lower(trim(title)) AS norm_title, COUNT(*) AS cnt, group_concat(slug, ', ') AS slugs
    FROM documentation_topics
    GROUP BY lower(trim(title))
    HAVING COUNT(*) > 1
  `).all();

  // 2. Duplicate resource URLs
  const duplicateResourceUrls = db.prepare(`
    SELECT lower(trim(canonical_url)) AS norm_url, COUNT(*) AS cnt
    FROM educational_resources
    GROUP BY lower(trim(canonical_url))
    HAVING COUNT(*) > 1
  `).all();

  // 3. External resource health & workflow counts
  const totalResources = db.prepare('SELECT COUNT(*) AS c FROM educational_resources').get().c;
  const approvedResources = db.prepare(`SELECT COUNT(*) AS c FROM educational_resources WHERE workflow_status IN ('APPROVED','PUBLISHED')`).get().c;
  const pendingResources = db.prepare(`SELECT COUNT(*) AS c FROM educational_resources WHERE workflow_status IN ('DRAFT','IN_REVIEW')`).get().c;
  const failedUrlResources = db.prepare(`
    SELECT id, title, canonical_url, http_status, verification_status
    FROM educational_resources
    WHERE http_status IS NOT NULL AND (http_status < 200 OR http_status >= 400)
  `).all();
  const uncheckedUrlCount = db.prepare(`SELECT COUNT(*) AS c FROM educational_resources WHERE http_status IS NULL`).get().c;

  // 4. Topics missing structured content sections
  const missingStructuredContent = db.prepare(`
    SELECT dt.slug, dt.title
    FROM documentation_topics dt
    LEFT JOIN documentation_content dc ON dc.doc_topic_id = dt.id
    WHERE dc.doc_topic_id IS NULL
       OR trim(coalesce(dc.introduction, '')) = ''
       OR trim(coalesce(dc.definition, '')) = ''
       OR trim(coalesce(dc.detailed_explanation_md, '')) = ''
  `).all();

  // 5. Topics with external references vs without
  const topicsWithExternalRefs = db.prepare(`SELECT COUNT(DISTINCT doc_topic_id) AS c FROM topic_resources`).get().c;
  const topicsWithOriginalDocs = db.prepare(`
    SELECT COUNT(*) AS c FROM documentation_content dc
    JOIN documentation_topics dt ON dt.id = dc.doc_topic_id
    WHERE dt.origin_type IN ('ORIGINAL_PLATFORM','ADMIN_AUTHORED','OFFICIAL_DOC_DERIVED')
  `).get().c;

  // 6. Code example verification coverage
  const totalExamples = db.prepare('SELECT COUNT(*) AS c FROM documentation_examples').get().c;
  const verifiedExamples = db.prepare(`SELECT COUNT(*) AS c FROM documentation_examples WHERE is_verified_output = 1`).get().c;
  const unverifiedExamples = db.prepare(`
    SELECT de.doc_topic_id, de.language, de.title, de.verification_method
    FROM documentation_examples de
    WHERE de.is_verified_output = 0
  `).all();

  // 7. Licensing compliance checks
  const missingLicenseTopics = db.prepare(`
    SELECT slug, title FROM documentation_topics WHERE license_id IS NULL
  `).all();
  const licensingIssues = db.prepare(`
    SELECT er.id, er.title, er.canonical_url, er.permission_status, cl.spdx_code, cl.link_only_policy
    FROM educational_resources er
    JOIN content_licenses cl ON cl.id = er.license_id
    WHERE (cl.link_only_policy = 1 AND er.content_type NOT IN ('EXTERNAL_METADATA_ONLY','OFFICIAL_DOC_LINK'))
       OR er.source_id IS NULL
  `).all();

  // 8. Broken internal links (coding problems, prerequisites, related topics)
  const validProblemSlugs = new Set(db.prepare('SELECT slug FROM coding_questions').all().map((r) => r.slug));
  const brokenProblemLinks = [];
  for (const row of db.prepare('SELECT slug, related_problem_slugs_json FROM documentation_topics').all()) {
    for (const ps of safeJsonParse(row.related_problem_slugs_json, [])) {
      if (!validProblemSlugs.has(ps)) brokenProblemLinks.push({ topicSlug: row.slug, problemSlug: ps });
    }
  }

  // Prerequisite cycle detection (DFS 3-color)
  const prereqEdges = db.prepare('SELECT doc_topic_id, prerequisite_doc_topic_id FROM topic_prerequisites').all();
  const adj = new Map();
  for (const e of prereqEdges) {
    if (!adj.has(e.doc_topic_id)) adj.set(e.doc_topic_id, []);
    adj.get(e.doc_topic_id).push(e.prerequisite_doc_topic_id);
  }
  const color = new Map(); // 0=unvisited, 1=visiting, 2=done
  const cycles = [];
  const dfs = (u, stack) => {
    color.set(u, 1);
    for (const v of adj.get(u) || []) {
      if (color.get(v) === 1) cycles.push([...stack.slice(stack.indexOf(v)), v]);
      else if (!color.get(v)) dfs(v, [...stack, v]);
    }
    color.set(u, 2);
  };
  for (const node of adj.keys()) {
    if (!color.get(node)) dfs(node, [node]);
  }

  // Orphaned hierarchy check
  const orphanedTopics = db.prepare(`
    SELECT dt.slug FROM documentation_topics dt
    LEFT JOIN documentation_chapters dc ON dc.id = dt.chapter_id
    WHERE dc.id IS NULL
  `).all();

  // Broken subject mapping check
  const topicsWithoutSubject = db.prepare(`
    SELECT COUNT(*) AS c FROM documentation_topics dt
    LEFT JOIN topic_subject_mappings tsm ON tsm.doc_topic_id = dt.id
    WHERE tsm.id IS NULL
  `).get().c;

  // Source counts breakdown
  const sourceBreakdown = db.prepare(`
    SELECT cs.slug, cs.name, cs.collection_mode, cs.ai_crawlers_blocked, cl.spdx_code,
           COUNT(er.id) AS resource_count
    FROM content_sources cs
    JOIN content_licenses cl ON cl.id = cs.license_id
    LEFT JOIN educational_resources er ON er.source_id = cs.id
    GROUP BY cs.id
    ORDER BY resource_count DESC, cs.name
  `).all();

  const totalExercises = db.prepare('SELECT COUNT(*) AS c FROM documentation_exercises').get().c;

  return {
    generatedAt: new Date().toISOString(),
    summary: {
      totalTechCategories,
      totalLearningPaths,
      totalDocTopics,
      publishedTopics,
      awaitingReviewTopics,
      topicsWithOriginalDocs,
      topicsWithExternalRefs,
      topicsAwaitingStructuredContent: missingStructuredContent.length,
      topicsWithoutAcademicMappingStandalone: topicsWithoutSubject,
      totalCseSubjects: cseSubjects.length,
      mappedCseSubjects: cseSubjects.length - unmappedCseSubjects.length,
      unmappedCseSubjectsCount: unmappedCseSubjects.length,
      totalCurriculumTopicsCse,
      totalResources,
      approvedResources,
      pendingResources,
      failedUrlCount: failedUrlResources.length,
      uncheckedUrlCount,
      totalExamples,
      verifiedExamples,
      unverifiedExamplesCount: unverifiedExamples.length,
      totalExercises,
      duplicateTitleCount: duplicateTitles.length,
      duplicateResourceUrlCount: duplicateResourceUrls.length,
      missingLicenseTopicCount: missingLicenseTopics.length,
      licensingIssueCount: licensingIssues.length,
      brokenInternalProblemLinks: brokenProblemLinks.length,
      prerequisiteCycleCount: cycles.length,
      orphanedTopicCount: orphanedTopics.length,
    },
    sourceBreakdown,
    issues: {
      unmappedCseSubjects,
      duplicateTitles,
      duplicateResourceUrls,
      failedUrlResources,
      missingStructuredContent: missingStructuredContent.slice(0, 30),
      unverifiedExamples: unverifiedExamples.slice(0, 30),
      missingLicenseTopics,
      licensingIssues,
      brokenProblemLinks,
      prerequisiteCycles: cycles,
      orphanedTopics,
    },
  };
}
