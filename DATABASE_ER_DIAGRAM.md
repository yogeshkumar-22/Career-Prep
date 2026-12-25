# Database ER Diagrams & Student Workflows (`DATABASE_ER_DIAGRAM.md`)

> **Companion to:** [DATABASE_ARCHITECTURE.md](file:///d:/Clg_placement_project/Career-Prep/DATABASE_ARCHITECTURE.md) and [CURRICULUM_DATA_SCHEMA.md](file:///d:/Clg_placement_project/Career-Prep/CURRICULUM_DATA_SCHEMA.md).
> **Status (`v3.0.0`):** Core 21 entities + Module 2–7 extension tables implemented live in SQLite (`server/migrations/001_initial_schema.js`) with PostgreSQL 16+ mirror (`server/migrations/postgres/001_initial_schema.sql`). Diagrams below show all bounded contexts including the newly added Tech Docs, Interview, Placement Studio, and ATS Resume domains.

---

## 0. Bounded Context D — Tech Docs, Interview Prep, Placement Studio & ATS Resumes (v3.0 Implemented)

```mermaid
erDiagram
    TECHNOLOGIES ||--|{ LEARNING_PATHS : "has"
    LEARNING_PATHS ||--|{ LEARNING_MODULES : "contains"
    LEARNING_MODULES ||--|{ DOCUMENTATION_CHAPTERS : "contains"
    DOCUMENTATION_CHAPTERS ||--|{ DOCUMENTATION_TOPICS : "contains"
    USERS ||--o{ DOCUMENTATION_PROGRESS : "tracks"
    DOCUMENTATION_TOPICS ||--o{ DOCUMENTATION_PROGRESS : "completed in"

    INTERVIEW_CATEGORIES ||--o{ INTERVIEW_QUESTIONS : "classifies"
    USERS ||--o{ MOCK_INTERVIEW_SESSIONS : "runs"

    COMPANIES ||--o| COMPANY_ELIGIBILITY : "sets"
    COMPANIES ||--o{ COMPANY_SKILL_REQUIREMENTS : "requires"
    COMPANIES ||--o{ COMPANY_ROLES : "offers"
    COMPANIES ||--o{ COMPANY_PLACEMENT_RECORDS : "records"
    COMPANIES ||--o{ COMPANY_INTERVIEW_QUESTIONS : "asked"
    COMPANIES ||--o{ PLACEMENT_EXPERIENCES : "reviewed in"
    PLACEMENT_EXPERIENCES ||--o{ PLACEMENT_EXPERIENCE_QUESTIONS : "contains"
    USERS ||--o{ PLACEMENT_EXPERIENCES : "submits"
    USERS ||--o{ CONTENT_MODERATION : "reports/reviews"

    USERS ||--o{ STUDENT_RESUMES : "owns"
    STUDENT_RESUMES ||--|{ RESUME_VERSIONS : "versions"
    RESUME_VERSIONS ||--o{ RESUME_ANALYSES : "scored by"
    RESUME_ANALYSES ||--o{ RESUME_ANALYSIS_RECOMMENDATIONS : "emits"
    RESUME_VERSIONS ||--o{ COMPANY_MATCHES : "matched via"
    COMPANIES ||--o{ COMPANY_MATCHES : "target"
    USERS ||--o{ USER_SKILLS : "lists"
```

---

---

## 1. Bounded Context A — Academic Hierarchy & Provenance

Models the exact 10-level chain:
`University -> Institution -> AcademicProgram -> AcademicRegulation -> Semester -> Subject <-> SubjectSemester -> Unit -> Chapter -> Topic -> Subtopic`, plus official source traceability, outcomes, books, and prerequisites.

```mermaid
erDiagram
    UNIVERSITIES ||--|{ INSTITUTIONS : "contains"
    INSTITUTIONS ||--|{ ACADEMIC_PROGRAMS : "offers"
    ACADEMIC_PROGRAMS ||--|{ ACADEMIC_REGULATIONS : "versions"
    ACADEMIC_PROGRAMS ||--o{ PROGRAM_OUTCOMES : "defines PEO/PO/PSO"
    ACADEMIC_REGULATIONS ||--|{ SEMESTERS : "contains 1..8"
    ACADEMIC_REGULATIONS ||--o{ SUBJECTS : "defines"

    SEMESTERS ||--|{ SUBJECT_SEMESTERS : "schedules"
    SUBJECTS ||--|{ SUBJECT_SEMESTERS : "assigned via"
    SUBJECTS ||--o{ COURSE_OUTCOMES : "measures"
    SUBJECTS ||--o{ BOOK_REFERENCES : "recommends"
    SUBJECTS ||--o{ SUBJECT_PREREQUISITES : "requires"
    SUBJECTS ||--o{ SUBJECT_PREREQUISITES : "prerequisite for"

    SUBJECTS ||--|{ UNITS : "contains"
    UNITS ||--|{ CHAPTERS : "contains"
    CHAPTERS ||--|{ TOPICS : "contains"
    TOPICS ||--o{ SUBTOPICS : "breaks into"

    SOURCE_DOCUMENTS ||--o{ ACADEMIC_REGULATIONS : "grounds"
    SOURCE_DOCUMENTS ||--o{ SUBJECTS : "traces"
    SOURCE_DOCUMENTS ||--o{ UNITS : "traces"
    SOURCE_DOCUMENTS ||--o{ IMPORT_BATCHES : "feeds"

    UNIVERSITIES {
        uuid id PK
        string code UK
        string name
        string country
    }
    INSTITUTIONS {
        uuid id PK
        uuid university_id FK
        string code
        string name
    }
    ACADEMIC_PROGRAMS {
        uuid id PK
        uuid institution_id FK
        string degree
        string code
        string_array legacy_code_aliases
        smallint duration_years
        smallint total_semesters
    }
    ACADEMIC_REGULATIONS {
        uuid id PK
        uuid program_id FK
        string code
        smallint_array admission_batches
        boolean is_latest_published
        uuid curriculum_source_doc_id FK
        uuid regulation_source_doc_id FK
        enum verification_status
    }
    SEMESTERS {
        uuid id PK
        uuid regulation_id FK
        smallint semester_number
        smallint year_number
        numeric total_credits
        boolean is_published
    }
    SUBJECTS {
        uuid id PK
        uuid regulation_id FK
        string code
        string name
        numeric credits
        smallint lecture_hours
        smallint tutorial_hours
        smallint practical_hours
        enum course_type
        string elective_classification
        boolean has_lab_component
        uuid source_doc_id FK
        integer source_page_number
        enum verification_status
    }
    SUBJECT_SEMESTERS {
        uuid id PK
        uuid semester_id FK
        uuid subject_id FK
        boolean is_mandatory
        string elective_bucket
        smallint display_order
    }
    UNITS {
        uuid id PK
        uuid subject_id FK
        smallint unit_number
        string title
        smallint lecture_hours
        enum verification_status
    }
    CHAPTERS {
        uuid id PK
        uuid unit_id FK
        smallint chapter_number
        string title
    }
    TOPICS {
        uuid id PK
        uuid chapter_id FK
        string slug
        string title
        smallint sort_order
        smallint estimated_read_minutes
        enum difficulty
    }
    SUBTOPICS {
        uuid id PK
        uuid topic_id FK
        smallint sort_order
        string title
        text notes_md
    }
    SOURCE_DOCUMENTS {
        uuid id PK
        string title
        text source_url
        string external_file_id
        char content_sha256
        integer source_version
        boolean can_download
    }
    IMPORT_BATCHES {
        uuid id PK
        uuid source_document_id FK
        string dataset_type
        integer records_inserted
        integer records_quarantined
    }
    PROGRAM_OUTCOMES {
        uuid id PK
        uuid program_id FK
        string outcome_type
        string code
        text statement
    }
    COURSE_OUTCOMES {
        uuid id PK
        uuid subject_id FK
        string code
        text statement
        string_array mapped_pos
    }
    BOOK_REFERENCES {
        uuid id PK
        uuid subject_id FK
        string kind
        string title
        string authors
    }
    SUBJECT_PREREQUISITES {
        uuid subject_id PK
        uuid prerequisite_subject_id PK
        boolean is_corequisite
    }
```

---

## 2. Bounded Context B — Study Materials & Coding Practice

Connects curriculum `subjects`, `units`, and `topics` to rich multi-type study materials, coding challenges (M:N with topics!), isolated test cases (public sample vs hidden grading), tags, editorials, and execution languages.

```mermaid
erDiagram
    MATERIAL_CATEGORIES ||--o{ STUDY_MATERIALS : "classifies"
    SUBJECTS ||--o{ STUDY_MATERIALS : "has"
    UNITS ||--o{ STUDY_MATERIALS : "scoped to"
    TOPICS ||--o{ STUDY_MATERIALS : "attached to"
    USERS ||--o{ STUDY_MATERIALS : "uploads"

    SUBJECTS ||--o{ CODING_QUESTIONS : "primary subject"
    UNITS ||--o{ CODING_QUESTIONS : "primary unit"
    CODING_QUESTIONS ||--|{ QUESTION_TOPICS : "mapped via"
    TOPICS ||--|{ QUESTION_TOPICS : "practiced by"

    CODING_QUESTIONS ||--|{ QUESTION_TEST_CASES : "graded by"
    CODING_QUESTIONS ||--o| QUESTION_EDITORIALS : "explained by"
    CODING_QUESTIONS ||--o{ QUESTION_TAG_MAP : "tagged"
    QUESTION_TAGS ||--o{ QUESTION_TAG_MAP : "labels"
    CODING_LANGUAGES ||--o{ USER_QUESTION_SUBMISSIONS : "written in"

    MATERIAL_CATEGORIES {
        smallint id PK
        string code UK
        string label
    }
    STUDY_MATERIALS {
        uuid id PK
        smallint category_id FK
        uuid subject_id FK
        uuid unit_id FK
        uuid topic_id FK
        string title
        text body_markdown
        text file_object_key
        text external_url
        string source_attribution
        smallint exam_year
        uuid uploaded_by FK
        enum verification_status
        timestamptz created_at
        timestamptz updated_at
    }
    CODING_QUESTIONS {
        uuid id PK
        string slug UK
        string title
        text statement_markdown
        enum difficulty
        uuid primary_subject_id FK
        uuid primary_unit_id FK
        text input_format
        text output_format
        text constraints_md
        integer time_limit_ms
        integer memory_limit_mb
        boolean is_sql_problem
        boolean is_published
    }
    QUESTION_TOPICS {
        uuid question_id PK
        uuid topic_id PK
        boolean is_primary
    }
    QUESTION_TEST_CASES {
        uuid id PK
        uuid question_id FK
        smallint sort_order
        boolean is_sample
        text input_data
        text expected_output
        smallint weight_points
    }
    QUESTION_EDITORIALS {
        uuid question_id PK
        text approach_markdown
        string time_complexity
        string space_complexity
    }
    QUESTION_TAGS {
        integer id PK
        string slug UK
        string name
    }
    QUESTION_TAG_MAP {
        uuid question_id PK
        integer tag_id PK
    }
    CODING_LANGUAGES {
        smallint id PK
        string slug UK
        string display_name
        integer judge_lang_id
    }
```

---

## 3. Bounded Context C — Users, Academic Profiles, Progress & Bookmarks

Tracks student authentication, RBAC roles, selected program/regulation/semester, rolled-up subject progress, granular topic progress, immutable coding submissions, and typed bookmarks.

```mermaid
erDiagram
    USERS ||--|{ USER_ROLES : "assigned"
    ROLES ||--|{ USER_ROLES : "grants"
    USERS ||--o| USER_ACADEMIC_PROFILES : "has"
    ACADEMIC_PROGRAMS ||--o{ USER_ACADEMIC_PROFILES : "enrolled in"
    ACADEMIC_REGULATIONS ||--o{ USER_ACADEMIC_PROFILES : "governed by"
    SEMESTERS ||--o{ USER_ACADEMIC_PROFILES : "currently viewing"

    USERS ||--o{ USER_SUBJECT_PROGRESS : "tracks"
    SUBJECTS ||--o{ USER_SUBJECT_PROGRESS : "measured for"
    USERS ||--o{ USER_TOPIC_PROGRESS : "tracks"
    TOPICS ||--o{ USER_TOPIC_PROGRESS : "completed in"

    USERS ||--o{ USER_QUESTION_SUBMISSIONS : "submits"
    CODING_QUESTIONS ||--o{ USER_QUESTION_SUBMISSIONS : "evaluated for"
    CODING_LANGUAGES ||--o{ USER_QUESTION_SUBMISSIONS : "compiled as"

    USERS ||--o{ USER_BOOKMARKS : "saves"
    SUBJECTS ||--o{ USER_BOOKMARKS : "bookmarked"
    TOPICS ||--o{ USER_BOOKMARKS : "bookmarked"
    STUDY_MATERIALS ||--o{ USER_BOOKMARKS : "bookmarked"
    CODING_QUESTIONS ||--o{ USER_BOOKMARKS : "bookmarked"

    USERS {
        uuid id PK
        citext email UK
        string full_name
        boolean is_active
        timestamptz created_at
    }
    ROLES {
        smallint id PK
        string code UK
    }
    USER_ROLES {
        uuid user_id PK
        smallint role_id PK
    }
    USER_ACADEMIC_PROFILES {
        uuid user_id PK
        uuid program_id FK
        uuid regulation_id FK
        uuid selected_semester_id FK
        smallint admission_year
        numeric cgpa
        boolean allow_past_semesters
    }
    USER_SUBJECT_PROGRESS {
        uuid user_id PK
        uuid subject_id PK
        integer topics_completed
        integer topics_total
        integer questions_solved
        integer questions_total
        numeric completion_pct
    }
    USER_TOPIC_PROGRESS {
        uuid user_id PK
        uuid topic_id PK
        string status
        integer time_spent_sec
        timestamptz completed_at
    }
    USER_QUESTION_SUBMISSIONS {
        uuid id PK
        uuid user_id FK
        uuid question_id FK
        smallint language_id FK
        text source_code
        enum verdict
        smallint passed_cases
        smallint total_cases
        integer runtime_ms
        integer memory_kb
        timestamptz created_at
    }
    USER_BOOKMARKS {
        uuid id PK
        uuid user_id FK
        string bookmark_type
        uuid subject_id FK
        uuid topic_id FK
        uuid study_material_id FK
        uuid coding_question_id FK
        string note
    }
```

---

## 4. Unified High-Level Relationship Overview

```mermaid
flowchart LR
    U["universities -> institutions -> academic_programs"] --> R["academic_regulations (2021..2026+2027)"]
    R --> SEM["semesters (1..8)"]
    R --> SUB["subjects"]
    SEM --- SS["subject_semesters (M:N)"] --- SUB
    SUB --> UCT["units -> chapters -> topics -> subtopics"]
    UCT --> MAT["study_materials (PDF, Notes, PYQ, Video)"]
    UCT --- QT["question_topics (M:N)"] --- Q["coding_questions"]
    Q --> TC["question_test_cases (sample / hidden)"]
    USR["users + user_academic_profiles"] --> SEM
    USR --> PROG["user_subject_progress + user_topic_progress"]
    USR --> SUBM["user_question_submissions (partitioned)"]
    USR --> BM["user_bookmarks (typed FKs)"]
    PROG -.-> SUB
    PROG -.-> UCT
    SUBM -.-> Q
    BM -.-> MAT
```

---

## 5. Dynamic Semester-Wise Student Workflow

```mermaid
sequenceDiagram
    actor Student
    participant UI as Web Client (No Hardcoded Subjects)
    participant API as Backend API (/api/v1)
    participant DB as PostgreSQL + Redis
    participant Judge as Isolated Judge (Judge0 / Piston)

    Student->>UI: Register & Verify Account
    UI->>API: POST /auth/register
    API->>DB: Insert users + role 'student'
    Student->>UI: Select B.Tech CSE, Admission Batch, Current Semester (e.g. Sem 2)
    UI->>API: PUT /me/academic-profile
    API->>DB: Save user_academic_profiles
    UI->>API: GET /me/dashboard/subjects
    API->>DB: Join profile -> regulation -> semester -> subject_semesters -> progress
    DB-->>API: Dynamic Semester 2 subjects only
    API-->>UI: Render Semester 2 subject cards + progress bars

    Student->>UI: Open Subject
    UI->>API: GET /subjects/:subjectId/syllabus
    API-->>UI: Return Units, Chapters, Topics, COs, Books

    Student->>UI: Open Topic
    UI->>API: GET /topics/:topicId
    API-->>UI: Return Study Materials + Coding Questions (sample cases only)

    Student->>UI: Submit Solution
    UI->>API: POST /coding-questions/:slug/submit
    API->>DB: Insert user_question_submissions (QUEUED)
    API->>Judge: Enqueue isolated run with hidden test cases
    Judge-->>API: Verdict (ACCEPTED / WA / TLE / RE) + runtime/memory
    API->>DB: Update submission + upsert user_subject_progress
    API-->>UI: Return verdict & updated progress
```
