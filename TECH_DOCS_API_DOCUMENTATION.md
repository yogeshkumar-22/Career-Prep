# Tech Docs API Documentation (`TECH_DOCS_API_DOCUMENTATION.md`)

**Base URL (Local Dev):** `http://localhost:4000` (proxied from Vite via `/api`)
**Auth:** HttpOnly session cookie or `Authorization: Bearer <token>`.
**Source Files:** [techDocsRoutes.js](file:///d:/Clg_placement_project/Career-Prep/server/routes/techDocsRoutes.js), [adminTechDocsRoutes.js](file:///d:/Clg_placement_project/Career-Prep/server/routes/adminTechDocsRoutes.js), [academicRoutes.js](file:///d:/Clg_placement_project/Career-Prep/server/routes/academicRoutes.js), [searchRoutes.js](file:///d:/Clg_placement_project/Career-Prep/server/routes/searchRoutes.js)

---

## 1. Student / Public Endpoints

### `GET /api/v1/tech-docs/categories`
Returns all `21` published technology categories, completion counts (if authenticated), `lastVisited`, and aggregate `totals` (`technologies`, `publishedTopics`, `verifiedResources`).

### `GET /api/v1/tech-docs/search`
Paginated full-text search across technologies, learning paths, chapters, topics, subtopics, and key concepts.
- **Query Params:** `q`, `tech` (slug or `all`), `difficulty` (`All` | `Beginner` | `Intermediate` | `Advanced`), `page` (default `1`), `limit` (`1..40`, default `20`).
- **Response:** `{ query, items: [...], pagination: { page, limit, total, totalPages } }`.
- Students only receive `workflow_status = 'PUBLISHED'` topics.

### `GET /api/v1/tech-docs/technologies/:slug`
Returns full nested hierarchy (`learningPaths → modules → chapters → topics`) for a technology with optional `?difficulty=Beginner|Intermediate|Advanced` filter and per-topic `isCompleted`.

### `GET /api/v1/tech-docs/topics/:slug`
Returns the full **17-section canonical documentation payload**:
- Metadata: `id`, `slug`, `title`, `level`, `estimatedMinutes`, `workflowStatus`, `versionNumber`, `originType`, `license`, `lastVerifiedAt`, `learningObjectives`, `prerequisitesSummary`.
- `structuredContent`: `introduction`, `definition`, `detailedExplanationMd`, `keyConcepts`, `syntaxNotes`, `realWorldApplications`, `advantages`, `disadvantages`, `commonMistakes`, `interviewQa`, `references`, `attributionNote`.
- `examples`: array of multi-language examples with `isVerifiedOutput` and `verificationMethod`.
- `exercises`: `KNOWLEDGE_CHECK` MCQs, `PRACTICE`, and `CODING_LINK`.
- Graph links: `prerequisites`, `relatedTopics`, `mappedSubjects`, `externalResources` (`APPROVED`/`PUBLISHED` only), `relatedProblems`.
- Navigation & state: `prevTopic`, `nextTopic`, `isCompleted`, `isBookmarked`.
- **Visibility Rule:** Non-`PUBLISHED` topics return **`HTTP 404`** to unauthenticated and student users.

### `GET /api/v1/tech-docs/subjects/:subjectId/mapping`
Returns canonical published Tech Docs (`canonicalDocs`) and verified external references (`externalResources`) mapped to an academic subject.

### `PUT /api/v1/tech-docs/topics/:slug/progress` 🔒 (Student Auth)
Body: `{ isCompleted: boolean }`. Upserts `documentation_progress`.

### `GET /api/v1/academic/subjects/:id` *(Enriched)*
Now includes `canonicalTechDocs` and `externalResources` resolved via `topic_subject_mappings`, enabling Academic Materials to reuse canonical Tech Docs without duplicating content.

---

## 2. Admin & Moderator CMS Endpoints

All endpoints require server-side RBAC. Students receive **`HTTP 403 Forbidden`**.

| Method & Path | Role | Purpose |
| --- | --- | --- |
| `GET /api/v1/admin/tech-docs/topics` | `admin`, `moderator` | List topics across all workflow statuses (`?status=&q=`) + chapter dropdowns |
| `POST /api/v1/admin/tech-docs/topics` | `admin` | Create new topic (`DRAFT` or `IN_REVIEW` only — never silently published!) + content + optional example + `content_reviews` entry |
| `PATCH /api/v1/admin/tech-docs/topics/:id` | `admin` | Edit topic; auto-snapshots previous version in `content_versions` and increments `version_number` |
| `POST /api/v1/admin/tech-docs/topics/:id/transition` | `admin`, `moderator` (`admin` for `PUBLISHED`) | Enforced workflow transition (`DRAFT -> IN_REVIEW -> APPROVED -> PUBLISHED` / `REJECTED` / `ARCHIVED`); logs `content_reviews` & `audit_logs` |
| `GET /api/v1/admin/tech-docs/topics/:id/versions` | `admin`, `moderator` | List version history snapshots for a topic |
| `POST /api/v1/admin/tech-docs/paths` | `admin` | Create learning path + initial module + initial chapter |
| `GET /api/v1/admin/tech-docs/resources` | `admin`, `moderator` | List external metadata resources (`?status=`) with source & license info |
| `POST /api/v1/admin/tech-docs/resources` | `admin`, `moderator` | Register outbound metadata link (`http/https` validated); starts in `IN_REVIEW` |
| `PATCH /api/v1/admin/tech-docs/resources/:id/review` | `admin`, `moderator` | Approve, publish, reject, or return external resource to `IN_REVIEW` |
| `GET /api/v1/admin/tech-docs/sources` | `admin`, `moderator` | Return `content_sources` & `content_licenses` registries |
| `POST /api/v1/admin/tech-docs/discover` | `admin` | Run `QUERY_GENERATION` (dynamic from DB) or `LINK_VERIFICATION` (polite `HEAD` checks); saves `discovery_runs` |
| `GET /api/v1/admin/tech-docs/discovery-runs` | `admin`, `moderator` | Recent discovery & audit job runs |
| `GET /api/v1/admin/tech-docs/validation-report` | `admin`, `moderator` | Runs live `validateTechDocsKnowledgeBase(db)` and logs run |

---

## 3. Workflow State Machine Enforcement

Allowed transitions enforced inside [adminTechDocsRoutes.js](file:///d:/Clg_placement_project/Career-Prep/server/routes/adminTechDocsRoutes.js):
- `DRAFT` → `IN_REVIEW`, `ARCHIVED`
- `IN_REVIEW` → `APPROVED`, `REJECTED`, `DRAFT`
- `APPROVED` → `PUBLISHED` *(admin only)*, `IN_REVIEW`, `REJECTED`, `ARCHIVED`
- `PUBLISHED` → `ARCHIVED`, `IN_REVIEW`
- `REJECTED` → `DRAFT`, `IN_REVIEW`
- `ARCHIVED` → `DRAFT`, `IN_REVIEW`

Direct jumps such as `DRAFT → PUBLISHED` return **`HTTP 400 INVALID_WORKFLOW_TRANSITION`**.
