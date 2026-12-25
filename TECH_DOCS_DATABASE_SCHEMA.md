# Tech Docs Database Schema (`TECH_DOCS_DATABASE_SCHEMA.md`)

**Migrations Implemented:**
- SQLite Runtime: [002_tech_docs_knowledge_base.js](file:///d:/Clg_placement_project/Career-Prep/server/migrations/002_tech_docs_knowledge_base.js) (registered in [runner.js](file:///d:/Clg_placement_project/Career-Prep/server/migrations/runner.js))
- PostgreSQL 16+ Mirror DDL: [002_tech_docs_knowledge_base.sql](file:///d:/Clg_placement_project/Career-Prep/server/migrations/postgres/002_tech_docs_knowledge_base.sql)

**Reuse Verification:** Zero duplicate academic, coding, or bookmark tables created.

---

## 1. Entity Mapping (Requested vs Existing / New)

| # | Requested Entity | Actual Table Name | Status |
| ---: | --- | --- | --- |
| 1 | `Technology` | `technologies` | Reused from Migration `001` |
| 2 | `LearningPath` | `learning_paths` | Reused from Migration `001` |
| 3 | `LearningModule` | `learning_modules` | Reused from Migration `001` |
| 4 | `DocumentationChapter` | `documentation_chapters` | Reused from Migration `001` |
| 5 | `DocumentationTopic` | `documentation_topics` | Reused & extended additively (`12` new columns) |
| 6 | `DocumentationContent` | `documentation_content` | **New** (Migration `002`) |
| 7 | `DocumentationExample` | `documentation_examples` | **New** (Migration `002`) |
| 8 | `DocumentationExercise` | `documentation_exercises` | **New** (Migration `002`) |
| 9 | `EducationalResource` | `educational_resources` | **New** (Migration `002`) |
| 10 | `TopicResource` | `topic_resources` | **New** (Migration `002`) |
| 11 | `TopicSubjectMapping` | `topic_subject_mappings` | **New** (Migration `002`) |
| 12 | `TopicPrerequisite` | `topic_prerequisites` | **New** (Migration `002`) |
| 13 | `TopicRelatedTopic` | `topic_related_topics` | **New** (Migration `002`) |
| 14 | `DocumentationProgress` | `documentation_progress` | Reused from Migration `001` |
| 15 | `DocumentationBookmark` | `user_bookmarks` (`bookmark_type='TECH_DOC'`) | Reused from Migration `001` (no duplicate table!) |
| 16 | `ContentSource` | `content_sources` | **New** (Migration `002`) |
| 17 | `ContentLicense` | `content_licenses` | **New** (Migration `002`) |
| 18 | `ContentReview` | `content_reviews` | **New** (Migration `002`) |
| 19 | `ContentVersion` | `content_versions` | **New** (Migration `002`) |
| + | `DiscoveryRun` | `discovery_runs` | **New** supporting audit table (Migration `002`) |

---

## 2. Mermaid ER Diagram

```mermaid
erDiagram
  technologies ||--o{ learning_paths : contains
  learning_paths ||--o{ learning_modules : contains
  learning_modules ||--o{ documentation_chapters : contains
  documentation_chapters ||--o{ documentation_topics : contains

  documentation_topics ||--o| documentation_content : has_structured_body
  documentation_topics ||--o{ documentation_examples : has_examples
  documentation_topics ||--o{ documentation_exercises : has_exercises
  documentation_topics ||--o{ content_versions : tracks_versions
  documentation_topics ||--o{ documentation_progress : tracks_user_progress
  documentation_topics }o--|| content_licenses : licensed_under

  documentation_topics ||--o{ topic_prerequisites : requires
  documentation_topics ||--o{ topic_related_topics : links_to

  documentation_topics ||--o{ topic_subject_mappings : mapped_canonically
  subjects ||--o{ topic_subject_mappings : reuses_doc
  units ||--o{ topic_subject_mappings : optional_unit
  topics ||--o{ topic_subject_mappings : optional_academic_topic

  content_licenses ||--o{ content_sources : governs
  content_licenses ||--o{ educational_resources : governs
  content_sources ||--o{ educational_resources : hosts
  documentation_topics ||--o{ topic_resources : cites
  educational_resources ||--o{ topic_resources : attached_to
```

---

## 3. Additive Columns on `documentation_topics`

| Column | Type | Default / Constraint | Purpose |
| --- | --- | --- | --- |
| `workflow_status` | `TEXT` | `'PUBLISHED'` CHECK (`DRAFT`,`IN_REVIEW`,`APPROVED`,`PUBLISHED`,`REJECTED`,`ARCHIVED`) | Draft-to-publish editorial gate |
| `estimated_minutes` | `INTEGER` | `15` | Estimated read/study time |
| `prerequisites_summary` | `TEXT` | `NULL` | Human-readable prerequisite summary |
| `learning_objectives_json` | `TEXT` | `'[]'` | JSON list of learning objectives |
| `origin_type` | `TEXT` | `'ORIGINAL_PLATFORM'` CHECK (`ORIGINAL_PLATFORM`,`OPEN_LICENSED`,`ADMIN_AUTHORED`,`OFFICIAL_DOC_DERIVED`) | Content provenance |
| `license_id` | `TEXT` FK | `content_licenses(id)` | License binding |
| `version_number` | `INTEGER` | `1` | Monotonic snapshot counter |
| `author_user_id` | `TEXT` FK | `users(id)` | Author identity |
| `reviewer_user_id` | `TEXT` FK | `users(id)` | Last reviewer identity |
| `published_at` | `TEXT` | `NULL` | Timestamp of publication |
| `last_verified_at` | `TEXT` | `NULL` | Last verification timestamp |
| `is_canonical` | `INTEGER` | `1` CHECK (`0`,`1`) | Canonical reuse flag |

---

## 4. Key New Table Definitions & Constraints

- **`content_licenses`**: `id PK`, `spdx_code UNIQUE`, boolean capability flags (`permits_storage`, `permits_modification`, `permits_commercial`, `requires_attribution`, `share_alike`, `link_only_policy`), `license_url`, `summary`.
- **`content_sources`**: `id PK`, `slug UNIQUE`, `domain` (indexed), `source_kind` CHECK, `robots_txt_url`, `robots_checked_at`, `robots_http_status`, `ai_crawlers_blocked`, `disallowed_paths_json`, `tos_url`, `tos_summary`, `license_id FK`, `collection_mode` CHECK (`ORIGINAL_AUTHORED`, `OPEN_LICENSED_REUSE`, `METADATA_LINK_ONLY`, `BLOCKED_OR_RESTRICTED`), `rate_limit_ms`.
- **`documentation_content`**: `doc_topic_id PK/FK`, `introduction`, `definition`, `detailed_explanation_md`, `key_concepts_json`, `syntax_notes`, `real_world_applications_json`, `advantages_json`, `disadvantages_json`, `common_mistakes_json`, `interview_qa_json`, `references_json`, `attribution_note`.
- **`documentation_examples`**: `id PK`, `doc_topic_id FK`, `language`, `title`, `code_content`, `expected_output`, `explanation_steps_json`, `is_verified_output`, `verification_method` CHECK (`EXECUTED_NODE`, `EXECUTED_PYTHON`, `EXECUTED_GCC`, `EXECUTED_GPP`, `EXECUTED_JAVA`, `EXECUTED_SQLITE`, `STATIC_REVIEW`, `CONCEPTUAL`), `verified_at`, `UNIQUE(doc_topic_id, language, sort_order)`.
- **`documentation_exercises`**: `id PK`, `doc_topic_id FK`, `exercise_type` CHECK (`KNOWLEDGE_CHECK`, `PRACTICE`, `CODING_LINK`), `difficulty`, `prompt_md`, `options_json`, `answer_index`, `hint_md`, `solution_md`, `linked_problem_slug`.
- **`educational_resources`**: `id PK`, `source_id FK`, `license_id FK`, `canonical_url UNIQUE`, `title`, `category`, `author_name`, `published_or_updated_date`, `metadata_description`, `resource_type`, `content_type` (default `'EXTERNAL_METADATA_ONLY'`), `permission_status`, `verification_status`, `workflow_status`, `http_status`, `content_hash`, `collected_at`, `last_verified_at`, `reviewer_user_id FK`, `version_number`.
- **`topic_subject_mappings`**: `UNIQUE(doc_topic_id, subject_id)`, optional `unit_id`, `academic_topic_id`, `mapping_type` CHECK (`PRIMARY`, `SUPPLEMENTARY`, `PREREQUISITE`), `confidence`.
- **`topic_prerequisites`**: Composite PK `(doc_topic_id, prerequisite_doc_topic_id)` + `CHECK (doc_topic_id <> prerequisite_doc_topic_id)`. Cycles checked by 3-color DFS in [techDocsValidator.js](file:///d:/Clg_placement_project/Career-Prep/server/services/techDocsValidator.js).
- **`content_reviews`**: Immutable audit log of `entity_type` (`DOC_TOPIC` | `EDUCATIONAL_RESOURCE`), `from_status`, `to_status`, `reviewer_user_id`, `decision_note`, `created_at`.
- **`content_versions`**: `UNIQUE(doc_topic_id, version_number)`, full `snapshot_json` prior to every admin edit.
- **`discovery_runs`**: Tracks `QUERY_GENERATION`, `LINK_VERIFICATION`, `ROBOTS_CHECK`, and `QUALITY_VALIDATION` runs with JSON summaries.

---

## 5. Seeded Graph Volume (Verified Live on `campusstack.sqlite`)

| Relation / Entity | Count |
| --- | ---: |
| `content_licenses` | 9 |
| `content_sources` | 14 |
| `educational_resources` | 56 (`52` published, `4` in review) |
| `documentation_topics` | 98 (`97` published, `1` in review) |
| `documentation_examples` | 100 (`72` compiler-verified verbatim) |
| `documentation_exercises` | 127 |
| `topic_prerequisites` | 73 DAG edges (`0` cycles) |
| `topic_related_topics` | 126 edges |
| `topic_resources` | 223 edges |
| `topic_subject_mappings` | 248 edges (`64 / 64` CSE subjects mapped) |
