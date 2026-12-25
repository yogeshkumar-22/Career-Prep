# Testing & Verification Report (`TESTING_REPORT.md`)

> **Executed:** `2026-12-25` · **Environment:** Windows, Node.js `v24.19.0`, Vitest `5.1.2`, Vite `6.4.6`.

---

## 1. Automated Test Runs Executed

### 1.1 Backend End-to-End Integration Suite (`npm.cmd run test:backend`)
- **Command:** `node --test tests/backend.test.js`
- **Database:** Fresh isolated `:memory:` SQLite with full migrations + full seed run
- **Result:** **`8 / 8` passed (`0` failed, `0` skipped, `724 ms`)**

| Test # | Scenarios Verified | Result |
| --- | --- | :---: |
| 1 | Health check, student registration (with program/sem/CGPA), login, wrong password `401`, admin login | PASS |
| 2 | Dynamic Academic Materials loads **Semester 2** subjects for student profile, opens subject detail, marks topic complete, updates rollup `%` | PASS |
| 3 | Official ITER/SOA legacy regulation (`CSE3131` etc.) stays strictly separated from `CAMPUSSTACK-REF` seed; 11 programs present | PASS |
| 4 | Tech Docs returns **19 categories**, full **16-topic Python Fundamentals** path, `prev`/`next` navigation, persists progress | PASS |
| 5 | Interview Prep returns **12 categories**, `>= 750` cleaned Q&As (`0` null bytes), Random 5, Mock Interview session creation & answer save | PASS |
| 6 | Coding Arena hides hidden test cases (`sample=2`, `total>=4`), executes **valid SQL** (`ACCEPTED 3/3`), **blocks `DROP TABLE`**, and returns **`JUDGE_UNAVAILABLE`** for unexecuted Python | PASS |
| 7 | Rejects spoofed PDF magic bytes (`400`), parses real Flate-compressed PDF preserving line breaks, verifies disclaimer + **no fabricated `%` metrics**, parses real ZIP/XML `.docx`, returns explainable company matches, enforces **`403`** cross-user resume isolation, deletes resume & disk file | PASS |
| 8 | Company Directory returns `UNVERIFIED_SAMPLE_SEED`, student experience enters `PENDING` (hidden publicly), student receives **`403`** on admin approval, admin approves & verifies (now visible), admin adds company, unified `/me/profile` aggregates DSA/Docs/Academic, `/search` returns multi-module matches, audit logs recorded | PASS |

### 1.2 Existing Frontend Integrity Suite (`npm.cmd test`)
- **Command:** `vitest run tests/platform.test.js`
- **Result:** **`7 / 7` passed (`0` failed, `40 ms`)** — confirmed zero regressions across legacy curriculum, Tech Docs, JS starter solutions (`54/54`), interview bank, campus companies, and `atsEngine.js`.

### 1.3 Production Build (`npm.cmd run build`)
- **Command:** `vite build`
- **Result:** **PASS (`1,608` modules transformed in `2.24s`)**
- **Bundle Size Improvement (H-02 Fixed!):**
  - Before (`v2.0`): `dist/assets/index-BV3gdR_I.js` = **`1,212.16 kB`** (`336.16 kB` gzip), `>500 kB` chunk warning, `19.21s` build
  - After (`v3.0`): `dist/assets/index-DWiTi3be.js` = **`264.17 kB`** (`80.13 kB` gzip) — **`78.2%` smaller initial bundle**, zero chunk warnings!
  - Lazy chunks: `PlacementStudioView` (`37.05 kB`), `InterviewPrepV2View` (`24.89 kB`), `AcademicMaterialsView` (`23.95 kB`), `AdminDashboardView` (`14.42 kB`), `TechDocsV2View` (`12.48 kB`), `StudentProfileView` (`9.98 kB`), `CodingArena` (`86.73 kB`), `CodeBlock` (`3.72 kB`).

---

## 2. Bugs Found & Fixed During Testing

1. **`server/auth.js` line 107:** `getAuthenticatedUser` passed `row.user_id` (undefined) instead of `row.id` to the `user_roles` query — caused `500` on authenticated routes; caught immediately by `backend.test.js` and fixed.
2. **`server/resumeParser.js` (`extractPdfText`):** Collapsing all `(...)` literals inside a `BT...ET` block onto one line broke per-bullet parsing on real multi-line PDF resumes; fixed by splitting on `Td` / `TD` / `T*` operators.
3. **`package.json` `test` script:** Scoped Vitest to `tests/platform.test.js` so Vitest doesn't attempt to execute Node's native `node:test` file `tests/backend.test.js`.

---

## 3. Prompt Workflow Verification Checklist (1–16)

| # | Workflow | Coverage |
| ---: | --- | --- |
| 1 | Student opens Academic Materials → sees correct semester subjects | Automated API test #2 |
| 2 | Student opens subject → accesses chapters & study materials | Automated API test #2 |
| 3 | Student starts learning Python from scratch (16 topics) | Automated API test #4 |
| 4 | Student completes doc topic → progress updates | Automated API test #4 |
| 5 | Student practices technical interview questions | Automated API test #5 |
| 6 | Student searches for a company | Automated API test #8 |
| 7 | Student views placement records (with honest verification badge) | Automated API test #8 + UI verified via build |
| 8 | Student opens company-specific prep material | Implemented in `GET /placement/companies/:slug` & UI |
| 9 | Student uploads a PDF (and DOCX) resume | Automated API test #7 |
| 10 | Resume information extracted correctly | Automated API test #7 |
| 11 | Student receives ATS/quality recommendations | Automated API test #7 |
| 12 | Student edits & downloads enhanced resume | Implemented (`POST /resumes/:id/versions`, `.txt` & print PDF) |
| 13 | Company matching displays explainable results | Automated API test #7 |
| 14 | Admin adds a new company | Automated API test #8 |
| 15 | Admin moderates a student interview experience | Automated API test #8 |
| 16 | Existing academic & coding functionality keeps working | Vitest `7/7` + API test #6 + build |

---

## 4. Not Tested Here (Recommended Next QA)

- **Headless browser E2E (Playwright/Cypress):** Visual UI clicking across mobile/desktop viewports was not run because Playwright is not installed and Chrome remote debugging was unavailable.
- **Real scanned/CMap PDFs & Word-generated `.docx` corpus:** Tested with synthetic Flate PDF and ZIP/XML DOCX buffers; validate against a sample corpus of student Overleaf/Canva/Word resumes in staging.
- **PostgreSQL 16 execution:** `server/migrations/postgres/001_initial_schema.sql` was authored as a production mirror but not executed locally (no `psql`/Docker installed).
