/**
 * Migration 001 (SQLite / node:sqlite runtime):
 * Implements all 21 core academic/coding entities + Tech Docs (19 categories),
 * Interview Prep (12 categories + Mock Sessions), Placement Studio (Companies,
 * Placement Records, Roles, Eligibility, Experiences, Moderation, Reports),
 * ATS Resume Management (Versions, Analyses, Recommendations, Company Matches),
 * Unified Skills, RBAC Auth, Sessions, and Audit Logging.
 *
 * Matching production PostgreSQL 16+ DDL is located at:
 *   server/migrations/postgres/001_initial_schema.sql
 */
export const migration001 = {
  id: '001_initial_schema',
  description: 'Create full normalized schema for CampusStack ITER/SOA ecosystem',
  up(db) {
    db.exec(`
      -- ============================================================
      -- AUTH, RBAC & AUDIT LOGGING
      -- ============================================================
      CREATE TABLE IF NOT EXISTS roles (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        code TEXT NOT NULL UNIQUE,
        description TEXT
      );

      CREATE TABLE IF NOT EXISTS users (
        id TEXT PRIMARY KEY,
        email TEXT NOT NULL UNIQUE COLLATE NOCASE,
        password_hash TEXT NOT NULL,
        full_name TEXT NOT NULL,
        is_active INTEGER NOT NULL DEFAULT 1 CHECK (is_active IN (0, 1)),
        created_at TEXT NOT NULL DEFAULT (datetime('now')),
        updated_at TEXT NOT NULL DEFAULT (datetime('now'))
      );

      CREATE TABLE IF NOT EXISTS user_roles (
        user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        role_id INTEGER NOT NULL REFERENCES roles(id) ON DELETE RESTRICT,
        PRIMARY KEY (user_id, role_id)
      );

      CREATE TABLE IF NOT EXISTS user_sessions (
        id TEXT PRIMARY KEY,
        user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        token_hash TEXT NOT NULL UNIQUE,
        user_agent TEXT,
        expires_at TEXT NOT NULL,
        created_at TEXT NOT NULL DEFAULT (datetime('now'))
      );
      CREATE INDEX IF NOT EXISTS idx_sessions_user ON user_sessions(user_id);

      CREATE TABLE IF NOT EXISTS audit_logs (
        id TEXT PRIMARY KEY,
        actor_user_id TEXT REFERENCES users(id) ON DELETE SET NULL,
        action TEXT NOT NULL,
        entity_type TEXT NOT NULL,
        entity_id TEXT,
        metadata_json TEXT NOT NULL DEFAULT '{}',
        created_at TEXT NOT NULL DEFAULT (datetime('now'))
      );
      CREATE INDEX IF NOT EXISTS idx_audit_created ON audit_logs(created_at DESC);

      CREATE TABLE IF NOT EXISTS system_settings (
        key TEXT PRIMARY KEY,
        value_json TEXT NOT NULL,
        updated_by TEXT REFERENCES users(id) ON DELETE SET NULL,
        updated_at TEXT NOT NULL DEFAULT (datetime('now'))
      );

      -- ============================================================
      -- PROVENANCE & IMPORT BATCHES
      -- ============================================================
      CREATE TABLE IF NOT EXISTS source_documents (
        id TEXT PRIMARY KEY,
        title TEXT NOT NULL,
        source_url TEXT NOT NULL,
        index_page_url TEXT,
        external_file_id TEXT,
        content_sha256 TEXT,
        file_size_bytes INTEGER,
        source_version INTEGER,
        can_download INTEGER NOT NULL DEFAULT 0 CHECK (can_download IN (0, 1)),
        collected_at TEXT NOT NULL DEFAULT (datetime('now')),
        license_note TEXT
      );

      CREATE TABLE IF NOT EXISTS import_batches (
        id TEXT PRIMARY KEY,
        source_document_id TEXT REFERENCES source_documents(id) ON DELETE SET NULL,
        imported_by TEXT REFERENCES users(id) ON DELETE SET NULL,
        dataset_type TEXT NOT NULL,
        records_total INTEGER NOT NULL DEFAULT 0,
        records_inserted INTEGER NOT NULL DEFAULT 0,
        records_quarantined INTEGER NOT NULL DEFAULT 0,
        validation_report_json TEXT NOT NULL DEFAULT '{}',
        created_at TEXT NOT NULL DEFAULT (datetime('now'))
      );

      -- ============================================================
      -- CORE ACADEMIC ENTITIES (1-11)
      -- ============================================================
      CREATE TABLE IF NOT EXISTS universities (
        id TEXT PRIMARY KEY,
        code TEXT NOT NULL UNIQUE,
        name TEXT NOT NULL,
        city TEXT,
        state TEXT,
        country TEXT NOT NULL DEFAULT 'India',
        website_url TEXT,
        verification_status TEXT NOT NULL DEFAULT 'VERIFIED_OFFICIAL',
        created_at TEXT NOT NULL DEFAULT (datetime('now')),
        updated_at TEXT NOT NULL DEFAULT (datetime('now'))
      );

      CREATE TABLE IF NOT EXISTS institutions (
        id TEXT PRIMARY KEY,
        university_id TEXT NOT NULL REFERENCES universities(id) ON DELETE RESTRICT,
        code TEXT NOT NULL,
        name TEXT NOT NULL,
        role_title TEXT,
        website_url TEXT,
        verification_status TEXT NOT NULL DEFAULT 'VERIFIED_OFFICIAL',
        created_at TEXT NOT NULL DEFAULT (datetime('now')),
        updated_at TEXT NOT NULL DEFAULT (datetime('now')),
        UNIQUE (university_id, code)
      );

      CREATE TABLE IF NOT EXISTS academic_programs (
        id TEXT PRIMARY KEY,
        institution_id TEXT NOT NULL REFERENCES institutions(id) ON DELETE RESTRICT,
        degree TEXT NOT NULL,
        code TEXT NOT NULL,
        legacy_code_aliases_json TEXT NOT NULL DEFAULT '[]',
        name TEXT NOT NULL,
        program_group TEXT,
        duration_years INTEGER NOT NULL CHECK (duration_years BETWEEN 1 AND 6),
        total_semesters INTEGER NOT NULL CHECK (total_semesters BETWEEN 1 AND 12),
        is_active INTEGER NOT NULL DEFAULT 1,
        created_at TEXT NOT NULL DEFAULT (datetime('now')),
        updated_at TEXT NOT NULL DEFAULT (datetime('now')),
        UNIQUE (institution_id, degree, code)
      );

      CREATE TABLE IF NOT EXISTS program_outcomes (
        id TEXT PRIMARY KEY,
        program_id TEXT NOT NULL REFERENCES academic_programs(id) ON DELETE CASCADE,
        outcome_type TEXT NOT NULL CHECK (outcome_type IN ('PEO', 'PO', 'PSO')),
        code TEXT NOT NULL,
        title TEXT,
        statement TEXT NOT NULL,
        source_url TEXT,
        UNIQUE (program_id, outcome_type, code)
      );

      CREATE TABLE IF NOT EXISTS academic_regulations (
        id TEXT PRIMARY KEY,
        program_id TEXT NOT NULL REFERENCES academic_programs(id) ON DELETE RESTRICT,
        code TEXT NOT NULL,
        label TEXT NOT NULL,
        admission_batches_json TEXT NOT NULL DEFAULT '[]',
        is_latest_published INTEGER NOT NULL DEFAULT 0,
        is_reference_seed INTEGER NOT NULL DEFAULT 0,
        curriculum_source_doc_id TEXT REFERENCES source_documents(id) ON DELETE SET NULL,
        regulation_source_doc_id TEXT REFERENCES source_documents(id) ON DELETE SET NULL,
        verification_status TEXT NOT NULL DEFAULT 'PENDING_OFFICIAL_ACCESS',
        notes TEXT,
        created_at TEXT NOT NULL DEFAULT (datetime('now')),
        updated_at TEXT NOT NULL DEFAULT (datetime('now')),
        UNIQUE (program_id, code)
      );

      CREATE TABLE IF NOT EXISTS semesters (
        id TEXT PRIMARY KEY,
        regulation_id TEXT NOT NULL REFERENCES academic_regulations(id) ON DELETE CASCADE,
        semester_number INTEGER NOT NULL CHECK (semester_number BETWEEN 1 AND 12),
        year_number INTEGER NOT NULL,
        title TEXT,
        summary TEXT,
        total_credits REAL,
        is_published INTEGER NOT NULL DEFAULT 1,
        created_at TEXT NOT NULL DEFAULT (datetime('now')),
        UNIQUE (regulation_id, semester_number)
      );

      CREATE TABLE IF NOT EXISTS subjects (
        id TEXT PRIMARY KEY,
        regulation_id TEXT NOT NULL REFERENCES academic_regulations(id) ON DELETE RESTRICT,
        code TEXT NOT NULL,
        name TEXT NOT NULL,
        overview TEXT,
        credits REAL,
        lecture_hours INTEGER,
        tutorial_hours INTEGER,
        practical_hours INTEGER,
        course_type TEXT,
        elective_classification TEXT,
        has_lab_component INTEGER,
        objectives_json TEXT NOT NULL DEFAULT '[]',
        course_outcomes_json TEXT NOT NULL DEFAULT '[]',
        textbooks_json TEXT NOT NULL DEFAULT '[]',
        reference_books_json TEXT NOT NULL DEFAULT '[]',
        assessment_structure_json TEXT,
        source_doc_id TEXT REFERENCES source_documents(id) ON DELETE SET NULL,
        source_url TEXT,
        verification_status TEXT NOT NULL DEFAULT 'PENDING_OFFICIAL_ACCESS',
        created_at TEXT NOT NULL DEFAULT (datetime('now')),
        updated_at TEXT NOT NULL DEFAULT (datetime('now')),
        UNIQUE (regulation_id, code)
      );
      CREATE INDEX IF NOT EXISTS idx_subjects_reg ON subjects(regulation_id);

      CREATE TABLE IF NOT EXISTS subject_semesters (
        id TEXT PRIMARY KEY,
        semester_id TEXT NOT NULL REFERENCES semesters(id) ON DELETE CASCADE,
        subject_id TEXT NOT NULL REFERENCES subjects(id) ON DELETE CASCADE,
        is_mandatory INTEGER NOT NULL DEFAULT 1,
        elective_bucket TEXT,
        display_order INTEGER NOT NULL DEFAULT 1,
        UNIQUE (semester_id, subject_id)
      );
      CREATE INDEX IF NOT EXISTS idx_subsem_sem ON subject_semesters(semester_id, display_order);

      CREATE TABLE IF NOT EXISTS units (
        id TEXT PRIMARY KEY,
        subject_id TEXT NOT NULL REFERENCES subjects(id) ON DELETE CASCADE,
        unit_number INTEGER NOT NULL CHECK (unit_number > 0),
        title TEXT NOT NULL,
        summary TEXT,
        lecture_hours INTEGER,
        verification_status TEXT NOT NULL DEFAULT 'VERIFIED_OFFICIAL',
        UNIQUE (subject_id, unit_number)
      );

      CREATE TABLE IF NOT EXISTS chapters (
        id TEXT PRIMARY KEY,
        unit_id TEXT NOT NULL REFERENCES units(id) ON DELETE CASCADE,
        chapter_number INTEGER NOT NULL CHECK (chapter_number > 0),
        title TEXT NOT NULL,
        summary TEXT,
        UNIQUE (unit_id, chapter_number)
      );

      CREATE TABLE IF NOT EXISTS topics (
        id TEXT PRIMARY KEY,
        chapter_id TEXT NOT NULL REFERENCES chapters(id) ON DELETE CASCADE,
        slug TEXT NOT NULL,
        title TEXT NOT NULL,
        sort_order INTEGER NOT NULL DEFAULT 1,
        estimated_read_minutes INTEGER,
        difficulty TEXT,
        key_takeaways_json TEXT NOT NULL DEFAULT '[]',
        notes_markdown TEXT,
        code_title TEXT,
        code_example TEXT,
        code_output TEXT,
        viva_questions_json TEXT NOT NULL DEFAULT '[]',
        quiz_json TEXT NOT NULL DEFAULT '[]',
        linked_doc_slug TEXT,
        linked_problem_slug TEXT,
        linked_interview_topic TEXT,
        created_at TEXT NOT NULL DEFAULT (datetime('now')),
        updated_at TEXT NOT NULL DEFAULT (datetime('now')),
        UNIQUE (chapter_id, slug)
      );

      CREATE TABLE IF NOT EXISTS subtopics (
        id TEXT PRIMARY KEY,
        topic_id TEXT NOT NULL REFERENCES topics(id) ON DELETE CASCADE,
        sort_order INTEGER NOT NULL DEFAULT 1,
        title TEXT NOT NULL,
        notes_md TEXT,
        UNIQUE (topic_id, sort_order)
      );

      -- ============================================================
      -- STUDY MATERIALS (12-13)
      -- ============================================================
      CREATE TABLE IF NOT EXISTS material_categories (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        code TEXT NOT NULL UNIQUE,
        label TEXT NOT NULL,
        description TEXT
      );

      CREATE TABLE IF NOT EXISTS study_materials (
        id TEXT PRIMARY KEY,
        category_id INTEGER NOT NULL REFERENCES material_categories(id) ON DELETE RESTRICT,
        subject_id TEXT NOT NULL REFERENCES subjects(id) ON DELETE CASCADE,
        unit_id TEXT REFERENCES units(id) ON DELETE SET NULL,
        topic_id TEXT REFERENCES topics(id) ON DELETE SET NULL,
        title TEXT NOT NULL,
        description TEXT,
        body_markdown TEXT,
        file_url TEXT,
        external_url TEXT,
        source_attribution TEXT NOT NULL,
        exam_year INTEGER,
        size_label TEXT,
        uploaded_by TEXT REFERENCES users(id) ON DELETE SET NULL,
        verification_status TEXT NOT NULL DEFAULT 'VERIFIED_REFERENCE',
        created_at TEXT NOT NULL DEFAULT (datetime('now')),
        updated_at TEXT NOT NULL DEFAULT (datetime('now'))
      );
      CREATE INDEX IF NOT EXISTS idx_materials_subject ON study_materials(subject_id);
      CREATE INDEX IF NOT EXISTS idx_materials_topic ON study_materials(topic_id);

      -- ============================================================
      -- CODING QUESTIONS & SUBMISSIONS (14-16, 20)
      -- ============================================================
      CREATE TABLE IF NOT EXISTS coding_questions (
        id TEXT PRIMARY KEY,
        slug TEXT NOT NULL UNIQUE,
        display_number INTEGER,
        title TEXT NOT NULL,
        statement_markdown TEXT NOT NULL,
        difficulty TEXT NOT NULL CHECK (difficulty IN ('Easy', 'Medium', 'Hard')),
        topic_label TEXT NOT NULL,
        primary_subject_id TEXT REFERENCES subjects(id) ON DELETE SET NULL,
        primary_unit_id TEXT REFERENCES units(id) ON DELETE SET NULL,
        input_format TEXT NOT NULL,
        output_format TEXT NOT NULL,
        constraints_json TEXT NOT NULL DEFAULT '[]',
        hints_json TEXT NOT NULL DEFAULT '[]',
        tags_json TEXT NOT NULL DEFAULT '[]',
        company_slugs_json TEXT NOT NULL DEFAULT '[]',
        supported_languages_json TEXT NOT NULL DEFAULT '[]',
        starter_code_json TEXT NOT NULL DEFAULT '{}',
        editorial_markdown TEXT,
        time_target TEXT,
        space_target TEXT,
        time_limit_ms INTEGER NOT NULL DEFAULT 2000,
        memory_limit_mb INTEGER NOT NULL DEFAULT 256,
        fn_name TEXT NOT NULL DEFAULT 'solve',
        is_sql INTEGER NOT NULL DEFAULT 0,
        sql_seed_ddl TEXT,
        sql_checks_json TEXT NOT NULL DEFAULT '[]',
        is_published INTEGER NOT NULL DEFAULT 1,
        created_at TEXT NOT NULL DEFAULT (datetime('now')),
        updated_at TEXT NOT NULL DEFAULT (datetime('now'))
      );

      CREATE TABLE IF NOT EXISTS question_topics (
        question_id TEXT NOT NULL REFERENCES coding_questions(id) ON DELETE CASCADE,
        topic_id TEXT NOT NULL REFERENCES topics(id) ON DELETE CASCADE,
        is_primary INTEGER NOT NULL DEFAULT 0,
        PRIMARY KEY (question_id, topic_id)
      );

      CREATE TABLE IF NOT EXISTS question_test_cases (
        id TEXT PRIMARY KEY,
        question_id TEXT NOT NULL REFERENCES coding_questions(id) ON DELETE CASCADE,
        sort_order INTEGER NOT NULL DEFAULT 1,
        is_sample INTEGER NOT NULL DEFAULT 1 CHECK (is_sample IN (0, 1)),
        input_json TEXT NOT NULL,
        expected_json TEXT NOT NULL,
        explanation TEXT,
        UNIQUE (question_id, sort_order)
      );
      CREATE INDEX IF NOT EXISTS idx_qtc_question ON question_test_cases(question_id, is_sample, sort_order);

      -- ============================================================
      -- TECH DOCS — LEARNING FROM SCRATCH (Module 2)
      -- ============================================================
      CREATE TABLE IF NOT EXISTS technologies (
        id TEXT PRIMARY KEY,
        slug TEXT NOT NULL UNIQUE,
        category TEXT NOT NULL,
        name TEXT NOT NULL,
        badge TEXT,
        summary TEXT,
        sort_order INTEGER NOT NULL DEFAULT 1,
        is_published INTEGER NOT NULL DEFAULT 1,
        created_at TEXT NOT NULL DEFAULT (datetime('now')),
        updated_at TEXT NOT NULL DEFAULT (datetime('now'))
      );

      CREATE TABLE IF NOT EXISTS learning_paths (
        id TEXT PRIMARY KEY,
        technology_id TEXT NOT NULL REFERENCES technologies(id) ON DELETE CASCADE,
        slug TEXT NOT NULL,
        title TEXT NOT NULL,
        level TEXT NOT NULL DEFAULT 'Beginner',
        description TEXT,
        sort_order INTEGER NOT NULL DEFAULT 1,
        UNIQUE (technology_id, slug)
      );

      CREATE TABLE IF NOT EXISTS learning_modules (
        id TEXT PRIMARY KEY,
        learning_path_id TEXT NOT NULL REFERENCES learning_paths(id) ON DELETE CASCADE,
        module_number INTEGER NOT NULL,
        title TEXT NOT NULL,
        UNIQUE (learning_path_id, module_number)
      );

      CREATE TABLE IF NOT EXISTS documentation_chapters (
        id TEXT PRIMARY KEY,
        learning_module_id TEXT NOT NULL REFERENCES learning_modules(id) ON DELETE CASCADE,
        chapter_number INTEGER NOT NULL,
        title TEXT NOT NULL,
        UNIQUE (learning_module_id, chapter_number)
      );

      CREATE TABLE IF NOT EXISTS documentation_topics (
        id TEXT PRIMARY KEY,
        chapter_id TEXT NOT NULL REFERENCES documentation_chapters(id) ON DELETE CASCADE,
        slug TEXT NOT NULL UNIQUE,
        title TEXT NOT NULL,
        sort_order INTEGER NOT NULL DEFAULT 1,
        level TEXT NOT NULL DEFAULT 'Beginner',
        explanation_md TEXT NOT NULL,
        syntax_block TEXT,
        code_language TEXT DEFAULT 'python',
        code_example TEXT,
        expected_output TEXT,
        step_by_step_json TEXT NOT NULL DEFAULT '[]',
        practical_example TEXT,
        common_mistakes_json TEXT NOT NULL DEFAULT '[]',
        interview_questions_json TEXT NOT NULL DEFAULT '[]',
        related_problem_slugs_json TEXT NOT NULL DEFAULT '[]',
        related_topic_slugs_json TEXT NOT NULL DEFAULT '[]',
        subtopics_json TEXT NOT NULL DEFAULT '[]',
        created_at TEXT NOT NULL DEFAULT (datetime('now')),
        updated_at TEXT NOT NULL DEFAULT (datetime('now'))
      );

      CREATE TABLE IF NOT EXISTS documentation_progress (
        user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        doc_topic_id TEXT NOT NULL REFERENCES documentation_topics(id) ON DELETE CASCADE,
        is_completed INTEGER NOT NULL DEFAULT 0,
        completed_at TEXT,
        last_visited_at TEXT NOT NULL DEFAULT (datetime('now')),
        PRIMARY KEY (user_id, doc_topic_id)
      );

      -- ============================================================
      -- INTERVIEW PREPARATION (Module 3)
      -- ============================================================
      CREATE TABLE IF NOT EXISTS interview_categories (
        id TEXT PRIMARY KEY,
        slug TEXT NOT NULL UNIQUE,
        name TEXT NOT NULL,
        description TEXT,
        sort_order INTEGER NOT NULL DEFAULT 1
      );

      CREATE TABLE IF NOT EXISTS interview_questions (
        id TEXT PRIMARY KEY,
        category_id TEXT NOT NULL REFERENCES interview_categories(id) ON DELETE RESTRICT,
        topic TEXT NOT NULL,
        difficulty TEXT NOT NULL DEFAULT 'Core',
        title TEXT NOT NULL,
        question_text TEXT NOT NULL,
        expected_answer TEXT NOT NULL,
        explanation TEXT,
        example_text TEXT,
        follow_up TEXT,
        related_problem_slug TEXT,
        company_names_json TEXT NOT NULL DEFAULT '[]',
        source_label TEXT,
        verification_status TEXT NOT NULL DEFAULT 'CURATED_REFERENCE',
        created_at TEXT NOT NULL DEFAULT (datetime('now')),
        updated_at TEXT NOT NULL DEFAULT (datetime('now'))
      );
      CREATE INDEX IF NOT EXISTS idx_iq_category ON interview_questions(category_id);
      CREATE INDEX IF NOT EXISTS idx_iq_topic ON interview_questions(topic);

      CREATE TABLE IF NOT EXISTS mock_interviews (
        id TEXT PRIMARY KEY,
        title TEXT NOT NULL,
        category_id TEXT REFERENCES interview_categories(id) ON DELETE SET NULL,
        difficulty TEXT,
        question_ids_json TEXT NOT NULL DEFAULT '[]',
        created_at TEXT NOT NULL DEFAULT (datetime('now'))
      );

      CREATE TABLE IF NOT EXISTS mock_interview_sessions (
        id TEXT PRIMARY KEY,
        user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        mock_interview_id TEXT REFERENCES mock_interviews(id) ON DELETE SET NULL,
        category_slug TEXT,
        difficulty TEXT,
        question_ids_json TEXT NOT NULL DEFAULT '[]',
        responses_json TEXT NOT NULL DEFAULT '[]',
        current_index INTEGER NOT NULL DEFAULT 0,
        status TEXT NOT NULL DEFAULT 'IN_PROGRESS' CHECK (status IN ('IN_PROGRESS', 'COMPLETED')),
        started_at TEXT NOT NULL DEFAULT (datetime('now')),
        completed_at TEXT
      );
      CREATE INDEX IF NOT EXISTS idx_mock_user ON mock_interview_sessions(user_id, started_at DESC);

      -- ============================================================
      -- PLACEMENT STUDIO (Module 4)
      -- ============================================================
      CREATE TABLE IF NOT EXISTS companies (
        id TEXT PRIMARY KEY,
        slug TEXT NOT NULL UNIQUE,
        name TEXT NOT NULL,
        short_code TEXT,
        logo_url TEXT,
        industry TEXT,
        official_website TEXT,
        description TEXT,
        tier TEXT,
        last_known_visit_year INTEGER,
        first_visited_year INTEGER,
        total_reported_hired INTEGER,
        source_label TEXT,
        verification_status TEXT NOT NULL DEFAULT 'UNVERIFIED_SAMPLE_SEED',
        created_at TEXT NOT NULL DEFAULT (datetime('now')),
        updated_at TEXT NOT NULL DEFAULT (datetime('now'))
      );

      CREATE TABLE IF NOT EXISTS company_eligibility (
        id TEXT PRIMARY KEY,
        company_id TEXT NOT NULL UNIQUE REFERENCES companies(id) ON DELETE CASCADE,
        min_cgpa REAL,
        eligible_branches_json TEXT NOT NULL DEFAULT '[]',
        job_types_json TEXT NOT NULL DEFAULT '[]',
        eligibility_notes TEXT,
        source_label TEXT,
        verification_status TEXT NOT NULL DEFAULT 'UNVERIFIED_SAMPLE_SEED'
      );

      CREATE TABLE IF NOT EXISTS company_skill_requirements (
        id TEXT PRIMARY KEY,
        company_id TEXT NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
        skill_name TEXT NOT NULL,
        requirement_type TEXT NOT NULL DEFAULT 'REQUIRED' CHECK (requirement_type IN ('REQUIRED', 'PREFERRED')),
        weight REAL NOT NULL DEFAULT 1.0,
        UNIQUE (company_id, skill_name)
      );

      CREATE TABLE IF NOT EXISTS company_roles (
        id TEXT PRIMARY KEY,
        company_id TEXT NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
        title TEXT NOT NULL,
        job_type TEXT,
        description TEXT
      );

      CREATE TABLE IF NOT EXISTS company_placement_records (
        id TEXT PRIMARY KEY,
        company_id TEXT NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
        placement_year INTEGER NOT NULL,
        roles_json TEXT NOT NULL DEFAULT '[]',
        package_value_lpa REAL,
        base_pay_lpa REAL,
        compensation_type TEXT NOT NULL DEFAULT 'CTC',
        package_breakdown TEXT,
        intern_stipend TEXT,
        cgpa_cutoff REAL,
        eligible_branches_json TEXT NOT NULL DEFAULT '[]',
        rounds_json TEXT NOT NULL DEFAULT '[]',
        num_rounds INTEGER,
        reported_hired_count INTEGER,
        source_label TEXT,
        verification_status TEXT NOT NULL DEFAULT 'UNVERIFIED_SAMPLE_SEED',
        created_at TEXT NOT NULL DEFAULT (datetime('now'))
      );
      CREATE INDEX IF NOT EXISTS idx_cpr_company_year ON company_placement_records(company_id, placement_year DESC);

      CREATE TABLE IF NOT EXISTS company_interview_questions (
        id TEXT PRIMARY KEY,
        company_id TEXT NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
        placement_record_id TEXT REFERENCES company_placement_records(id) ON DELETE SET NULL,
        round_name TEXT,
        question_type TEXT NOT NULL DEFAULT 'TECHNICAL' CHECK (question_type IN ('APTITUDE', 'CODING', 'TECHNICAL', 'HR')),
        topic TEXT,
        question_text TEXT NOT NULL,
        linked_problem_slug TEXT,
        verification_status TEXT NOT NULL DEFAULT 'UNVERIFIED_SAMPLE_SEED'
      );

      CREATE TABLE IF NOT EXISTS placement_experiences (
        id TEXT PRIMARY KEY,
        company_id TEXT REFERENCES companies(id) ON DELETE SET NULL,
        company_name TEXT NOT NULL,
        submitted_by TEXT REFERENCES users(id) ON DELETE SET NULL,
        placement_year INTEGER NOT NULL,
        role_offered TEXT NOT NULL,
        interview_rounds_json TEXT NOT NULL DEFAULT '[]',
        overall_experience TEXT NOT NULL,
        difficulty TEXT NOT NULL DEFAULT 'Medium',
        preparation_suggestions TEXT,
        moderation_status TEXT NOT NULL DEFAULT 'PENDING' CHECK (moderation_status IN ('PENDING', 'APPROVED', 'REJECTED')),
        is_verified INTEGER NOT NULL DEFAULT 0,
        moderator_note TEXT,
        created_at TEXT NOT NULL DEFAULT (datetime('now')),
        updated_at TEXT NOT NULL DEFAULT (datetime('now'))
      );
      CREATE INDEX IF NOT EXISTS idx_exp_status ON placement_experiences(moderation_status, created_at DESC);

      CREATE TABLE IF NOT EXISTS placement_experience_questions (
        id TEXT PRIMARY KEY,
        experience_id TEXT NOT NULL REFERENCES placement_experiences(id) ON DELETE CASCADE,
        question_type TEXT NOT NULL CHECK (question_type IN ('APTITUDE', 'CODING', 'TECHNICAL', 'HR')),
        question_text TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS content_moderation (
        id TEXT PRIMARY KEY,
        entity_type TEXT NOT NULL,
        entity_id TEXT NOT NULL,
        action_type TEXT NOT NULL CHECK (action_type IN ('REPORT', 'APPROVE', 'REJECT', 'FLAG')),
        reported_by TEXT REFERENCES users(id) ON DELETE SET NULL,
        reviewed_by TEXT REFERENCES users(id) ON DELETE SET NULL,
        reason TEXT,
        status TEXT NOT NULL DEFAULT 'OPEN' CHECK (status IN ('OPEN', 'RESOLVED', 'DISMISSED')),
        created_at TEXT NOT NULL DEFAULT (datetime('now')),
        resolved_at TEXT
      );

      -- ============================================================
      -- ATS RESUMES & MATCHING (Module 5)
      -- ============================================================
      CREATE TABLE IF NOT EXISTS student_resumes (
        id TEXT PRIMARY KEY,
        user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        title TEXT NOT NULL,
        active_version_id TEXT,
        created_at TEXT NOT NULL DEFAULT (datetime('now')),
        updated_at TEXT NOT NULL DEFAULT (datetime('now'))
      );
      CREATE INDEX IF NOT EXISTS idx_resumes_user ON student_resumes(user_id);

      CREATE TABLE IF NOT EXISTS resume_versions (
        id TEXT PRIMARY KEY,
        resume_id TEXT NOT NULL REFERENCES student_resumes(id) ON DELETE CASCADE,
        version_number INTEGER NOT NULL,
        original_filename TEXT,
        file_extension TEXT,
        storage_key TEXT,
        file_size_bytes INTEGER,
        parse_status TEXT NOT NULL DEFAULT 'OK',
        parse_warning TEXT,
        raw_text TEXT NOT NULL,
        extracted_profile_json TEXT NOT NULL DEFAULT '{}',
        created_at TEXT NOT NULL DEFAULT (datetime('now')),
        UNIQUE (resume_id, version_number)
      );

      CREATE TABLE IF NOT EXISTS resume_analyses (
        id TEXT PRIMARY KEY,
        resume_version_id TEXT NOT NULL REFERENCES resume_versions(id) ON DELETE CASCADE,
        user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        overall_score INTEGER NOT NULL CHECK (overall_score BETWEEN 0 AND 100),
        section_scores_json TEXT NOT NULL DEFAULT '[]',
        missing_info_json TEXT NOT NULL DEFAULT '[]',
        formatting_issues_json TEXT NOT NULL DEFAULT '[]',
        weak_bullets_json TEXT NOT NULL DEFAULT '[]',
        matched_keywords_json TEXT NOT NULL DEFAULT '[]',
        missing_keywords_json TEXT NOT NULL DEFAULT '[]',
        disclaimer TEXT NOT NULL,
        created_at TEXT NOT NULL DEFAULT (datetime('now'))
      );

      CREATE TABLE IF NOT EXISTS resume_analysis_recommendations (
        id TEXT PRIMARY KEY,
        analysis_id TEXT NOT NULL REFERENCES resume_analyses(id) ON DELETE CASCADE,
        category TEXT NOT NULL,
        severity TEXT NOT NULL,
        message TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS company_matches (
        id TEXT PRIMARY KEY,
        user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        resume_version_id TEXT REFERENCES resume_versions(id) ON DELETE CASCADE,
        company_id TEXT NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
        match_percentage INTEGER NOT NULL CHECK (match_percentage BETWEEN 0 AND 100),
        eligibility_status TEXT NOT NULL,
        matching_skills_json TEXT NOT NULL DEFAULT '[]',
        missing_skills_json TEXT NOT NULL DEFAULT '[]',
        breakdown_json TEXT NOT NULL DEFAULT '{}',
        created_at TEXT NOT NULL DEFAULT (datetime('now'))
      );
      CREATE INDEX IF NOT EXISTS idx_matches_user_ver ON company_matches(user_id, resume_version_id);

      -- ============================================================
      -- UNIFIED PROFILE, SKILLS, PROGRESS, SUBMISSIONS, BOOKMARKS (17-21)
      -- ============================================================
      CREATE TABLE IF NOT EXISTS user_academic_profiles (
        user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
        program_id TEXT NOT NULL REFERENCES academic_programs(id) ON DELETE RESTRICT,
        regulation_id TEXT NOT NULL REFERENCES academic_regulations(id) ON DELETE RESTRICT,
        selected_semester_id TEXT NOT NULL REFERENCES semesters(id) ON DELETE RESTRICT,
        admission_year INTEGER,
        cgpa REAL CHECK (cgpa IS NULL OR (cgpa >= 0 AND cgpa <= 10)),
        allow_past_semesters INTEGER NOT NULL DEFAULT 1,
        company_prep_checklist_json TEXT NOT NULL DEFAULT '{}',
        created_at TEXT NOT NULL DEFAULT (datetime('now')),
        updated_at TEXT NOT NULL DEFAULT (datetime('now'))
      );

      CREATE TABLE IF NOT EXISTS user_skills (
        id TEXT PRIMARY KEY,
        user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        skill_name TEXT NOT NULL,
        skill_type TEXT NOT NULL DEFAULT 'TECHNICAL',
        proficiency TEXT DEFAULT 'Intermediate',
        UNIQUE (user_id, skill_name)
      );

      CREATE TABLE IF NOT EXISTS user_subject_progress (
        user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        subject_id TEXT NOT NULL REFERENCES subjects(id) ON DELETE CASCADE,
        topics_completed INTEGER NOT NULL DEFAULT 0,
        topics_total INTEGER NOT NULL DEFAULT 0,
        questions_solved INTEGER NOT NULL DEFAULT 0,
        questions_total INTEGER NOT NULL DEFAULT 0,
        completion_pct REAL NOT NULL DEFAULT 0,
        last_accessed_at TEXT,
        updated_at TEXT NOT NULL DEFAULT (datetime('now')),
        PRIMARY KEY (user_id, subject_id)
      );

      CREATE TABLE IF NOT EXISTS user_topic_progress (
        user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        topic_id TEXT NOT NULL REFERENCES topics(id) ON DELETE CASCADE,
        status TEXT NOT NULL DEFAULT 'COMPLETED' CHECK (status IN ('NOT_STARTED', 'IN_PROGRESS', 'COMPLETED')),
        time_spent_sec INTEGER NOT NULL DEFAULT 0,
        completed_at TEXT,
        last_accessed_at TEXT NOT NULL DEFAULT (datetime('now')),
        PRIMARY KEY (user_id, topic_id)
      );

      CREATE TABLE IF NOT EXISTS user_question_submissions (
        id TEXT PRIMARY KEY,
        user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        question_id TEXT NOT NULL REFERENCES coding_questions(id) ON DELETE CASCADE,
        language TEXT NOT NULL,
        source_code TEXT NOT NULL,
        verdict TEXT NOT NULL,
        passed_cases INTEGER NOT NULL DEFAULT 0,
        total_cases INTEGER NOT NULL DEFAULT 0,
        runtime_ms REAL,
        memory_kb INTEGER,
        stderr_summary TEXT,
        created_at TEXT NOT NULL DEFAULT (datetime('now'))
      );
      CREATE INDEX IF NOT EXISTS idx_uqs_user_q ON user_question_submissions(user_id, question_id, created_at DESC);

      CREATE TABLE IF NOT EXISTS user_bookmarks (
        id TEXT PRIMARY KEY,
        user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        bookmark_type TEXT NOT NULL CHECK (
          bookmark_type IN ('SUBJECT', 'TOPIC', 'STUDY_MATERIAL', 'CODING_QUESTION', 'TECH_DOC', 'INTERVIEW_QUESTION', 'COMPANY')
        ),
        target_id TEXT NOT NULL,
        title TEXT NOT NULL,
        meta TEXT,
        route_json TEXT NOT NULL DEFAULT '{}',
        created_at TEXT NOT NULL DEFAULT (datetime('now')),
        UNIQUE (user_id, bookmark_type, target_id)
      );
      CREATE INDEX IF NOT EXISTS idx_bm_user ON user_bookmarks(user_id, created_at DESC);
    `);
  },
};
