# Tech Docs Knowledge Base Architecture (`TECH_DOCS_ARCHITECTURE.md`)

**Platform:** CampusStack — ITER, SOA University Learning & Placement Ecosystem (`v3.0.0` + Tech Docs KB `v2`)
**Date:** 2026-12-25
**Status:** Implemented & verified locally (SQLite WAL runtime + PostgreSQL 16+ mirror DDL)

---

## 1. Design Goals & Legal Principle

The Tech Docs ecosystem provides a GeeksforGeeks-style structured CS & programming learning library while remaining **100% legally compliant** and **architecturally unified** with the existing CampusStack academic, coding, interview, and placement platform:

1. **Zero Duplicate Core Entities:** Reuses existing `subjects`, `units`, `chapters`, `topics`, `study_materials`, `coding_questions`, `technologies`, `learning_paths`, `learning_modules`, `documentation_chapters`, `documentation_topics`, `documentation_progress`, `user_bookmarks`, `users`, and `audit_logs`.
2. **Canonical Topic Reuse:** A concept such as *Arrays*, *Normalization*, or *Virtual Memory* is stored **once** in `documentation_topics` and linked to multiple B.Tech CSE subjects (both `CAMPUSSTACK-REF` and official legacy `LEGACY-VIDEO-PAGES`) via `topic_subject_mappings`.
3. **Original Content + Metadata-Only Discovery:** Copyrighted tutorial websites (GeeksforGeeks, W3Schools, TutorialsPoint, TpointTech, Oracle Dev.java, cplusplus.com) are strictly `METADATA_LINK_ONLY` (`permits_storage = 0`). Zero articles, proprietary code, or restricted PDFs are copied.
4. **Standalone + Curriculum Dual Mode:** Learners with zero background can follow standalone paths (Programming Fundamentals, Python, C, C++, Java, JavaScript, DSA, Core CS, Web/Backend/SQL/Git/System Design, AI/ML/DL, Cloud, Cybersecurity) independently of their semester.
5. **Governed Editorial Workflow:** Every topic and external resource traverses `DRAFT → IN_REVIEW → APPROVED → PUBLISHED` (or `REJECTED`/`ARCHIVED`). Students only see `PUBLISHED` topics and `APPROVED`/`PUBLISHED` external references.

---

## 2. System Architecture Diagram

```mermaid
flowchart TB
  subgraph Client["React 19 + Vite 6 SPA (localhost:5173)"]
    TD["TechDocsV2View\n(Search, 21 Techs, 17-Section Reader)"]
    AM["AcademicMaterialsView\n(Sem -> Subject -> Canonical Docs)"]
    CP["CodingArena\n(Web Worker JS + SQLite SQL)"]
    AD["AdminDashboardView + AdminTechDocsTab\n(CMS Workflow, Reviews, Audit)"]
  end

  subgraph API["Node.js HTTP API (localhost:4000)"]
    TR["techDocsRoutes.js\n(/tech-docs/*)"]
    AR["academicRoutes.js\n(/academic/subjects/:id)"]
    ATR["adminTechDocsRoutes.js\n(/admin/tech-docs/*)"]
    SR["searchRoutes.js\n(/search)"]
  end

  subgraph Services["Discovery, Validation & Offline Verification"]
    DISC["techDocsDiscovery.js\n(Dynamic Query Gen + Rate-Limited HEAD)"]
    VAL["techDocsValidator.js\n(Quality, License, Cycle & Link Audit)"]
    VER["scripts/verify_doc_examples.mjs\n(Offline Compiler Verifier — NOT HTTP)"]
  end

  subgraph DB["SQLite WAL (node:sqlite) / PostgreSQL 16+ Mirror"]
    ACAD["Academic Core\nsubjects / units / topics"]
    KB["Tech Docs Knowledge Graph\ntechnologies -> paths -> modules -> chapters -> topics\ndocumentation_content / examples / exercises"]
    PROV["Provenance & Governance\ncontent_licenses / content_sources\neducational_resources / content_reviews / content_versions"]
  end

  TD --> TR
  AM --> AR
  AD --> ATR
  TD --> SR
  TR --> KB
  TR --> PROV
  AR --> ACAD
  AR --> KB
  ATR --> DISC
  ATR --> VAL
  ATR --> PROV
  VER -. offline build audit .-> KB
```

---

## 3. Knowledge Graph Hierarchy

```text
Standalone Track:
  Technology (21) -> LearningPath (36) -> LearningModule -> DocumentationChapter -> DocumentationTopic (98)
                                                                                     ├── documentation_content (17 sections)
                                                                                     ├── documentation_examples (100 multi-lang)
                                                                                     ├── documentation_exercises (127 MCQ/Practice/Coding)
                                                                                     ├── topic_prerequisites (73 DAG edges)
                                                                                     ├── topic_related_topics (126 edges)
                                                                                     ├── topic_resources (223 edges -> 56 URLs)
                                                                                     └── topic_subject_mappings (248 edges -> 64 CSE subjects)

Academic Reuse (Zero Duplication):
  University -> Institution (ITER) -> Program (B.Tech CSE) -> Regulation -> Semester -> Subject -> Canonical Tech Docs
```

---

## 4. Security & Isolation Boundaries

- **Offline-only code verification:** [verify_doc_examples.mjs](file:///d:/Clg_placement_project/Career-Prep/scripts/verify_doc_examples.mjs) executes strictly static, first-party authored documentation snippets locally from the CLI. It is never exposed via HTTP routes and never touches untrusted user code.
- **Role-based CMS access:** Every `/api/v1/admin/tech-docs/*` endpoint verifies server-side `requireRole(user, ['admin', 'moderator'])` (and `admin`-only for authoring, editing, creating paths, running discovery, and final `PUBLISHED` transition).
- **Safe URL rendering:** All outbound URLs pass `sanitizeUrl()` (`http:`/`https:` only) before persistence and render with `rel="noopener noreferrer"`.
- **XSS prevention:** Syntax highlighting inside [CodeBlock.jsx](file:///d:/Clg_placement_project/Career-Prep/src/components/common/CodeBlock.jsx) uses pure JSX tokenization with zero `dangerouslySetInnerHTML`.
- **Draft isolation:** Unapproved `DRAFT`/`IN_REVIEW` topics return `HTTP 404` to unauthenticated and student callers.

---

## 5. Scalability Considerations

- Parameterized SQL queries with indexes on `workflow_status`, `chapter_id`, `subject_id`, `doc_topic_id`, `source_id`, and `license_id`.
- Server-side paginated search (`GET /api/v1/tech-docs/search?page=&limit=`, capped at `40` items/page).
- Lazy-loaded React chunks via `React.lazy()` (`TechDocsV2View` = `27.19 kB`, `AdminDashboardView` = `29.41 kB`).
- Production migration path: apply [001_initial_schema.sql](file:///d:/Clg_placement_project/Career-Prep/server/migrations/postgres/001_initial_schema.sql) + [002_tech_docs_knowledge_base.sql](file:///d:/Clg_placement_project/Career-Prep/server/migrations/postgres/002_tech_docs_knowledge_base.sql) on PostgreSQL 16+ and offload `discovery_runs` to a dedicated background worker queue (BullMQ / Redis).
