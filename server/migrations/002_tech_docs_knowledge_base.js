/**
 * Migration 002 (SQLite / node:sqlite runtime):
 * Extends the existing Tech Docs & Academic schema without duplicating
 * subjects, units, chapters, topics, documentation_topics, or user_bookmarks.
 *
 * Adds:
 * - Workflow/provenance columns on documentation_topics (DRAFT -> IN_REVIEW -> APPROVED -> PUBLISHED)
 * - content_licenses
 * - content_sources
 * - documentation_content (structured 17-section article body)
 * - documentation_examples (multi-language verified code examples)
 * - documentation_exercises (practice exercises & knowledge-check MCQs)
 * - educational_resources (discovered external metadata references; zero copied copyrighted text)
 * - topic_resources (M:N bridge)
 * - topic_subject_mappings (canonical topic <-> academic subject/unit/topic M:N)
 * - topic_prerequisites (DAG)
 * - topic_related_topics (weighted cross-links)
 * - content_reviews (immutable review workflow audit trail)
 * - content_versions (version history snapshots)
 * - discovery_runs (background discovery & URL/quality validation runs)
 *
 * Note: documentation_bookmarks reuses existing user_bookmarks (bookmark_type = 'TECH_DOC').
 * Matching PostgreSQL 16+ DDL: server/migrations/postgres/002_tech_docs_knowledge_base.sql
 */

function addColumnIfMissing(db, table, col, definition) {
  const existing = db.prepare(`PRAGMA table_info(${table})`).all().map((r) => r.name);
  if (!existing.includes(col)) {
    db.exec(`ALTER TABLE ${table} ADD COLUMN ${col} ${definition}`);
  }
}

export const migration002 = {
  id: '002_tech_docs_knowledge_base',
  description: 'Add Tech Docs knowledge graph, provenance, licenses, review workflow, versioning, and discovery tables',
  up(db) {
    // 1. License & Source registries (created first for FK clarity)
    db.exec(`
      CREATE TABLE IF NOT EXISTS content_licenses (
        id TEXT PRIMARY KEY,
        spdx_code TEXT NOT NULL UNIQUE,
        name TEXT NOT NULL,
        permits_storage INTEGER NOT NULL DEFAULT 0 CHECK (permits_storage IN (0, 1)),
        permits_modification INTEGER NOT NULL DEFAULT 0 CHECK (permits_modification IN (0, 1)),
        permits_commercial INTEGER NOT NULL DEFAULT 0 CHECK (permits_commercial IN (0, 1)),
        requires_attribution INTEGER NOT NULL DEFAULT 1 CHECK (requires_attribution IN (0, 1)),
        share_alike INTEGER NOT NULL DEFAULT 0 CHECK (share_alike IN (0, 1)),
        link_only_policy INTEGER NOT NULL DEFAULT 1 CHECK (link_only_policy IN (0, 1)),
        license_url TEXT,
        summary TEXT NOT NULL,
        created_at TEXT NOT NULL DEFAULT (datetime('now'))
      );

      CREATE TABLE IF NOT EXISTS content_sources (
        id TEXT PRIMARY KEY,
        slug TEXT NOT NULL UNIQUE,
        name TEXT NOT NULL,
        domain TEXT NOT NULL,
        base_url TEXT NOT NULL,
        source_kind TEXT NOT NULL CHECK (source_kind IN ('PLATFORM_ORIGINAL', 'OFFICIAL_DOCS', 'OPEN_TEXTBOOK', 'TUTORIAL_DIRECTORY', 'UNIVERSITY_OER', 'GITHUB_OPEN')),
        robots_txt_url TEXT,
        robots_checked_at TEXT,
        robots_http_status INTEGER,
        ai_crawlers_blocked INTEGER NOT NULL DEFAULT 0 CHECK (ai_crawlers_blocked IN (0, 1)),
        disallowed_paths_json TEXT NOT NULL DEFAULT '[]',
        tos_url TEXT,
        tos_summary TEXT,
        license_id TEXT NOT NULL REFERENCES content_licenses(id) ON DELETE RESTRICT,
        collection_mode TEXT NOT NULL CHECK (collection_mode IN ('ORIGINAL_AUTHORED', 'OPEN_LICENSED_REUSE', 'METADATA_LINK_ONLY', 'BLOCKED_OR_RESTRICTED')),
        rate_limit_ms INTEGER NOT NULL DEFAULT 2000,
        notes TEXT,
        created_at TEXT NOT NULL DEFAULT (datetime('now')),
        updated_at TEXT NOT NULL DEFAULT (datetime('now'))
      );
      CREATE INDEX IF NOT EXISTS idx_content_sources_domain ON content_sources(domain);
    `);

    // 2. Extend documentation_topics additively (preserving all existing rows!)
    addColumnIfMissing(db, 'documentation_topics', 'workflow_status', "TEXT NOT NULL DEFAULT 'PUBLISHED' CHECK (workflow_status IN ('DRAFT','IN_REVIEW','APPROVED','PUBLISHED','REJECTED','ARCHIVED'))");
    addColumnIfMissing(db, 'documentation_topics', 'estimated_minutes', 'INTEGER NOT NULL DEFAULT 15');
    addColumnIfMissing(db, 'documentation_topics', 'prerequisites_summary', 'TEXT');
    addColumnIfMissing(db, 'documentation_topics', 'learning_objectives_json', "TEXT NOT NULL DEFAULT '[]'");
    addColumnIfMissing(db, 'documentation_topics', 'origin_type', "TEXT NOT NULL DEFAULT 'ORIGINAL_PLATFORM' CHECK (origin_type IN ('ORIGINAL_PLATFORM','OPEN_LICENSED','ADMIN_AUTHORED','OFFICIAL_DOC_DERIVED'))");
    addColumnIfMissing(db, 'documentation_topics', 'license_id', 'TEXT REFERENCES content_licenses(id) ON DELETE SET NULL');
    addColumnIfMissing(db, 'documentation_topics', 'version_number', 'INTEGER NOT NULL DEFAULT 1');
    addColumnIfMissing(db, 'documentation_topics', 'author_user_id', 'TEXT REFERENCES users(id) ON DELETE SET NULL');
    addColumnIfMissing(db, 'documentation_topics', 'reviewer_user_id', 'TEXT REFERENCES users(id) ON DELETE SET NULL');
    addColumnIfMissing(db, 'documentation_topics', 'published_at', 'TEXT');
    addColumnIfMissing(db, 'documentation_topics', 'last_verified_at', 'TEXT');
    addColumnIfMissing(db, 'documentation_topics', 'is_canonical', 'INTEGER NOT NULL DEFAULT 1 CHECK (is_canonical IN (0, 1))');

    // 3. Structured Documentation Content (17-section rich schema)
    db.exec(`
      CREATE TABLE IF NOT EXISTS documentation_content (
        doc_topic_id TEXT PRIMARY KEY REFERENCES documentation_topics(id) ON DELETE CASCADE,
        introduction TEXT NOT NULL,
        definition TEXT NOT NULL,
        detailed_explanation_md TEXT NOT NULL,
        key_concepts_json TEXT NOT NULL DEFAULT '[]',
        syntax_notes TEXT,
        real_world_applications_json TEXT NOT NULL DEFAULT '[]',
        advantages_json TEXT NOT NULL DEFAULT '[]',
        disadvantages_json TEXT NOT NULL DEFAULT '[]',
        common_mistakes_json TEXT NOT NULL DEFAULT '[]',
        interview_qa_json TEXT NOT NULL DEFAULT '[]',
        references_json TEXT NOT NULL DEFAULT '[]',
        attribution_note TEXT,
        updated_at TEXT NOT NULL DEFAULT (datetime('now'))
      );

      -- 4. Multi-language verified code examples
      CREATE TABLE IF NOT EXISTS documentation_examples (
        id TEXT PRIMARY KEY,
        doc_topic_id TEXT NOT NULL REFERENCES documentation_topics(id) ON DELETE CASCADE,
        sort_order INTEGER NOT NULL DEFAULT 1,
        language TEXT NOT NULL,
        title TEXT NOT NULL,
        code_content TEXT NOT NULL,
        expected_output TEXT,
        explanation_steps_json TEXT NOT NULL DEFAULT '[]',
        is_verified_output INTEGER NOT NULL DEFAULT 0 CHECK (is_verified_output IN (0, 1)),
        verification_method TEXT NOT NULL DEFAULT 'STATIC_REVIEW' CHECK (verification_method IN ('EXECUTED_NODE','EXECUTED_PYTHON','EXECUTED_GCC','EXECUTED_GPP','EXECUTED_JAVA','EXECUTED_SQLITE','STATIC_REVIEW','CONCEPTUAL')),
        verified_at TEXT,
        origin_type TEXT NOT NULL DEFAULT 'ORIGINAL_PLATFORM',
        license_id TEXT REFERENCES content_licenses(id) ON DELETE SET NULL,
        UNIQUE (doc_topic_id, language, sort_order)
      );
      CREATE INDEX IF NOT EXISTS idx_doc_examples_topic ON documentation_examples(doc_topic_id, sort_order);

      -- 5. Practice exercises & Knowledge-check MCQs
      CREATE TABLE IF NOT EXISTS documentation_exercises (
        id TEXT PRIMARY KEY,
        doc_topic_id TEXT NOT NULL REFERENCES documentation_topics(id) ON DELETE CASCADE,
        sort_order INTEGER NOT NULL DEFAULT 1,
        exercise_type TEXT NOT NULL CHECK (exercise_type IN ('KNOWLEDGE_CHECK','PRACTICE','CODING_LINK')),
        difficulty TEXT NOT NULL DEFAULT 'Beginner' CHECK (difficulty IN ('Beginner','Intermediate','Advanced')),
        prompt_md TEXT NOT NULL,
        options_json TEXT NOT NULL DEFAULT '[]',
        answer_index INTEGER,
        hint_md TEXT,
        solution_md TEXT,
        linked_problem_slug TEXT,
        UNIQUE (doc_topic_id, sort_order)
      );
      CREATE INDEX IF NOT EXISTS idx_doc_exercises_topic ON documentation_exercises(doc_topic_id, sort_order);

      -- 6. Discovered External Educational Resources (metadata + link only for copyrighted sites!)
      CREATE TABLE IF NOT EXISTS educational_resources (
        id TEXT PRIMARY KEY,
        source_id TEXT NOT NULL REFERENCES content_sources(id) ON DELETE RESTRICT,
        license_id TEXT NOT NULL REFERENCES content_licenses(id) ON DELETE RESTRICT,
        canonical_url TEXT NOT NULL UNIQUE,
        title TEXT NOT NULL,
        category TEXT,
        author_name TEXT,
        published_or_updated_date TEXT,
        metadata_description TEXT,
        resource_type TEXT NOT NULL DEFAULT 'ARTICLE_REF' CHECK (resource_type IN ('OFFICIAL_DOC','OPEN_TEXTBOOK','ARTICLE_REF','VIDEO_LINK','GITHUB_REPO','PDF_OER')),
        content_type TEXT NOT NULL DEFAULT 'EXTERNAL_METADATA_ONLY',
        permission_status TEXT NOT NULL DEFAULT 'LINK_ONLY_METADATA' CHECK (permission_status IN ('LINK_ONLY_METADATA','OPEN_LICENSE_PERMITTED','PLATFORM_OWNED','PENDING_CHECK','RESTRICTED')),
        verification_status TEXT NOT NULL DEFAULT 'DISCOVERED_UNVERIFIED',
        workflow_status TEXT NOT NULL DEFAULT 'IN_REVIEW' CHECK (workflow_status IN ('DRAFT','IN_REVIEW','APPROVED','PUBLISHED','REJECTED','ARCHIVED')),
        http_status INTEGER,
        content_hash TEXT,
        collected_at TEXT NOT NULL DEFAULT (datetime('now')),
        last_verified_at TEXT,
        reviewer_user_id TEXT REFERENCES users(id) ON DELETE SET NULL,
        version_number INTEGER NOT NULL DEFAULT 1
      );
      CREATE INDEX IF NOT EXISTS idx_edu_res_workflow ON educational_resources(workflow_status, source_id);
      CREATE INDEX IF NOT EXISTS idx_edu_res_license ON educational_resources(license_id);

      -- 7. M:N bridges & knowledge graph links
      CREATE TABLE IF NOT EXISTS topic_resources (
        doc_topic_id TEXT NOT NULL REFERENCES documentation_topics(id) ON DELETE CASCADE,
        resource_id TEXT NOT NULL REFERENCES educational_resources(id) ON DELETE CASCADE,
        relevance_score REAL NOT NULL DEFAULT 0.9,
        sort_order INTEGER NOT NULL DEFAULT 1,
        is_primary INTEGER NOT NULL DEFAULT 0 CHECK (is_primary IN (0, 1)),
        PRIMARY KEY (doc_topic_id, resource_id)
      );
      CREATE INDEX IF NOT EXISTS idx_topic_res_resource ON topic_resources(resource_id);

      CREATE TABLE IF NOT EXISTS topic_subject_mappings (
        id TEXT PRIMARY KEY,
        doc_topic_id TEXT NOT NULL REFERENCES documentation_topics(id) ON DELETE CASCADE,
        subject_id TEXT NOT NULL REFERENCES subjects(id) ON DELETE CASCADE,
        unit_id TEXT REFERENCES units(id) ON DELETE SET NULL,
        academic_topic_id TEXT REFERENCES topics(id) ON DELETE SET NULL,
        mapping_type TEXT NOT NULL DEFAULT 'PRIMARY' CHECK (mapping_type IN ('PRIMARY','SUPPLEMENTARY','PREREQUISITE')),
        confidence REAL NOT NULL DEFAULT 1.0,
        notes TEXT,
        created_at TEXT NOT NULL DEFAULT (datetime('now')),
        UNIQUE (doc_topic_id, subject_id)
      );
      CREATE INDEX IF NOT EXISTS idx_tsm_subject ON topic_subject_mappings(subject_id, mapping_type);
      CREATE INDEX IF NOT EXISTS idx_tsm_doc ON topic_subject_mappings(doc_topic_id);

      CREATE TABLE IF NOT EXISTS topic_prerequisites (
        doc_topic_id TEXT NOT NULL REFERENCES documentation_topics(id) ON DELETE CASCADE,
        prerequisite_doc_topic_id TEXT NOT NULL REFERENCES documentation_topics(id) ON DELETE CASCADE,
        PRIMARY KEY (doc_topic_id, prerequisite_doc_topic_id),
        CHECK (doc_topic_id <> prerequisite_doc_topic_id)
      );

      CREATE TABLE IF NOT EXISTS topic_related_topics (
        doc_topic_id TEXT NOT NULL REFERENCES documentation_topics(id) ON DELETE CASCADE,
        related_doc_topic_id TEXT NOT NULL REFERENCES documentation_topics(id) ON DELETE CASCADE,
        relation_label TEXT NOT NULL DEFAULT 'RELATED',
        weight REAL NOT NULL DEFAULT 1.0,
        PRIMARY KEY (doc_topic_id, related_doc_topic_id),
        CHECK (doc_topic_id <> related_doc_topic_id)
      );

      -- 8. Content Review Workflow, Version History & Discovery Runs
      CREATE TABLE IF NOT EXISTS content_reviews (
        id TEXT PRIMARY KEY,
        entity_type TEXT NOT NULL CHECK (entity_type IN ('DOC_TOPIC','EDUCATIONAL_RESOURCE')),
        entity_id TEXT NOT NULL,
        from_status TEXT,
        to_status TEXT NOT NULL,
        reviewer_user_id TEXT REFERENCES users(id) ON DELETE SET NULL,
        decision_note TEXT,
        created_at TEXT NOT NULL DEFAULT (datetime('now'))
      );
      CREATE INDEX IF NOT EXISTS idx_content_reviews_entity ON content_reviews(entity_type, entity_id, created_at DESC);

      CREATE TABLE IF NOT EXISTS content_versions (
        id TEXT PRIMARY KEY,
        doc_topic_id TEXT NOT NULL REFERENCES documentation_topics(id) ON DELETE CASCADE,
        version_number INTEGER NOT NULL,
        snapshot_json TEXT NOT NULL,
        change_summary TEXT,
        created_by TEXT REFERENCES users(id) ON DELETE SET NULL,
        created_at TEXT NOT NULL DEFAULT (datetime('now')),
        UNIQUE (doc_topic_id, version_number)
      );

      CREATE TABLE IF NOT EXISTS discovery_runs (
        id TEXT PRIMARY KEY,
        run_type TEXT NOT NULL CHECK (run_type IN ('QUERY_GENERATION','LINK_VERIFICATION','ROBOTS_CHECK','QUALITY_VALIDATION')),
        status TEXT NOT NULL DEFAULT 'COMPLETED' CHECK (status IN ('RUNNING','COMPLETED','FAILED')),
        summary_json TEXT NOT NULL DEFAULT '{}',
        triggered_by TEXT REFERENCES users(id) ON DELETE SET NULL,
        started_at TEXT NOT NULL DEFAULT (datetime('now')),
        completed_at TEXT
      );

      -- Helpful lookup indexes on existing Tech Docs tables
      CREATE INDEX IF NOT EXISTS idx_doc_topics_workflow ON documentation_topics(workflow_status, level);
      CREATE INDEX IF NOT EXISTS idx_doc_topics_chapter ON documentation_topics(chapter_id, sort_order);
    `);
  },
};
