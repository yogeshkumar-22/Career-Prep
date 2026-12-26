# Tech Docs Testing & Verification Report (`TECH_DOCS_TESTING_REPORT.md`)

**Date:** 2026-12-25
**Environment:** Windows PowerShell, Node.js `v24.19.0` (`node:sqlite`), Python `3.12`, MinGW `gcc`/`g++` `14.2.0`, JDK `21`, Vitest `v5.1.2`, Vite `v6.4.6`.

---

## 1. Automated Test Results

### A. Backend Full-Stack Integration Suite (`npm.cmd run test:backend`)
- **Result:** **`10 / 10 PASSED`**, `0` failed, duration **`5104.2162ms`**.
- Key Tech Docs tests executed:
  - **Test 4:** `GET /api/v1/tech-docs/categories` returns `21` categories (preserving all 19 original slugs), `>= 95` published topics, `>= 50` verified resources, `16`-topic Python Fundamentals path, prev/next links, and persisted progress.
  - **Test 9:** `dsa-arrays` returns structured 17-section content, `>= 2` multi-language examples, exercises, prerequisites, mapped CSE subjects, and external references; `GET /tech-docs/search?q=binary&difficulty=Beginner` resolves `dsa-searching`; `GET /academic/subjects/:id` returns `canonicalTechDocs`; `IN_REVIEW` draft (`be-graphql-vs-rest-draft`) returns **`404`** to students and **`200`** to admins.
  - **Test 10:** Student gets **`403`** on `/api/v1/admin/tech-docs/topics`; Admin creates a `DRAFT` topic; invalid jump `DRAFT → PUBLISHED` returns **`400`**; editing bumps `versionNumber` to `2` and records v1 in `content_versions`; valid chain `DRAFT → IN_REVIEW → APPROVED → PUBLISHED` makes it visible to students (`200`); external resource registers as `IN_REVIEW` and publishes on review; `POST /admin/tech-docs/discover` generates dynamic curriculum queries; `GET /admin/tech-docs/validation-report` confirms **`0`** missing licenses, **`0`** licensing issues, **`0`** prerequisite cycles, **`0`** broken problem links, and **`0`** orphaned topics.
  - **Tests 1–3, 5–8:** All existing Auth, Academic, Official Legacy separation, Interview Prep, Coding Arena (real SQLite SQL + honest Py/C++ judging), ATS Resume PDF/DOCX + owner isolation, and Placement Studio moderation checks continued passing.

### B. Frontend Unit Tests (`npm.cmd test`)
- **Result:** **`7 / 7 PASSED`**, `0` failed (`386ms` tests, `4.32s` total).

### C. Production Build (`npm.cmd run build`)
- **Result:** **Succeeded (`1609` modules transformed)** in `26.47s`.
- Key chunk sizes:
  - `dist/assets/index-BfCFM_T_.js`: `265.21 kB` (`80.32 kB` gzip)
  - `dist/assets/TechDocsV2View-rnDyQKKB.js`: `27.19 kB` (`6.46 kB` gzip)
  - `dist/assets/AdminDashboardView-Cdpzb7-e.js`: `29.41 kB` (`6.62 kB` gzip)
  - `dist/assets/AcademicMaterialsView-DnlFs1KN.js`: `25.34 kB` (`6.31 kB` gzip)
  - `dist/assets/index-BIMaymOc.css`: `46.73 kB` (`8.76 kB` gzip)

---

## 2. Offline Code Example Compilation & Execution Audit

Executed via [verify_doc_examples.mjs](file:///d:/Clg_placement_project/Career-Prep/scripts/verify_doc_examples.mjs) against `server/data/campusstack.sqlite`:
- **Total stored examples:** `100`
- **Verified verbatim (`is_verified_output = 1`):** **`72`** (`34` Python, `20` Node.js, `6` SQLite, `5` Java JDK 21, `4` C++ `g++`, `3` C `gcc`)
- **Conceptual / non-runnable (`CONCEPTUAL`):** `14`
- **Left `STATIC_REVIEW` (pre-existing legacy items only):** `14` (4 formatting/value mismatches incl. `lang-python-intermediate` `Counter` value `3` vs legacy text `2`, 1 MinGW `<bits/stdc++.h>` missing header, 3 schema-less SQL snippets, plus skipped placeholder examples)
- **Newly authored KB topics failing compilation or stdout:** **`0`**.

---

## 3. Live `robots.txt` & URL Verification

- `11` source `robots.txt` endpoints checked (`10` returned `200 OK`; `javatpoint.com` failed fetch; `tpointtech.com` returned `200 OK`).
- `57` candidate educational URLs probed via `HTTP HEAD`: **`56` returned `200 OK`** and were ingested; **`1` returned `404`** (`geeksforgeeks.org/cybersecurity-tutorial/`) and was excluded.

---

## 4. Database Quality Validation Audit (`validateTechDocsKnowledgeBase`)

- `duplicateTitleCount`: **`0`**
- `duplicateResourceUrlCount`: **`0`**
- `failedUrlCount`: **`0`**
- `uncheckedUrlCount`: **`0`**
- `missingLicenseTopicCount`: **`0`**
- `licensingIssueCount`: **`0`**
- `brokenInternalProblemLinks`: **`0`**
- `prerequisiteCycleCount`: **`0`**
- `orphanedTopicCount`: **`0`**
- `unmappedCseSubjectsCount`: **`0`** (`64 / 64` CSE subjects mapped)
- `topicsAwaitingStructuredContent`: **`0`** (`98 / 98` populated)
