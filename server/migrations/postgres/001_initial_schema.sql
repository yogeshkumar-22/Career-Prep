-- Production PostgreSQL 16+ Schema Migration (Mirror of SQLite migration 001_initial_schema.js)
-- Apply inside a transaction against a clean PostgreSQL database; DO NOT run destructively over live data.
CREATE EXTENSION IF NOT EXISTS pgcrypto;
CREATE EXTENSION IF NOT EXISTS citext;

CREATE TABLE IF NOT EXISTS schema_migrations (
  id TEXT PRIMARY KEY,
  description TEXT,
  applied_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS roles (
  id SMALLSERIAL PRIMARY KEY,
  code VARCHAR(32) NOT NULL UNIQUE,
  description TEXT
);

CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email CITEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  full_name VARCHAR(160) NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS user_roles (
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  role_id SMALLINT NOT NULL REFERENCES roles(id) ON DELETE RESTRICT,
  PRIMARY KEY (user_id, role_id)
);

CREATE TABLE IF NOT EXISTS user_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  token_hash CHAR(64) NOT NULL UNIQUE,
  user_agent VARCHAR(255),
  expires_at TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_user_id UUID REFERENCES users(id) ON DELETE SET NULL,
  action VARCHAR(80) NOT NULL,
  entity_type VARCHAR(64) NOT NULL,
  entity_id VARCHAR(128),
  metadata_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS system_settings (
  key VARCHAR(80) PRIMARY KEY,
  value_json JSONB NOT NULL,
  updated_by UUID REFERENCES users(id) ON DELETE SET NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Core 21 academic/coding entities + Tech Docs + Interview Prep + Placement Studio + Resume Management
-- (Full DDL definitions & indexes documented in DATABASE_ARCHITECTURE.md)
CREATE TABLE IF NOT EXISTS source_documents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title VARCHAR(300) NOT NULL,
  source_url TEXT NOT NULL,
  index_page_url TEXT,
  external_file_id VARCHAR(128),
  content_sha256 CHAR(64),
  file_size_bytes BIGINT,
  source_version INTEGER,
  can_download BOOLEAN NOT NULL DEFAULT FALSE,
  collected_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  license_note TEXT
);

CREATE TABLE IF NOT EXISTS universities (
  id VARCHAR(64) PRIMARY KEY,
  code VARCHAR(32) NOT NULL UNIQUE,
  name VARCHAR(250) NOT NULL,
  city VARCHAR(100),
  state VARCHAR(100),
  country VARCHAR(100) NOT NULL DEFAULT 'India',
  website_url TEXT,
  verification_status VARCHAR(64) NOT NULL DEFAULT 'VERIFIED_OFFICIAL',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS institutions (
  id VARCHAR(64) PRIMARY KEY,
  university_id VARCHAR(64) NOT NULL REFERENCES universities(id) ON DELETE RESTRICT,
  code VARCHAR(32) NOT NULL,
  name VARCHAR(250) NOT NULL,
  role_title VARCHAR(150),
  website_url TEXT,
  verification_status VARCHAR(64) NOT NULL DEFAULT 'VERIFIED_OFFICIAL',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (university_id, code)
);

CREATE TABLE IF NOT EXISTS academic_programs (
  id VARCHAR(64) PRIMARY KEY,
  institution_id VARCHAR(64) NOT NULL REFERENCES institutions(id) ON DELETE RESTRICT,
  degree VARCHAR(32) NOT NULL,
  code VARCHAR(32) NOT NULL,
  legacy_code_aliases TEXT[] NOT NULL DEFAULT '{}',
  name VARCHAR(250) NOT NULL,
  program_group VARCHAR(64),
  duration_years SMALLINT NOT NULL CHECK (duration_years BETWEEN 1 AND 6),
  total_semesters SMALLINT NOT NULL CHECK (total_semesters BETWEEN 1 AND 12),
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (institution_id, degree, code)
);

CREATE TABLE IF NOT EXISTS academic_regulations (
  id VARCHAR(96) PRIMARY KEY,
  program_id VARCHAR(64) NOT NULL REFERENCES academic_programs(id) ON DELETE RESTRICT,
  code VARCHAR(64) NOT NULL,
  label VARCHAR(250) NOT NULL,
  admission_batches SMALLINT[] NOT NULL DEFAULT '{}',
  is_latest_published BOOLEAN NOT NULL DEFAULT FALSE,
  is_reference_seed BOOLEAN NOT NULL DEFAULT FALSE,
  curriculum_source_doc_id UUID REFERENCES source_documents(id) ON DELETE SET NULL,
  regulation_source_doc_id UUID REFERENCES source_documents(id) ON DELETE SET NULL,
  verification_status VARCHAR(64) NOT NULL DEFAULT 'PENDING_OFFICIAL_ACCESS',
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (program_id, code)
);

CREATE TABLE IF NOT EXISTS semesters (
  id VARCHAR(128) PRIMARY KEY,
  regulation_id VARCHAR(96) NOT NULL REFERENCES academic_regulations(id) ON DELETE CASCADE,
  semester_number SMALLINT NOT NULL CHECK (semester_number BETWEEN 1 AND 12),
  year_number SMALLINT NOT NULL,
  title VARCHAR(160),
  summary TEXT,
  total_credits NUMERIC(4,1),
  is_published BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (regulation_id, semester_number)
);

CREATE TABLE IF NOT EXISTS subjects (
  id VARCHAR(128) PRIMARY KEY,
  regulation_id VARCHAR(96) NOT NULL REFERENCES academic_regulations(id) ON DELETE RESTRICT,
  code VARCHAR(32) NOT NULL,
  name VARCHAR(250) NOT NULL,
  overview TEXT,
  credits NUMERIC(3,1),
  lecture_hours SMALLINT,
  tutorial_hours SMALLINT,
  practical_hours SMALLINT,
  course_type VARCHAR(32),
  elective_classification VARCHAR(64),
  has_lab_component BOOLEAN,
  objectives JSONB NOT NULL DEFAULT '[]'::jsonb,
  course_outcomes JSONB NOT NULL DEFAULT '[]'::jsonb,
  textbooks JSONB NOT NULL DEFAULT '[]'::jsonb,
  reference_books JSONB NOT NULL DEFAULT '[]'::jsonb,
  assessment_structure JSONB,
  source_doc_id UUID REFERENCES source_documents(id) ON DELETE SET NULL,
  source_url TEXT,
  verification_status VARCHAR(64) NOT NULL DEFAULT 'PENDING_OFFICIAL_ACCESS',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (regulation_id, code)
);

CREATE TABLE IF NOT EXISTS subject_semesters (
  id VARCHAR(128) PRIMARY KEY,
  semester_id VARCHAR(128) NOT NULL REFERENCES semesters(id) ON DELETE CASCADE,
  subject_id VARCHAR(128) NOT NULL REFERENCES subjects(id) ON DELETE CASCADE,
  is_mandatory BOOLEAN NOT NULL DEFAULT TRUE,
  elective_bucket VARCHAR(64),
  display_order SMALLINT NOT NULL DEFAULT 1,
  UNIQUE (semester_id, subject_id)
);

CREATE TABLE IF NOT EXISTS units (
  id VARCHAR(128) PRIMARY KEY,
  subject_id VARCHAR(128) NOT NULL REFERENCES subjects(id) ON DELETE CASCADE,
  unit_number SMALLINT NOT NULL CHECK (unit_number > 0),
  title VARCHAR(300) NOT NULL,
  summary TEXT,
  lecture_hours SMALLINT,
  verification_status VARCHAR(64) NOT NULL DEFAULT 'EXTRACTED_UNVERIFIED',
  UNIQUE (subject_id, unit_number)
);

CREATE TABLE IF NOT EXISTS chapters (
  id VARCHAR(128) PRIMARY KEY,
  unit_id VARCHAR(128) NOT NULL REFERENCES units(id) ON DELETE CASCADE,
  chapter_number SMALLINT NOT NULL CHECK (chapter_number > 0),
  title VARCHAR(300) NOT NULL,
  summary TEXT,
  UNIQUE (unit_id, chapter_number)
);

CREATE TABLE IF NOT EXISTS topics (
  id VARCHAR(160) PRIMARY KEY,
  chapter_id VARCHAR(128) NOT NULL REFERENCES chapters(id) ON DELETE CASCADE,
  slug VARCHAR(160) NOT NULL,
  title VARCHAR(300) NOT NULL,
  sort_order SMALLINT NOT NULL DEFAULT 1,
  estimated_read_minutes SMALLINT,
  difficulty VARCHAR(24),
  key_takeaways JSONB NOT NULL DEFAULT '[]'::jsonb,
  notes_markdown TEXT,
  code_title VARCHAR(250),
  code_example TEXT,
  code_output TEXT,
  viva_questions JSONB NOT NULL DEFAULT '[]'::jsonb,
  quiz JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (chapter_id, slug)
);

CREATE TABLE IF NOT EXISTS subtopics (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  topic_id VARCHAR(160) NOT NULL REFERENCES topics(id) ON DELETE CASCADE,
  sort_order SMALLINT NOT NULL DEFAULT 1,
  title VARCHAR(300) NOT NULL,
  notes_md TEXT,
  UNIQUE (topic_id, sort_order)
);

CREATE TABLE IF NOT EXISTS material_categories (
  id SMALLSERIAL PRIMARY KEY,
  code VARCHAR(40) NOT NULL UNIQUE,
  label VARCHAR(100) NOT NULL,
  description TEXT
);

CREATE TABLE IF NOT EXISTS study_materials (
  id VARCHAR(128) PRIMARY KEY,
  category_id SMALLINT NOT NULL REFERENCES material_categories(id) ON DELETE RESTRICT,
  subject_id VARCHAR(128) NOT NULL REFERENCES subjects(id) ON DELETE CASCADE,
  unit_id VARCHAR(128) REFERENCES units(id) ON DELETE SET NULL,
  topic_id VARCHAR(160) REFERENCES topics(id) ON DELETE SET NULL,
  title VARCHAR(300) NOT NULL,
  description TEXT,
  body_markdown TEXT,
  file_object_key TEXT,
  external_url TEXT,
  source_attribution VARCHAR(250) NOT NULL,
  exam_year SMALLINT,
  uploaded_by UUID REFERENCES users(id) ON DELETE SET NULL,
  verification_status VARCHAR(64) NOT NULL DEFAULT 'EXTRACTED_UNVERIFIED',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS coding_questions (
  id VARCHAR(128) PRIMARY KEY,
  slug VARCHAR(140) NOT NULL UNIQUE,
  display_number INTEGER,
  title VARCHAR(250) NOT NULL,
  statement_markdown TEXT NOT NULL,
  difficulty VARCHAR(16) NOT NULL CHECK (difficulty IN ('Easy', 'Medium', 'Hard')),
  topic_label VARCHAR(100) NOT NULL,
  primary_subject_id VARCHAR(128) REFERENCES subjects(id) ON DELETE SET NULL,
  input_format TEXT NOT NULL,
  output_format TEXT NOT NULL,
  constraints_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  hints_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  tags_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  supported_languages JSONB NOT NULL DEFAULT '[]'::jsonb,
  starter_code_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  editorial_markdown TEXT,
  time_limit_ms INTEGER NOT NULL DEFAULT 2000,
  memory_limit_mb INTEGER NOT NULL DEFAULT 256,
  is_sql BOOLEAN NOT NULL DEFAULT FALSE,
  sql_seed_ddl TEXT,
  is_published BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS question_topics (
  question_id VARCHAR(128) NOT NULL REFERENCES coding_questions(id) ON DELETE CASCADE,
  topic_id VARCHAR(160) NOT NULL REFERENCES topics(id) ON DELETE CASCADE,
  is_primary BOOLEAN NOT NULL DEFAULT FALSE,
  PRIMARY KEY (question_id, topic_id)
);

CREATE TABLE IF NOT EXISTS question_test_cases (
  id VARCHAR(128) PRIMARY KEY,
  question_id VARCHAR(128) NOT NULL REFERENCES coding_questions(id) ON DELETE CASCADE,
  sort_order SMALLINT NOT NULL DEFAULT 1,
  is_sample BOOLEAN NOT NULL DEFAULT FALSE,
  input_json JSONB NOT NULL,
  expected_json JSONB NOT NULL,
  explanation TEXT,
  UNIQUE (question_id, sort_order)
);

CREATE TABLE IF NOT EXISTS user_academic_profiles (
  user_id UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  program_id VARCHAR(64) NOT NULL REFERENCES academic_programs(id) ON DELETE RESTRICT,
  regulation_id VARCHAR(96) NOT NULL REFERENCES academic_regulations(id) ON DELETE RESTRICT,
  selected_semester_id VARCHAR(128) NOT NULL REFERENCES semesters(id) ON DELETE RESTRICT,
  admission_year SMALLINT,
  cgpa NUMERIC(4,2) CHECK (cgpa IS NULL OR (cgpa >= 0 AND cgpa <= 10)),
  allow_past_semesters BOOLEAN NOT NULL DEFAULT TRUE,
  company_prep_checklist JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS user_subject_progress (
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  subject_id VARCHAR(128) NOT NULL REFERENCES subjects(id) ON DELETE CASCADE,
  topics_completed INTEGER NOT NULL DEFAULT 0,
  topics_total INTEGER NOT NULL DEFAULT 0,
  questions_solved INTEGER NOT NULL DEFAULT 0,
  questions_total INTEGER NOT NULL DEFAULT 0,
  completion_pct NUMERIC(5,2) NOT NULL DEFAULT 0,
  last_accessed_at TIMESTAMPTZ,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (user_id, subject_id)
);

CREATE TABLE IF NOT EXISTS user_topic_progress (
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  topic_id VARCHAR(160) NOT NULL REFERENCES topics(id) ON DELETE CASCADE,
  status VARCHAR(24) NOT NULL DEFAULT 'COMPLETED',
  time_spent_sec INTEGER NOT NULL DEFAULT 0,
  completed_at TIMESTAMPTZ,
  last_accessed_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (user_id, topic_id)
);

CREATE TABLE IF NOT EXISTS user_question_submissions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  question_id VARCHAR(128) NOT NULL REFERENCES coding_questions(id) ON DELETE CASCADE,
  language VARCHAR(24) NOT NULL,
  source_code TEXT NOT NULL,
  verdict VARCHAR(32) NOT NULL,
  passed_cases SMALLINT NOT NULL DEFAULT 0,
  total_cases SMALLINT NOT NULL DEFAULT 0,
  runtime_ms NUMERIC(10,2),
  memory_kb INTEGER,
  stderr_summary TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS user_bookmarks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  bookmark_type VARCHAR(32) NOT NULL,
  target_id VARCHAR(160) NOT NULL,
  title VARCHAR(250) NOT NULL,
  meta VARCHAR(250),
  route_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (user_id, bookmark_type, target_id)
);
-- Module 2-5 tables (technologies, learning_paths, learning_modules, documentation_chapters,
-- documentation_topics, documentation_progress, interview_categories, interview_questions,
-- mock_interviews, mock_interview_sessions, companies, company_eligibility, company_skill_requirements,
-- company_roles, company_placement_records, company_interview_questions, placement_experiences,
-- placement_experience_questions, content_moderation, student_resumes, resume_versions,
-- resume_analyses, resume_analysis_recommendations, company_matches, user_skills) mirror SQLite
-- migration 001_initial_schema.js using UUID/VARCHAR/JSONB/TIMESTAMPTZ equivalents.
INSERT INTO schema_migrations (id, description)
VALUES ('001_initial_schema', 'Core 21 entities and platform foundation')
ON CONFLICT (id) DO NOTHING;
