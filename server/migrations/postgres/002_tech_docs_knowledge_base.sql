-- Migration 002 (PostgreSQL 16+ mirror of server/migrations/002_tech_docs_knowledge_base.js)
-- Reuses existing academic (subjects, units, chapters, topics), coding_questions,
-- technologies, learning_paths, learning_modules, documentation_chapters,
-- documentation_topics, documentation_progress, and user_bookmarks tables.

CREATE TABLE IF NOT EXISTS content_licenses (
  id                   TEXT PRIMARY KEY,
  spdx_code            VARCHAR(64) NOT NULL UNIQUE,
  name                 VARCHAR(200) NOT NULL,
  permits_storage      BOOLEAN NOT NULL DEFAULT FALSE,
  permits_modification BOOLEAN NOT NULL DEFAULT FALSE,
  permits_commercial   BOOLEAN NOT NULL DEFAULT FALSE,
  requires_attribution BOOLEAN NOT NULL DEFAULT TRUE,
  share_alike          BOOLEAN NOT NULL DEFAULT FALSE,
  link_only_policy     BOOLEAN NOT NULL DEFAULT TRUE,
  license_url          TEXT,
  summary              TEXT NOT NULL,
  created_at           TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS content_sources (
  id                   TEXT PRIMARY KEY,
  slug                 VARCHAR(80) NOT NULL UNIQUE,
  name                 VARCHAR(200) NOT NULL,
  domain               VARCHAR(160) NOT NULL,
  base_url             TEXT NOT NULL,
  source_kind          VARCHAR(40) NOT NULL CHECK (source_kind IN ('PLATFORM_ORIGINAL','OFFICIAL_DOCS','OPEN_TEXTBOOK','TUTORIAL_DIRECTORY','UNIVERSITY_OER','GITHUB_OPEN')),
  robots_txt_url       TEXT,
  robots_checked_at    TIMESTAMPTZ,
  robots_http_status   INTEGER,
  ai_crawlers_blocked  BOOLEAN NOT NULL DEFAULT FALSE,
  disallowed_paths     JSONB NOT NULL DEFAULT '[]'::jsonb,
  tos_url              TEXT,
  tos_summary          TEXT,
  license_id           TEXT NOT NULL REFERENCES content_licenses(id) ON DELETE RESTRICT,
  collection_mode      VARCHAR(40) NOT NULL CHECK (collection_mode IN ('ORIGINAL_AUTHORED','OPEN_LICENSED_REUSE','METADATA_LINK_ONLY','BLOCKED_OR_RESTRICTED')),
  rate_limit_ms        INTEGER NOT NULL DEFAULT 2000 CHECK (rate_limit_ms >= 500),
  notes                TEXT,
  created_at           TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at           TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_content_sources_domain ON content_sources(domain);

ALTER TABLE documentation_topics
  ADD COLUMN IF NOT EXISTS workflow_status          VARCHAR(20) NOT NULL DEFAULT 'PUBLISHED'
    CHECK (workflow_status IN ('DRAFT','IN_REVIEW','APPROVED','PUBLISHED','REJECTED','ARCHIVED')),
  ADD COLUMN IF NOT EXISTS estimated_minutes        SMALLINT NOT NULL DEFAULT 15 CHECK (estimated_minutes > 0),
  ADD COLUMN IF NOT EXISTS prerequisites_summary    TEXT,
  ADD COLUMN IF NOT EXISTS learning_objectives      JSONB NOT NULL DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS origin_type              VARCHAR(32) NOT NULL DEFAULT 'ORIGINAL_PLATFORM'
    CHECK (origin_type IN ('ORIGINAL_PLATFORM','OPEN_LICENSED','ADMIN_AUTHORED','OFFICIAL_DOC_DERIVED')),
  ADD COLUMN IF NOT EXISTS license_id               TEXT REFERENCES content_licenses(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS version_number           INTEGER NOT NULL DEFAULT 1,
  ADD COLUMN IF NOT EXISTS author_user_id           UUID REFERENCES users(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS reviewer_user_id         UUID REFERENCES users(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS published_at             TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS last_verified_at         TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS is_canonical             BOOLEAN NOT NULL DEFAULT TRUE;

CREATE INDEX IF NOT EXISTS idx_doc_topics_workflow ON documentation_topics(workflow_status, level);

CREATE TABLE IF NOT EXISTS documentation_content (
  doc_topic_id            TEXT PRIMARY KEY REFERENCES documentation_topics(id) ON DELETE CASCADE,
  introduction            TEXT NOT NULL,
  definition              TEXT NOT NULL,
  detailed_explanation_md TEXT NOT NULL,
  key_concepts            JSONB NOT NULL DEFAULT '[]'::jsonb,
  syntax_notes            TEXT,
  real_world_applications JSONB NOT NULL DEFAULT '[]'::jsonb,
  advantages              JSONB NOT NULL DEFAULT '[]'::jsonb,
  disadvantages           JSONB NOT NULL DEFAULT '[]'::jsonb,
  common_mistakes         JSONB NOT NULL DEFAULT '[]'::jsonb,
  interview_qa            JSONB NOT NULL DEFAULT '[]'::jsonb,
  external_references     JSONB NOT NULL DEFAULT '[]'::jsonb,
  attribution_note        TEXT,
  updated_at              TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS documentation_examples (
  id                  TEXT PRIMARY KEY,
  doc_topic_id        TEXT NOT NULL REFERENCES documentation_topics(id) ON DELETE CASCADE,
  sort_order          SMALLINT NOT NULL DEFAULT 1,
  language            VARCHAR(32) NOT NULL,
  title               VARCHAR(240) NOT NULL,
  code_content        TEXT NOT NULL,
  expected_output     TEXT,
  explanation_steps   JSONB NOT NULL DEFAULT '[]'::jsonb,
  is_verified_output  BOOLEAN NOT NULL DEFAULT FALSE,
  verification_method VARCHAR(32) NOT NULL DEFAULT 'STATIC_REVIEW'
    CHECK (verification_method IN ('EXECUTED_NODE','EXECUTED_PYTHON','EXECUTED_GCC','EXECUTED_GPP','EXECUTED_JAVA','EXECUTED_SQLITE','STATIC_REVIEW','CONCEPTUAL')),
  verified_at         TIMESTAMPTZ,
  origin_type         VARCHAR(32) NOT NULL DEFAULT 'ORIGINAL_PLATFORM',
  license_id          TEXT REFERENCES content_licenses(id) ON DELETE SET NULL,
  UNIQUE (doc_topic_id, language, sort_order)
);

CREATE TABLE IF NOT EXISTS documentation_exercises (
  id                  TEXT PRIMARY KEY,
  doc_topic_id        TEXT NOT NULL REFERENCES documentation_topics(id) ON DELETE CASCADE,
  sort_order          SMALLINT NOT NULL DEFAULT 1,
  exercise_type       VARCHAR(24) NOT NULL CHECK (exercise_type IN ('KNOWLEDGE_CHECK','PRACTICE','CODING_LINK')),
  difficulty          VARCHAR(16) NOT NULL DEFAULT 'Beginner' CHECK (difficulty IN ('Beginner','Intermediate','Advanced')),
  prompt_md           TEXT NOT NULL,
  options             JSONB NOT NULL DEFAULT '[]'::jsonb,
  answer_index        SMALLINT,
  hint_md             TEXT,
  solution_md         TEXT,
  linked_problem_slug VARCHAR(120),
  UNIQUE (doc_topic_id, sort_order)
);

CREATE TABLE IF NOT EXISTS educational_resources (
  id                        TEXT PRIMARY KEY,
  source_id                 TEXT NOT NULL REFERENCES content_sources(id) ON DELETE RESTRICT,
  license_id                TEXT NOT NULL REFERENCES content_licenses(id) ON DELETE RESTRICT,
  canonical_url             TEXT NOT NULL UNIQUE,
  title                     VARCHAR(300) NOT NULL,
  category                  VARCHAR(120),
  author_name               VARCHAR(200),
  published_or_updated_date VARCHAR(64),
  metadata_description      TEXT,
  resource_type             VARCHAR(24) NOT NULL DEFAULT 'ARTICLE_REF'
    CHECK (resource_type IN ('OFFICIAL_DOC','OPEN_TEXTBOOK','ARTICLE_REF','VIDEO_LINK','GITHUB_REPO','PDF_OER')),
  content_type              VARCHAR(40) NOT NULL DEFAULT 'EXTERNAL_METADATA_ONLY',
  permission_status         VARCHAR(32) NOT NULL DEFAULT 'LINK_ONLY_METADATA'
    CHECK (permission_status IN ('LINK_ONLY_METADATA','OPEN_LICENSE_PERMITTED','PLATFORM_OWNED','PENDING_CHECK','RESTRICTED')),
  verification_status       VARCHAR(40) NOT NULL DEFAULT 'DISCOVERED_UNVERIFIED',
  workflow_status           VARCHAR(20) NOT NULL DEFAULT 'IN_REVIEW'
    CHECK (workflow_status IN ('DRAFT','IN_REVIEW','APPROVED','PUBLISHED','REJECTED','ARCHIVED')),
  http_status               INTEGER,
  content_hash              CHAR(64),
  collected_at              TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  last_verified_at          TIMESTAMPTZ,
  reviewer_user_id          UUID REFERENCES users(id) ON DELETE SET NULL,
  version_number            INTEGER NOT NULL DEFAULT 1
);

CREATE TABLE IF NOT EXISTS topic_resources (
  doc_topic_id    TEXT NOT NULL REFERENCES documentation_topics(id) ON DELETE CASCADE,
  resource_id     TEXT NOT NULL REFERENCES educational_resources(id) ON DELETE CASCADE,
  relevance_score NUMERIC(3,2) NOT NULL DEFAULT 0.90,
  sort_order      SMALLINT NOT NULL DEFAULT 1,
  is_primary      BOOLEAN NOT NULL DEFAULT FALSE,
  PRIMARY KEY (doc_topic_id, resource_id)
);

CREATE TABLE IF NOT EXISTS topic_subject_mappings (
  id                TEXT PRIMARY KEY,
  doc_topic_id      TEXT NOT NULL REFERENCES documentation_topics(id) ON DELETE CASCADE,
  subject_id        UUID NOT NULL REFERENCES subjects(id) ON DELETE CASCADE,
  unit_id           UUID REFERENCES units(id) ON DELETE SET NULL,
  academic_topic_id UUID REFERENCES topics(id) ON DELETE SET NULL,
  mapping_type      VARCHAR(24) NOT NULL DEFAULT 'PRIMARY' CHECK (mapping_type IN ('PRIMARY','SUPPLEMENTARY','PREREQUISITE')),
  confidence        NUMERIC(3,2) NOT NULL DEFAULT 1.00,
  notes             TEXT,
  created_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (doc_topic_id, subject_id)
);

CREATE TABLE IF NOT EXISTS topic_prerequisites (
  doc_topic_id              TEXT NOT NULL REFERENCES documentation_topics(id) ON DELETE CASCADE,
  prerequisite_doc_topic_id TEXT NOT NULL REFERENCES documentation_topics(id) ON DELETE CASCADE,
  PRIMARY KEY (doc_topic_id, prerequisite_doc_topic_id),
  CHECK (doc_topic_id <> prerequisite_doc_topic_id)
);

CREATE TABLE IF NOT EXISTS topic_related_topics (
  doc_topic_id         TEXT NOT NULL REFERENCES documentation_topics(id) ON DELETE CASCADE,
  related_doc_topic_id TEXT NOT NULL REFERENCES documentation_topics(id) ON DELETE CASCADE,
  relation_label       VARCHAR(48) NOT NULL DEFAULT 'RELATED',
  weight               NUMERIC(3,2) NOT NULL DEFAULT 1.00,
  PRIMARY KEY (doc_topic_id, related_doc_topic_id),
  CHECK (doc_topic_id <> related_doc_topic_id)
);

CREATE TABLE IF NOT EXISTS content_reviews (
  id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  entity_type      VARCHAR(32) NOT NULL CHECK (entity_type IN ('DOC_TOPIC','EDUCATIONAL_RESOURCE')),
  entity_id        TEXT NOT NULL,
  from_status      VARCHAR(20),
  to_status        VARCHAR(20) NOT NULL,
  reviewer_user_id UUID REFERENCES users(id) ON DELETE SET NULL,
  decision_note    TEXT,
  created_at       TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS content_versions (
  id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  doc_topic_id   TEXT NOT NULL REFERENCES documentation_topics(id) ON DELETE CASCADE,
  version_number INTEGER NOT NULL,
  snapshot_json  JSONB NOT NULL,
  change_summary TEXT,
  created_by     UUID REFERENCES users(id) ON DELETE SET NULL,
  created_at     TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (doc_topic_id, version_number)
);

CREATE TABLE IF NOT EXISTS discovery_runs (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  run_type     VARCHAR(32) NOT NULL CHECK (run_type IN ('QUERY_GENERATION','LINK_VERIFICATION','ROBOTS_CHECK','QUALITY_VALIDATION')),
  status       VARCHAR(20) NOT NULL DEFAULT 'COMPLETED' CHECK (status IN ('RUNNING','COMPLETED','FAILED')),
  summary_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  triggered_by UUID REFERENCES users(id) ON DELETE SET NULL,
  started_at   TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  completed_at TIMESTAMPTZ
);
