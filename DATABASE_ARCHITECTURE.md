# Database Architecture — ITER / SOA Academic & Coding Platform (`DATABASE_ARCHITECTURE.md`)

> **Implementation Status (`v3.0.0`, 2026-12-25):**
> - **Implemented & Live Locally:** SQLite WAL schema via Node.js 24 `node:sqlite` in [001_initial_schema.js](file:///d:/Clg_placement_project/Career-Prep/server/migrations/001_initial_schema.js), versioned runner [runner.js](file:///d:/Clg_placement_project/Career-Prep/server/migrations/runner.js), and idempotent seeder [seed.js](file:///d:/Clg_placement_project/Career-Prep/server/seed.js) — **verified end-to-end (`8/8` backend tests passing)**. Includes all **21 core entities** plus extension tables for Tech Docs (`technologies`, `learning_paths`, `learning_modules`, `documentation_chapters`, `documentation_topics`, `documentation_progress`), Interview Prep (`interview_categories`, `interview_questions`, `mock_interviews`, `mock_interview_sessions`), Placement Studio (`companies`, `company_eligibility`, `company_skill_requirements`, `company_roles`, `company_placement_records`, `company_interview_questions`, `placement_experiences`, `placement_experience_questions`, `content_moderation`), ATS Resumes (`student_resumes`, `resume_versions`, `resume_analyses`, `resume_analysis_recommendations`, `company_matches`), Unified Skills (`user_skills`), Auth/Sessions (`roles`, `users`, `user_roles`, `user_sessions`), Settings (`system_settings`), and Audit Logs (`audit_logs`).
> - **Production Mirror Ready:** PostgreSQL 16+ migration DDL at [001_initial_schema.sql](file:///d:/Clg_placement_project/Career-Prep/server/migrations/postgres/001_initial_schema.sql).
> - **Seeded Verified Counts:** `1` university, `1` institution (`ITER`), `11` programs, `17` regulations (`6` official CSE buckets + `11` `CAMPUSSTACK-REF`), `136` semesters, `544` subjects (`16` official legacy + `528` reference), `528` units, `569` chapters/topics, `1,152` study materials, `8` material categories, `20` coding questions, `54` test cases (public sample vs hidden), `19` Tech Doc categories (`51` topics incl. `16` Python Fundamentals), `12` Interview categories (`789` cleaned Q&As, `0` `\u0000` bytes), `8` companies (`UNVERIFIED_SAMPLE_SEED`), `23` placement records, `41` company interview questions.
>
> ---
>
> **Original PostgreSQL Reference Specification:**
> **Target DBMS:** PostgreSQL 16+ (primary OLTP store) + Redis 7+ (cache, rate limiting, queue backend) + S3 / Cloudflare R2 (PDFs & resume files).
> **Current Repo Baseline:** **No database exists today.** The existing application in `d:\Clg_placement_project\Career-Prep` stores static content in 10 ES modules under `src/data/` (~1.10 MB) and client state in 5 browser `localStorage` key groups (documented in [PROJECT_DOCUMENTATION.md](file:///d:/Clg_placement_project/Career-Prep/PROJECT_DOCUMENTATION.md)).
> **Status:** **PROPOSED DESIGN ONLY — NOT IMPLEMENTED.** No SQL migrations or backend code have been created yet; awaiting approval.

---

## 1. Design Principles

1. **Strict academic regulation isolation:** Curricula for `2021`, `2022`, `2023`, `2024+2025`, and `2026+2027` admission batches coexist cleanly without overwriting one another.
2. **Dynamic semester-wise querying:** Zero hardcoded semesters or subjects in frontend code; everything resolves from `(program_id, regulation_id, selected_semester_id)`.
3. **Full source provenance:** Every syllabus record references `source_documents`, PDF page number, collection date, and `verification_status`.
4. **Safe coding assessment:** Public sample test cases and hidden grading test cases live in `question_test_cases` protected by `is_sample`; backend APIs **never** expose hidden cases or reference solutions to clients. User code executes strictly in an external isolated sandbox (Judge0 / Piston / Firecracker microVMs).
5. **Backward compatibility with CampusStack:** Supporting extension tables preserve existing Tech Docs, Interview Q&As (807 items), Drive Study Vault (14 PDFs), ATS Resume Studio, and Campus Company Vault (8 recruiters, 2012–2025).
6. **PostgreSQL hygiene:** All text fields sanitized of `\u0000` bytes before import (critical because `src/data/driveQuestionsAll.js` contains **280 escaped `\u0000` bytes**).

---

## 2. Entity Inventory

### 2.1 Core 21 Requested Entities

| # | Logical Entity | PostgreSQL Table | Purpose |
| ---: | --- | --- | --- |
| 1 | `University` | `universities` | Top-level university (e.g., Siksha 'O' Anusandhan) |
| 2 | `Institution` | `institutions` | Constituent institute/faculty (e.g., ITER) |
| 3 | `AcademicProgram` | `academic_programs` | Degree + branch (`B.Tech CSE`, `CSIT`, `CSE (AIML)`, etc.) |
| 4 | `AcademicRegulation` | `academic_regulations` | Admission-batch curriculum version (`2026+2027`, `2024+2025`, etc.) |
| 5 | `Semester` | `semesters` | Semesters `1..8` scoped to a regulation |
| 6 | `Subject` | `subjects` | Course master record scoped to a regulation |
| 7 | `SubjectSemester` | `subject_semesters` | Mapping table assigning subjects to semesters (supports electives & cross-listed courses) |
| 8 | `Unit` | `units` | Official syllabus units inside a subject |
| 9 | `Chapter` | `chapters` | Chapters inside a unit |
| 10 | `Topic` | `topics` | Individual study topics inside a chapter |
| 11 | `Subtopic` | `subtopics` | Granular subtopics inside a topic |
| 12 | `StudyMaterial` | `study_materials` | PDFs, notes, videos, links, assignments, PYQs |
| 13 | `MaterialCategory` | `material_categories` | Controlled lookup of material types |
| 14 | `CodingQuestion` | `coding_questions` | LeetCode/GfG-style coding & SQL problems |
| 15 | `QuestionTopic` | `question_topics` | M:N bridge between `coding_questions` and `topics` |
| 16 | `QuestionTestCase` | `question_test_cases` | Sample & hidden grading test cases |
| 17 | `UserAcademicProfile` | `user_academic_profiles` | Student's program, regulation, selected semester, CGPA, admission year |
| 18 | `UserSubjectProgress` | `user_subject_progress` | Materialized/rolled-up completion metrics per student & subject |
| 19 | `UserTopicProgress` | `user_topic_progress` | Per-topic completion state & time spent |
| 20 | `UserQuestionSubmission` | `user_question_submissions` | Immutable submission log & judge verdicts |
| 21 | `UserBookmarks` | `user_bookmarks` | Polymorphic-safe bookmarks (typed nullable FKs with CHECK constraint) |

### 2.2 Technically Necessary Supporting Tables

| Table | Purpose |
| --- | --- |
| `users` / `roles` / `user_roles` | Auth identity, RBAC (`student`, `faculty`, `tnp_admin`, `super_admin`) |
| `source_documents` | Official PDF/HTML provenance (URL, Box file ID, SHA-256, `can_download`, version count) |
| `import_batches` | Audit trail for curriculum/Q&A ETL runs |
| `program_outcomes` | Official PEOs, POs (`PO1`–`PO12`), and PSOs per program |
| `course_outcomes` | Subject-level COs mapped to POs/PSOs |
| `subject_prerequisites` | M:N self-join graph of subject prerequisites |
| `book_references` | Textbooks & reference books per subject |
| `coding_languages` | Supported execution languages (`javascript`, `python`, `cpp`, `java`, `sql`) + runtime IDs |
| `question_tags` / `question_tag_map` | Reusable tags (`sliding-window`, `amazon-oa`, `sql-pdf`) |
| `question_editorials` | Separate editorial/solution table (restricted until solved or unlocked) |
| `quiz_questions` / `quiz_attempts` | Migrates existing chapter checkpoint MCQs with persisted attempts & explanations |
| `tech_docs` / `tech_doc_levels` | Migrates 13 Tech Docs × 3 mastery levels |
| `interview_questions` | Migrates 807 Q&As (cleaned of `\u0000` & duplicates) |
| `placement_companies` / `company_visits` / `campus_questions` | Migrates 8 recruiters, 23 visit snapshots, 41 campus Qs |
| `resume_documents` / `ats_scan_reports` | Stores uploaded resumes (object storage key) & server-computed ATS scan results |

---

## 3. PostgreSQL Schema DDL (Core 21 Entities + Key Supporting Tables)

> Conventions: `UUID` primary keys (`gen_random_uuid()` or UUIDv7 via app layer), `TIMESTAMPTZ` everywhere, `snake_case` naming, explicit `CHECK` and `UNIQUE` constraints.

```sql
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- Controlled Enums
CREATE TYPE verification_status AS ENUM (
  'PENDING_OFFICIAL_ACCESS',
  'SOURCE_DOCUMENT_VERIFIED_CONTENTS_PENDING',
  'VERIFIED_OFFICIAL_LEGACY_PARTIAL',
  'UNCERTAIN_REGULATION_VERSION',
  'EXTRACTED_UNVERIFIED',
  'VERIFIED_OFFICIAL',
  'DEPRECATED'
);

CREATE TYPE course_type_enum AS ENUM (
  'CORE', 'LAB', 'INTEGRATED', 'ELECTIVE_DEPT', 'ELECTIVE_OPEN',
  'PROJECT', 'SEMINAR', 'INTERNSHIP', 'HUMANITIES', 'BASIC_SCIENCE', 'AUDIT', 'MANDATORY'
);

CREATE TYPE difficulty_enum AS ENUM ('EASY', 'MEDIUM', 'HARD');

CREATE TYPE submission_verdict AS ENUM (
  'QUEUED', 'RUNNING', 'ACCEPTED', 'WRONG_ANSWER',
  'TIME_LIMIT_EXCEEDED', 'MEMORY_LIMIT_EXCEEDED',
  'RUNTIME_ERROR', 'COMPILATION_ERROR', 'INTERNAL_ERROR'
);

-- ============================================================
-- SUPPORTING: Auth, RBAC & Provenance
-- ============================================================
CREATE TABLE roles (
  id          SMALLSERIAL PRIMARY KEY,
  code        VARCHAR(32) NOT NULL UNIQUE, -- student, faculty, tnp_admin, super_admin
  description TEXT
);

CREATE TABLE users (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email         CITEXT NOT NULL UNIQUE,
  password_hash TEXT, -- NULL if SSO-only
  full_name     VARCHAR(160) NOT NULL,
  is_active     BOOLEAN NOT NULL DEFAULT TRUE,
  email_verified_at TIMESTAMPTZ,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE user_roles (
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  role_id SMALLINT NOT NULL REFERENCES roles(id) ON DELETE RESTRICT,
  PRIMARY KEY (user_id, role_id)
);

CREATE TABLE source_documents (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title           VARCHAR(300) NOT NULL,
  source_url      TEXT NOT NULL,
  index_page_url  TEXT,
  external_file_id VARCHAR(128),           -- e.g. Box 'f_2198448985234'
  content_sha256  CHAR(64),
  file_size_bytes BIGINT CHECK (file_size_bytes IS NULL OR file_size_bytes >= 0),
  source_version  INTEGER,                 -- e.g. Box versionCount
  can_download    BOOLEAN NOT NULL DEFAULT FALSE,
  collected_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  license_note    TEXT,
  UNIQUE (source_url, source_version)
);

CREATE TABLE import_batches (
  id                 UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  source_document_id UUID REFERENCES source_documents(id) ON DELETE SET NULL,
  imported_by        UUID REFERENCES users(id) ON DELETE SET NULL,
  dataset_type       VARCHAR(64) NOT NULL, -- curriculum, interview_qa, coding_problems
  records_total      INTEGER NOT NULL DEFAULT 0,
  records_inserted   INTEGER NOT NULL DEFAULT 0,
  records_quarantined INTEGER NOT NULL DEFAULT 0,
  validation_report  JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at         TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================
-- 1-4: University -> Institution -> Program -> Regulation
-- ============================================================
CREATE TABLE universities (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code                VARCHAR(32) NOT NULL UNIQUE,
  name                VARCHAR(250) NOT NULL,
  city                VARCHAR(100),
  state               VARCHAR(100),
  country             VARCHAR(100) NOT NULL DEFAULT 'India',
  website_url         TEXT,
  verification_status verification_status NOT NULL DEFAULT 'VERIFIED_OFFICIAL',
  created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE institutions (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  university_id       UUID NOT NULL REFERENCES universities(id) ON DELETE RESTRICT,
  code                VARCHAR(32) NOT NULL,
  name                VARCHAR(250) NOT NULL,
  role_title          VARCHAR(150),
  website_url         TEXT,
  verification_status verification_status NOT NULL DEFAULT 'VERIFIED_OFFICIAL',
  created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (university_id, code)
);

CREATE TABLE academic_programs (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  institution_id      UUID NOT NULL REFERENCES institutions(id) ON DELETE RESTRICT,
  degree              VARCHAR(32) NOT NULL,           -- B.Tech, M.Tech
  code                VARCHAR(32) NOT NULL,           -- CSE, CSIT, CSE-AIML, CSE-CYSC...
  legacy_code_aliases TEXT[] NOT NULL DEFAULT '{}',   -- e.g. {'CSE-CYS'} for CSE-CYSC
  name                VARCHAR(250) NOT NULL,
  program_group       VARCHAR(64),                    -- Computing, Electronics, Core Engg
  duration_years      SMALLINT NOT NULL CHECK (duration_years BETWEEN 1 AND 6),
  total_semesters     SMALLINT NOT NULL CHECK (total_semesters BETWEEN 1 AND 12),
  is_active           BOOLEAN NOT NULL DEFAULT TRUE,
  created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (institution_id, degree, code)
);

CREATE TABLE academic_regulations (
  id                       UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  program_id               UUID NOT NULL REFERENCES academic_programs(id) ON DELETE RESTRICT,
  code                     VARCHAR(64) NOT NULL,      -- e.g. '2026-2027', '2024-2025', 'LEGACY-VIDEO'
  label                    VARCHAR(250) NOT NULL,
  admission_batches        SMALLINT[] NOT NULL DEFAULT '{}',
  is_latest_published      BOOLEAN NOT NULL DEFAULT FALSE,
  curriculum_source_doc_id UUID REFERENCES source_documents(id) ON DELETE SET NULL,
  regulation_source_doc_id UUID REFERENCES source_documents(id) ON DELETE SET NULL,
  verification_status      verification_status NOT NULL DEFAULT 'PENDING_OFFICIAL_ACCESS',
  effective_from           DATE,
  notes                    TEXT,
  created_at               TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at               TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (program_id, code)
);

CREATE UNIQUE INDEX uq_reg_one_latest_per_program
  ON academic_regulations (program_id)
  WHERE is_latest_published = TRUE;

CREATE TABLE program_outcomes (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  program_id   UUID NOT NULL REFERENCES academic_programs(id) ON DELETE CASCADE,
  outcome_type VARCHAR(8) NOT NULL CHECK (outcome_type IN ('PEO', 'PO', 'PSO')),
  code         VARCHAR(16) NOT NULL,
  title        VARCHAR(160),
  statement    TEXT NOT NULL,
  source_doc_id UUID REFERENCES source_documents(id) ON DELETE SET NULL,
  UNIQUE (program_id, outcome_type, code)
);

-- ============================================================
-- 5-7: Semester -> Subject <-> SubjectSemester
-- ============================================================
CREATE TABLE semesters (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  regulation_id   UUID NOT NULL REFERENCES academic_regulations(id) ON DELETE CASCADE,
  semester_number SMALLINT NOT NULL CHECK (semester_number BETWEEN 1 AND 12),
  year_number     SMALLINT NOT NULL CHECK (year_number = ((semester_number + 1) / 2)),
  title           VARCHAR(160),
  summary         TEXT,
  total_credits   NUMERIC(4,1) CHECK (total_credits IS NULL OR total_credits >= 0),
  is_published    BOOLEAN NOT NULL DEFAULT FALSE,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (regulation_id, semester_number)
);

CREATE TABLE subjects (
  id                      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  regulation_id           UUID NOT NULL REFERENCES academic_regulations(id) ON DELETE RESTRICT,
  code                    VARCHAR(24) NOT NULL,         -- e.g. 'CSE3131'
  name                    VARCHAR(250) NOT NULL,
  short_name              VARCHAR(100),
  credits                 NUMERIC(3,1) CHECK (credits IS NULL OR credits BETWEEN 0 AND 20),
  lecture_hours           SMALLINT CHECK (lecture_hours IS NULL OR lecture_hours >= 0),
  tutorial_hours          SMALLINT CHECK (tutorial_hours IS NULL OR tutorial_hours >= 0),
  practical_hours         SMALLINT CHECK (practical_hours IS NULL OR practical_hours >= 0),
  course_type             course_type_enum,
  elective_classification VARCHAR(64),                  -- e.g. 'PE-I', 'OE-II'
  has_lab_component       BOOLEAN,
  objectives              JSONB NOT NULL DEFAULT '[]'::jsonb,
  assessment_structure    JSONB,                        -- {midSemPct, endSemPct, internalPct, labPct}
  source_doc_id           UUID REFERENCES source_documents(id) ON DELETE SET NULL,
  source_page_number      INTEGER CHECK (source_page_number IS NULL OR source_page_number > 0),
  verification_status     verification_status NOT NULL DEFAULT 'PENDING_OFFICIAL_ACCESS',
  search_vector           TSVECTOR GENERATED ALWAYS AS (
                            to_tsvector('english', coalesce(code, '') || ' ' || coalesce(name, ''))
                          ) STORED,
  created_at              TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at              TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (regulation_id, code)
);

CREATE INDEX idx_subjects_search ON subjects USING GIN (search_vector);
CREATE INDEX idx_subjects_reg_status ON subjects (regulation_id, verification_status);

CREATE TABLE subject_semesters (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  semester_id     UUID NOT NULL REFERENCES semesters(id) ON DELETE CASCADE,
  subject_id      UUID NOT NULL REFERENCES subjects(id) ON DELETE CASCADE,
  is_mandatory    BOOLEAN NOT NULL DEFAULT TRUE,
  elective_bucket VARCHAR(64),                          -- NULL if mandatory
  display_order   SMALLINT NOT NULL DEFAULT 1,
  UNIQUE (semester_id, subject_id)
);

CREATE INDEX idx_subject_semesters_sem ON subject_semesters (semester_id, display_order);
CREATE INDEX idx_subject_semesters_sub ON subject_semesters (subject_id);

CREATE TABLE course_outcomes (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  subject_id  UUID NOT NULL REFERENCES subjects(id) ON DELETE CASCADE,
  code        VARCHAR(16) NOT NULL,                     -- CO1, CO2...
  statement   TEXT NOT NULL,
  bloom_level VARCHAR(32),
  mapped_pos  TEXT[] NOT NULL DEFAULT '{}',
  UNIQUE (subject_id, code)
);

CREATE TABLE subject_prerequisites (
  subject_id              UUID NOT NULL REFERENCES subjects(id) ON DELETE CASCADE,
  prerequisite_subject_id UUID NOT NULL REFERENCES subjects(id) ON DELETE RESTRICT,
  is_corequisite          BOOLEAN NOT NULL DEFAULT FALSE,
  PRIMARY KEY (subject_id, prerequisite_subject_id),
  CHECK (subject_id <> prerequisite_subject_id)
);

CREATE TABLE book_references (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  subject_id UUID NOT NULL REFERENCES subjects(id) ON DELETE CASCADE,
  kind       VARCHAR(16) NOT NULL CHECK (kind IN ('TEXTBOOK', 'REFERENCE')),
  title      VARCHAR(300) NOT NULL,
  authors    VARCHAR(300),
  edition    VARCHAR(64),
  publisher  VARCHAR(160),
  year       SMALLINT,
  isbn       VARCHAR(32),
  sort_order SMALLINT NOT NULL DEFAULT 1
);

-- ============================================================
-- 8-11: Unit -> Chapter -> Topic -> Subtopic
-- ============================================================
CREATE TABLE units (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  subject_id          UUID NOT NULL REFERENCES subjects(id) ON DELETE CASCADE,
  unit_number         SMALLINT NOT NULL CHECK (unit_number > 0),
  title               VARCHAR(300) NOT NULL,
  summary             TEXT,
  lecture_hours       SMALLINT CHECK (lecture_hours IS NULL OR lecture_hours >= 0),
  source_doc_id       UUID REFERENCES source_documents(id) ON DELETE SET NULL,
  source_page_number  INTEGER,
  verification_status verification_status NOT NULL DEFAULT 'EXTRACTED_UNVERIFIED',
  UNIQUE (subject_id, unit_number)
);

CREATE TABLE chapters (
  id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  unit_id        UUID NOT NULL REFERENCES units(id) ON DELETE CASCADE,
  chapter_number SMALLINT NOT NULL CHECK (chapter_number > 0),
  title          VARCHAR(300) NOT NULL,
  summary        TEXT,
  UNIQUE (unit_id, chapter_number)
);

CREATE TABLE topics (
  id                     UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  chapter_id             UUID NOT NULL REFERENCES chapters(id) ON DELETE CASCADE,
  slug                   VARCHAR(160) NOT NULL,
  title                  VARCHAR(300) NOT NULL,
  sort_order             SMALLINT NOT NULL DEFAULT 1,
  estimated_read_minutes SMALLINT CHECK (estimated_read_minutes IS NULL OR estimated_read_minutes > 0),
  difficulty             difficulty_enum,
  viva_questions         JSONB NOT NULL DEFAULT '[]'::jsonb,
  search_vector          TSVECTOR GENERATED ALWAYS AS (
                           to_tsvector('english', coalesce(title, ''))
                         ) STORED,
  created_at             TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at             TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (chapter_id, slug)
);

CREATE INDEX idx_topics_search ON topics USING GIN (search_vector);
CREATE INDEX idx_topics_chapter_order ON topics (chapter_id, sort_order);

CREATE TABLE subtopics (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  topic_id   UUID NOT NULL REFERENCES topics(id) ON DELETE CASCADE,
  sort_order SMALLINT NOT NULL DEFAULT 1,
  title      VARCHAR(300) NOT NULL,
  notes_md   TEXT,
  UNIQUE (topic_id, sort_order)
);

-- ============================================================
-- 12-13: StudyMaterial & MaterialCategory
-- ============================================================
CREATE TABLE material_categories (
  id          SMALLSERIAL PRIMARY KEY,
  code        VARCHAR(40) NOT NULL UNIQUE,
  -- PDF_NOTES, LECTURE_NOTES, REFERENCE_DOC, VIDEO_LINK,
  -- EXTERNAL_RESOURCE, TEXT_EXPLANATION, PRACTICE_ASSIGNMENT, PREVIOUS_YEAR_QUESTION
  label       VARCHAR(100) NOT NULL,
  description TEXT
);

CREATE TABLE study_materials (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  category_id         SMALLINT NOT NULL REFERENCES material_categories(id) ON DELETE RESTRICT,
  subject_id          UUID NOT NULL REFERENCES subjects(id) ON DELETE RESTRICT,
  unit_id             UUID REFERENCES units(id) ON DELETE SET NULL,
  topic_id            UUID REFERENCES topics(id) ON DELETE SET NULL,
  title               VARCHAR(300) NOT NULL,
  description         TEXT,
  body_markdown       TEXT,                             -- for TEXT_EXPLANATION
  file_object_key     TEXT,                             -- S3/R2 private key (preferred)
  external_url        TEXT,                             -- https://... validated
  source_attribution  VARCHAR(250) NOT NULL,            -- e.g. 'Faculty Notes', 'SOA Official'
  exam_year           SMALLINT,                         -- populated for PREVIOUS_YEAR_QUESTION
  mime_type           VARCHAR(100),
  file_size_bytes     BIGINT CHECK (file_size_bytes IS NULL OR file_size_bytes >= 0),
  uploaded_by         UUID REFERENCES users(id) ON DELETE SET NULL,
  verification_status verification_status NOT NULL DEFAULT 'EXTRACTED_UNVERIFIED',
  deleted_at          TIMESTAMPTZ,
  created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CHECK (
    body_markdown IS NOT NULL
    OR file_object_key IS NOT NULL
    OR external_url IS NOT NULL
  )
);

CREATE INDEX idx_materials_subject_cat ON study_materials (subject_id, category_id) WHERE deleted_at IS NULL;
CREATE INDEX idx_materials_topic ON study_materials (topic_id) WHERE deleted_at IS NULL;
CREATE INDEX idx_materials_status ON study_materials (verification_status) WHERE deleted_at IS NULL;

-- ============================================================
-- 14-16: CodingQuestion, QuestionTopic, QuestionTestCase (+ supporting)
-- ============================================================
CREATE TABLE coding_languages (
  id             SMALLSERIAL PRIMARY KEY,
  slug           VARCHAR(24) NOT NULL UNIQUE,           -- javascript, python, cpp, java, sql
  display_name   VARCHAR(64) NOT NULL,
  judge_lang_id  INTEGER,                               -- maps to Judge0/Piston runtime ID
  is_enabled     BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE coding_questions (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug                VARCHAR(140) NOT NULL UNIQUE,
  display_number      INTEGER,
  title               VARCHAR(250) NOT NULL,
  statement_markdown  TEXT NOT NULL,
  difficulty          difficulty_enum NOT NULL,
  primary_subject_id  UUID REFERENCES subjects(id) ON DELETE SET NULL,
  primary_unit_id     UUID REFERENCES units(id) ON DELETE SET NULL,
  input_format        TEXT NOT NULL,
  output_format       TEXT NOT NULL,
  constraints_md      TEXT NOT NULL,
  hints               JSONB NOT NULL DEFAULT '[]'::jsonb,
  time_limit_ms       INTEGER NOT NULL DEFAULT 2000 CHECK (time_limit_ms BETWEEN 100 AND 15000),
  memory_limit_mb     INTEGER NOT NULL DEFAULT 256 CHECK (memory_limit_mb BETWEEN 32 AND 2048),
  is_sql_problem      BOOLEAN NOT NULL DEFAULT FALSE,
  sql_seed_schema_key TEXT,                             -- immutable seed DDL for isolated SQL judge
  starter_code_by_lang JSONB NOT NULL DEFAULT '{}'::jsonb,
  verification_status verification_status NOT NULL DEFAULT 'EXTRACTED_UNVERIFIED',
  is_published        BOOLEAN NOT NULL DEFAULT FALSE,
  created_by          UUID REFERENCES users(id) ON DELETE SET NULL,
  search_vector       TSVECTOR GENERATED ALWAYS AS (
                        to_tsvector('english', coalesce(title, '') || ' ' || coalesce(statement_markdown, ''))
                      ) STORED,
  created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_questions_difficulty ON coding_questions (difficulty) WHERE is_published = TRUE;
CREATE INDEX idx_questions_subject ON coding_questions (primary_subject_id) WHERE is_published = TRUE;
CREATE INDEX idx_questions_search ON coding_questions USING GIN (search_vector);

CREATE TABLE question_topics (
  question_id UUID NOT NULL REFERENCES coding_questions(id) ON DELETE CASCADE,
  topic_id    UUID NOT NULL REFERENCES topics(id) ON DELETE CASCADE,
  is_primary  BOOLEAN NOT NULL DEFAULT FALSE,
  PRIMARY KEY (question_id, topic_id)
);

CREATE INDEX idx_question_topics_topic ON question_topics (topic_id);

CREATE TABLE question_tags (
  id   SERIAL PRIMARY KEY,
  slug VARCHAR(64) NOT NULL UNIQUE,
  name VARCHAR(80) NOT NULL
);

CREATE TABLE question_tag_map (
  question_id UUID NOT NULL REFERENCES coding_questions(id) ON DELETE CASCADE,
  tag_id      INTEGER NOT NULL REFERENCES question_tags(id) ON DELETE CASCADE,
  PRIMARY KEY (question_id, tag_id)
);

-- STRICT SECURITY: Hidden test cases (is_sample = FALSE) are never sent in client APIs!
CREATE TABLE question_test_cases (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  question_id     UUID NOT NULL REFERENCES coding_questions(id) ON DELETE CASCADE,
  sort_order      SMALLINT NOT NULL DEFAULT 1,
  is_sample       BOOLEAN NOT NULL DEFAULT FALSE,
  input_data      TEXT NOT NULL,
  expected_output TEXT NOT NULL,
  explanation     TEXT,
  weight_points   SMALLINT NOT NULL DEFAULT 1 CHECK (weight_points > 0),
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (question_id, sort_order)
);

CREATE INDEX idx_test_cases_q_sample ON question_test_cases (question_id, is_sample, sort_order);

CREATE TABLE question_editorials (
  question_id        UUID PRIMARY KEY REFERENCES coding_questions(id) ON DELETE CASCADE,
  approach_markdown  TEXT NOT NULL,
  time_complexity    VARCHAR(64),
  space_complexity   VARCHAR(64),
  reference_solutions JSONB NOT NULL DEFAULT '{}'::jsonb, -- never returned pre-auth
  updated_at         TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================
-- 17-21: Student Profile, Progress, Submissions, Bookmarks
-- ============================================================
CREATE TABLE user_academic_profiles (
  user_id              UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  program_id           UUID NOT NULL REFERENCES academic_programs(id) ON DELETE RESTRICT,
  regulation_id        UUID NOT NULL REFERENCES academic_regulations(id) ON DELETE RESTRICT,
  selected_semester_id UUID NOT NULL REFERENCES semesters(id) ON DELETE RESTRICT,
  admission_year       SMALLINT CHECK (admission_year BETWEEN 2015 AND 2040),
  roll_number          VARCHAR(40),
  cgpa                 NUMERIC(4,2) CHECK (cgpa IS NULL OR cgpa BETWEEN 0.00 AND 10.00),
  allow_past_semesters BOOLEAN NOT NULL DEFAULT TRUE,
  created_at           TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at           TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_uap_program_sem ON user_academic_profiles (program_id, regulation_id, selected_semester_id);

CREATE TABLE user_subject_progress (
  user_id              UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  subject_id           UUID NOT NULL REFERENCES subjects(id) ON DELETE CASCADE,
  topics_completed     INTEGER NOT NULL DEFAULT 0 CHECK (topics_completed >= 0),
  topics_total         INTEGER NOT NULL DEFAULT 0 CHECK (topics_total >= 0),
  questions_solved     INTEGER NOT NULL DEFAULT 0 CHECK (questions_solved >= 0),
  questions_total      INTEGER NOT NULL DEFAULT 0 CHECK (questions_total >= 0),
  completion_pct       NUMERIC(5,2) NOT NULL DEFAULT 0.00 CHECK (completion_pct BETWEEN 0 AND 100),
  last_accessed_at     TIMESTAMPTZ,
  updated_at           TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (user_id, subject_id)
);

CREATE TABLE user_topic_progress (
  user_id          UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  topic_id         UUID NOT NULL REFERENCES topics(id) ON DELETE CASCADE,
  status           VARCHAR(16) NOT NULL DEFAULT 'NOT_STARTED'
                   CHECK (status IN ('NOT_STARTED', 'IN_PROGRESS', 'COMPLETED')),
  time_spent_sec   INTEGER NOT NULL DEFAULT 0 CHECK (time_spent_sec >= 0),
  completed_at     TIMESTAMPTZ,
  last_accessed_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (user_id, topic_id)
);

-- High-write table: partition by RANGE (created_at) monthly once volume > 5M rows
CREATE TABLE user_question_submissions (
  id              UUID NOT NULL DEFAULT gen_random_uuid(),
  user_id         UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  question_id     UUID NOT NULL REFERENCES coding_questions(id) ON DELETE RESTRICT,
  language_id     SMALLINT NOT NULL REFERENCES coding_languages(id) ON DELETE RESTRICT,
  source_code     TEXT NOT NULL,                        -- stored as inert text, never eval'd in API
  verdict         submission_verdict NOT NULL DEFAULT 'QUEUED',
  passed_cases    SMALLINT NOT NULL DEFAULT 0,
  total_cases     SMALLINT NOT NULL DEFAULT 0,
  runtime_ms      INTEGER CHECK (runtime_ms IS NULL OR runtime_ms >= 0),
  memory_kb       INTEGER CHECK (memory_kb IS NULL OR memory_kb >= 0),
  judge_job_id    VARCHAR(128),
  stderr_summary  TEXT,                                 -- truncated, sanitized
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (id, created_at)
) PARTITION BY RANGE (created_at);

CREATE INDEX idx_subs_user_question ON user_question_submissions (user_id, question_id, created_at DESC);
CREATE INDEX idx_subs_user_verdict ON user_question_submissions (user_id, verdict, created_at DESC);

-- Typed polymorphic-safe bookmarks (avoids dangling generic target_id!)
CREATE TABLE user_bookmarks (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id           UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  bookmark_type     VARCHAR(24) NOT NULL CHECK (
                      bookmark_type IN ('SUBJECT', 'TOPIC', 'STUDY_MATERIAL', 'CODING_QUESTION', 'INTERVIEW_QUESTION', 'TECH_DOC')
                    ),
  subject_id        UUID REFERENCES subjects(id) ON DELETE CASCADE,
  topic_id          UUID REFERENCES topics(id) ON DELETE CASCADE,
  study_material_id UUID REFERENCES study_materials(id) ON DELETE CASCADE,
  coding_question_id UUID REFERENCES coding_questions(id) ON DELETE CASCADE,
  note              VARCHAR(280),
  created_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CHECK (
    num_nonnulls(subject_id, topic_id, study_material_id, coding_question_id) = 1
    -- Extend with interview_question_id / tech_doc_id when those tables are migrated
  )
);

CREATE UNIQUE INDEX uq_bm_user_topic ON user_bookmarks (user_id, topic_id) WHERE topic_id IS NOT NULL;
CREATE UNIQUE INDEX uq_bm_user_material ON user_bookmarks (user_id, study_material_id) WHERE study_material_id IS NOT NULL;
CREATE UNIQUE INDEX uq_bm_user_question ON user_bookmarks (user_id, coding_question_id) WHERE coding_question_id IS NOT NULL;
CREATE UNIQUE INDEX uq_bm_user_subject ON user_bookmarks (user_id, subject_id) WHERE subject_id IS NOT NULL;
```

*(Note: `CITEXT` requires `CREATE EXTENSION IF NOT EXISTS citext;`. For `interview_questions` and `tech_docs` bookmarks, add those nullable FKs and expand `num_nonnulls(...)` when those Phase C/D tables are created. Also create default/monthly partitions on `user_question_submissions` via `pg_partman` or migration script.)*

---

## 4. Safe Code Execution Isolation Architecture

User submissions stored in `user_question_submissions.source_code` are **inert text** and must **never** be executed with `eval`, `new Function`, `child_process`, or `exec` inside the Node/Python API server.

1. API server validates request length/rate limit, writes row (`verdict = 'QUEUED'`), and pushes `{ submissionId, languageId, sourceCode, testCases }` to **Redis / BullMQ**.
2. Dedicated stateless worker calls self-hosted **Judge0** or **Piston** running inside **gVisor** or **Firecracker** microVMs with:
   - Outbound network **disabled** (`--network=none`)
   - Read-only rootfs, size-capped `/tmp`, PID limit, non-root UID
   - Hard CPU (`time_limit_ms`) and RAM (`memory_limit_mb`) cgroup limits
3. **SQL challenges** execute inside isolated, read-only ephemeral SQLite / DuckDB / PostgreSQL schema containers seeded from `sql_seed_schema_key` with statement timeout (`500 ms`) and dropped immediately after evaluation.
4. Worker writes verdict + runtime + memory back to `user_question_submissions` and updates `user_subject_progress` only when `verdict = 'ACCEPTED'` transitions a problem from unsolved to solved.

---

## 5. Semester-Wise Student Workflow & Dynamic Backend Logic (Phase 5)

### 5.1 Zero-Hardcoding Rule

Frontend components **must not** contain hardcoded `['Sem 1', 'Sem 2', ...]`, branch arrays, or static subject lists. Every view is driven dynamically from API responses scoped to the student's `user_academic_profiles` record.

### 5.2 Dynamic Semester Resolution Query (Core Dashboard)

```sql
-- Returns ONLY subjects for the student's active program/regulation/semester
-- (or an explicitly requested semester_number if <= selected semester or allow_past_semesters = TRUE)
SELECT
  s.id AS subject_id,
  s.code,
  s.name,
  s.credits,
  s.lecture_hours,
  s.tutorial_hours,
  s.practical_hours,
  s.course_type,
  ss.is_mandatory,
  ss.elective_bucket,
  COALESCE(usp.completion_pct, 0) AS completion_pct,
  COALESCE(usp.questions_solved, 0) AS questions_solved,
  COALESCE(usp.questions_total, 0) AS questions_total
FROM user_academic_profiles uap
JOIN semesters sem
  ON sem.regulation_id = uap.regulation_id
 AND sem.semester_number = COALESCE(:requested_sem_number, (
       SELECT semester_number FROM semesters WHERE id = uap.selected_semester_id
     ))
JOIN subject_semesters ss ON ss.semester_id = sem.id
JOIN subjects s ON s.id = ss.subject_id
LEFT JOIN user_subject_progress usp
  ON usp.user_id = uap.user_id AND usp.subject_id = s.id
WHERE uap.user_id = :user_id
  AND s.verification_status IN ('VERIFIED_OFFICIAL', 'VERIFIED_OFFICIAL_LEGACY_PARTIAL')
ORDER BY ss.display_order, s.code;
```

### 5.3 Required REST API Endpoints (`/api/v1`)

| Method | Endpoint | Auth | Purpose |
| --- | --- | --- | --- |
| `POST` | `/auth/register` / `/auth/login` / `/auth/refresh` / `/auth/logout` | Public / Cookie | Auth + `HttpOnly; Secure; SameSite=Lax` refresh cookies |
| `GET` | `/catalog/universities` → `/programs` → `/regulations` | Public | Dynamic onboarding selectors (no hardcoded branches) |
| `GET` / `PUT` | `/me/academic-profile` | Student | Read/update `program_id`, `regulation_id`, `selected_semester_id`, `cgpa` |
| `GET` | `/me/dashboard/subjects?semester=` | Student | Dynamic semester-wise subjects + progress summary (enforces past/future access policy) |
| `GET` | `/subjects/:subjectId/syllabus` | Public/Student | Full `Subject -> Unit -> Chapter -> Topic -> Subtopic` tree + COs + textbooks + prereqs |
| `GET` | `/topics/:topicId` | Public/Student | Topic notes, `study_materials` grouped by category, linked `coding_questions` (sample cases only), user progress |
| `GET` | `/study-materials?subjectId=&category=` | Public/Student | Filterable notes/PDFs/PYQs (returns short-lived signed S3/R2 download URLs) |
| `GET` | `/coding-questions/:slug` | Public/Student | Statement + **sample test cases only** (`is_sample = true`) + starter code |
| `POST` | `/coding-questions/:slug/run` | Student | Execute against sample cases via isolated judge (rate-limited) |
| `POST` | `/coding-questions/:slug/submit` | Student | Queue submission against sample + hidden cases; returns `submissionId` |
| `GET` | `/submissions/:submissionId` | Student (owner) | Poll/stream verdict via SSE/WebSocket |
| `PUT` | `/me/topics/:topicId/progress` | Student | Mark topic `IN_PROGRESS`/`COMPLETED`, recompute `user_subject_progress` |
| `GET`/`POST`/`DELETE` | `/me/bookmarks` | Student | Manage typed bookmarks |
| `GET` | `/search?q=&regulationId=&type=` | Public/Student | PostgreSQL GIN FTS (or Meilisearch) across all published subjects, topics, Q&As, problems, PDFs |
| `POST` / `PATCH` | `/admin/curriculum/imports`, `/admin/materials`, `/admin/questions` | `faculty` / `tnp_admin` | Staging upload, validation report, review approval & publishing |

---

## 6. Scalability & Performance Considerations

- **Caching:** Cache published `GET /subjects/:id/syllabus` trees and semester lists in **Redis** (TTL 1h, invalidated on `import_batches` publish) — syllabus reads are 95%+ read-heavy and identical for all students in a cohort.
- **Submission partitioning:** Monthly range partitions on `user_question_submissions (created_at)` keep indexes hot as submission history grows.
- **Pagination:** Keyset/cursor pagination on `/search`, `/interview-questions`, and `/submissions` (never `OFFSET` on deep tables).
- **Progress rollup:** Maintain `user_subject_progress` transactionally via background job or DB upsert trigger when `user_topic_progress` or first `ACCEPTED` submission changes — avoids expensive `COUNT(*)` joins on every dashboard load.
- **Object storage:** Serve PDFs & student resumes via **S3 / Cloudflare R2** pre-signed URLs (15-min expiry); never store binary blobs in PostgreSQL.

---

## 7. Phase 6: Comparison vs. Existing Repository & Migration Plan

### 7.1 Existing State vs. Proposed Architecture

| Layer | Existing Repo (`src/`) | Proposed Architecture | Delta / Effort |
| --- | --- | --- | --- |
| Database | None (static JS modules + 5 `localStorage` keys) | PostgreSQL 16 + Redis + S3/R2 | **New** (zero existing DB to overwrite) |
| Academic Hierarchy | `SOA_BRANCHES` → `SEMESTERS_DATA` → `Subject` → `Chapter` | `University -> Institution -> Program -> Regulation -> Semester -> Subject <-> SubjectSemester -> Unit -> Chapter -> Topic -> Subtopic` | **Major extension** |
| Branch Codes | Mismatch: `SOA_BRANCHES` (11 IDs) vs ATS/Vault (6 IDs: `IT`, `MECH`, `CIVIL`) | Unified `academic_programs` with `legacy_code_aliases` | **Fix required** |
| Subject Codes | Synthetic (`CS101`–`CS412`) | Official cohort codes (`CSE3131`, etc.) once PDFs imported | **Reconciliation required** |
| Coding Practice | 20 problems, JS-only real exec, client-side tests | `coding_questions` + `question_test_cases` (hidden!) + Judge0/Piston | **Re-architect grading** |
| Auth / User Progress | None; single-browser `localStorage` | `users`, `roles`, `user_academic_profiles`, server progress | **New + anonymous import flow** |
| Search | `GlobalSearchModal` (902 items, CSE-only substring scan) | Postgres GIN FTS / Meilisearch across all branches & PDFs | **Upgrade** |

### 7.2 Reuse vs. Modify vs. New Matrix

- **Reusable as-is (after cleanup):** React 19 + Tailwind v4 UI components (`EdTechNavbar`, `SemesterHub` 3-col layout concept, `TechDocsHub` 3-level model, `CampusCompanyVault` timeline UI, `OpenMono` + `Inter` typography, light/dark tokens), 13 Tech Docs content, 8 recruiters & 23 visit snapshots, 20 coding problem statements & starter templates, 14 Drive PDF metadata links (pending copyright check).
- **Needs Modification:**
  - `SemesterHub.jsx` — fetch subjects dynamically from `/me/dashboard/subjects`, add Unit/Topic/Subtopic tree, study material tabs (Notes/PDFs/PYQs/Videos), and topic-linked coding questions.
  - `CodingArena.jsx` — replace heuristic SQL/Py/C++/Java pass logic with backend judge API + submission polling; fix double `JSON.stringify`; swap `<textarea>` for CodeMirror 6 / Monaco.
  - `GlobalSearchModal.jsx` — query `/api/v1/search` instead of statically importing 1.10 MB of `src/data/`.
  - `AtsAndFitStudio.jsx` — read `academic_programs` (fixing 11 vs 6 branch mismatch), upload PDF/DOCX to server parser, persist scans.
  - `driveQuestionsAll.js` — **sanitize 280 `\u0000` bytes**, strip 4 noise artifacts, repair 3 truncated Java answers, deduplicate 17 duplicate Q texts, resolve 38 unused `DRIVE_INTERVIEW_QUESTIONS`.
- **Completely New:** Backend API service, PostgreSQL schema + migration tooling (Prisma/Drizzle/SQL migrations), Auth/RBAC, Admin/Faculty CMS, Judge0/Piston fleet, S3/R2 storage, CI/CD pipelines.

### 7.3 Migration Risks & Mitigations

| Risk | Severity | Mitigation |
| --- | --- | --- |
| Synthetic IDs (`CS101`, `c-pointers-arrays`) colliding with official ITER codes (`CSE3131`) | High | Keep existing static chapters flagged as `legacy_synthetic` inside an `UNOFFICIAL_LEGACY_CONTENT` seed batch; never auto-bind them to official subjects without manual mapping. |
| **324 shared chapter IDs** across computing branches in `localStorage` | Medium | When importing a user's `localStorage` progress into PostgreSQL on first login, map IDs explicitly inside an idempotent one-time sync modal (`POST /me/import-local-progress`). |
| **280 `\u0000` bytes** in `driveQuestionsAll.js` breaking Postgres UTF-8 `INSERT` | High | Strip `\u0000` and validate UTF-8 in ETL before seeding (enforced in [CURRICULUM_DATA_SCHEMA.md](file:///d:/Clg_placement_project/Career-Prep/CURRICULUM_DATA_SCHEMA.md)). |
| Copyright / Box `canDownload: false` | High | Do **not** mirror restricted university PDFs without written permission; store official Box reference URLs (`external_url`) until licensed copies are provided. |
| Zero existing prod DB downtime risk | Low | Because no DB exists today, deployment follows **expand-and-contract**: existing static SPA continues serving live while backend + PostgreSQL are built behind a feature flag. |

### 7.4 Phased Implementation Roadmap (Awaiting Approval)

1. **Phase 0 — Immediate Repo Fixes (No DB, 1 week):** Fix H-01 deceptive coding pass UI, H-02 dynamic imports, H-03 branch-code alignment, M-01–M-04 bugs, clean `driveQuestionsAll.js`, add security headers to `vercel.json`.
2. **Phase 1 — Official Syllabus Acquisition (1–2 weeks):** User provides authorized `2026+2027` & `2024+2025` `CSE catalogue.pdf` + `Academic Regulation.pdf` → run `pdfplumber` ETL → validate → human QA → promote to `VERIFIED_OFFICIAL`.
3. **Phase 2 — Core Backend, PostgreSQL & Auth (2–3 weeks):** Stand up Fastify/NestJS + PostgreSQL + Drizzle/Prisma migrations; implement auth/RBAC; seed academic hierarchy + cleaned Q&A/docs/vault datasets; build `GET /me/dashboard/subjects` & `GET /subjects/:id/syllabus`.
4. **Phase 3 — Dynamic Frontend Cutover & Progress Sync (2 weeks):** Connect `SemesterHub`, `GlobalSearchModal`, `BookmarksDrawer`, and student onboarding (program/regulation/semester selector) to REST API; add one-time `localStorage` import.
5. **Phase 4 — Isolated Code Judge & File Storage (2–3 weeks):** Deploy Judge0/Piston + ephemeral SQL sandbox; split hidden test cases; migrate `CodingArena` + `AtsAndFitStudio` uploads to S3/R2.
6. **Phase 5 — Admin/Faculty CMS & Analytics (2–4 weeks):** Build content upload/verification dashboard, PYQ management, T&P placement drive tooling, and student analytics.
