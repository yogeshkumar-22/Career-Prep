# Career-Prep (CampusStack) — Project Documentation

> **Current Version:** `3.0.0` (Full-Stack Ecosystem) — *Previous `v2.0` baseline audit preserved below for historical traceability.*
> **v3.0 Update Summary (2026-12-25):** The project has been extended from a client-only SPA (`v2.0`, commit `fe05002`) into a unified full-stack ITER/SOA University learning, interview preparation, placement studio, and resume analysis ecosystem with a **Node.js 24 HTTP/REST backend (`server/`)**, **`node:sqlite` relational database (WAL + FK + migrations)**, **matching PostgreSQL 16+ production DDL**, **`scrypt` + `HttpOnly` cookie session authentication & RBAC**, **19 Tech Docs categories (including 16-topic Python Fundamentals path)**, **12 Interview categories + mock sessions**, **Placement Studio with moderated experiences**, **real PDF/DOCX resume upload + non-fabricating enhancer + explainable company matcher**, **unified student profile**, and **RBAC Admin Dashboard**.
> **Companion v3.0 Documentation:**
> - [SYSTEM_ARCHITECTURE.md](file:///d:/Clg_placement_project/Career-Prep/SYSTEM_ARCHITECTURE.md)
> - [DATABASE_ARCHITECTURE.md](file:///d:/Clg_placement_project/Career-Prep/DATABASE_ARCHITECTURE.md)
> - [DATABASE_ER_DIAGRAM.md](file:///d:/Clg_placement_project/Career-Prep/DATABASE_ER_DIAGRAM.md)
> - [API_DOCUMENTATION.md](file:///d:/Clg_placement_project/Career-Prep/API_DOCUMENTATION.md)
> - [MODULE_IMPLEMENTATION_REPORT.md](file:///d:/Clg_placement_project/Career-Prep/MODULE_IMPLEMENTATION_REPORT.md)
> - [TESTING_REPORT.md](file:///d:/Clg_placement_project/Career-Prep/TESTING_REPORT.md)
> - [DEPLOYMENT_GUIDE.md](file:///d:/Clg_placement_project/Career-Prep/DEPLOYMENT_GUIDE.md)
> - [CURRICULUM_SCRAPING_REPORT.md](file:///d:/Clg_placement_project/Career-Prep/CURRICULUM_SCRAPING_REPORT.md)
> - [CURRICULUM_DATA_SCHEMA.md](file:///d:/Clg_placement_project/Career-Prep/CURRICULUM_DATA_SCHEMA.md)
>
> ---
>
> **Historical v2.0 Baseline Snapshot (Pre-Extension Audit at `fe05002`):**
> **Document Scope:** Complete, read-only technical analysis of the existing repository as committed at `fe05002` on branch `main`.
> **Status Legend:** `Implemented` = working end-to-end in the current codebase · `Partially Implemented` = present with material gaps or heuristic/client-only approximations · `Not Implemented` = absent from the current codebase · `Proposed` = future recommendation only.
> **Important Baseline Finding:** Despite combining GeeksforGeeks-style study docs, LeetCode-style practice, and placement prep tools, the current codebase is a **pure client-side Single-Page Application (SPA)** built with React 19 + Vite 6 + Tailwind CSS v4. It has **no backend server, no database, no authentication/authorization, no admin dashboard, no real server-side code execution judge, and no environment variables**. All content is bundled as static ES modules (~1.10 MB), and all user progress is stored in browser `localStorage`.

---

## Table of Contents

1. [Project Overview](#1-project-overview)
2. [Technology Stack](#2-technology-stack)
3. [Complete Folder Structure](#3-complete-folder-structure)
4. [System Architecture](#4-system-architecture)
5. [Database Architecture](#5-database-architecture)
6. [Feature Documentation](#6-feature-documentation)
7. [API Documentation](#7-api-documentation)
8. [Authentication and Authorization](#8-authentication-and-authorization)
9. [Current Application Workflow](#9-current-application-workflow)
10. [Code Quality and Technical Audit](#10-code-quality-and-technical-audit)
11. [Existing Limitations](#11-existing-limitations)
12. [Recommendations](#12-recommendations)
13. [Future Architecture](#13-future-architecture)
14. [Phase 3 Verification Summary](#14-phase-3-verification-summary)

---

## 1. Project Overview

### 1.1 Project Purpose

**Career-Prep** (displayed in the UI as **CampusStack**, with legacy internal references to **thelabgen**) is an open-access, browser-based engineering learning and campus placement preparation portal. It unifies:

- **Academic study material** modeled on an 8-semester B.Tech curriculum across 11 SOA (Siksha 'O' Anusandhan) B.Tech 2026 branches.
- **Technical documentation** structured into Beginner, Intermediate, and Expert tiers across 13 languages, frameworks, and core CS topics.
- **Interview preparation & coding practice** combining an 807-question Q&A bank, a 14-PDF Google Drive study vault, and a 20-problem coding arena (12 DSA + 8 SQL).
- **Placement readiness tools** including a client-side ATS resume scorer/bullet rewriter, a company-fit matching engine, and a multi-year campus hiring archive covering 8 recruiters (2012–2025).

### 1.2 Target Audience

- **1st-year B.Tech students:** C programming, engineering math, digital logic, and foundational subjects.
- **2nd-year engineering students:** DSA, OOP, OS, and early coding OA preparation.
- **3rd-year & final-year engineering students:** DBMS/SQL, Computer Networks, System Design, interview Q&As, resume optimization, and recruiter-specific campus placement drives.
- **Branch scope:** Primarily computing branches (`CSE`, `CSIT`, `CSE-AIML`, `CSE-DS`, `CSE-CYS`, `CSE-IOT`), plus electronics and core engineering curricula (`ECE`, `EEE`, `EE`, `ME`, `CE`). Note: ATS matching and company vault filters currently cover only 6 legacy branch codes (`CSE`, `IT`, `ECE`, `EEE`, `MECH`, `CIVIL`).

### 1.3 Main Objectives

1. Eliminate fragmentation between semester exam notes, programming docs, interview Q&As, coding practice, and placement records.
2. Provide zero-friction, open-access study tools requiring no sign-up or backend hosting costs.
3. Cross-link semester chapters, technical docs, interview topics, coding problems, and campus company records to avoid content silos.
4. Persist individual student progress locally in the browser across sessions.

### 1.4 Existing Features Summary

| Feature / Module | Status | Implementation Type | Primary Source Files |
| --- | --- | --- | --- |
| Landing Home & Progress Summary | Implemented | Client-side React | [EdTechHome.jsx](file:///d:/Clg_placement_project/Career-Prep/src/components/edtech/EdTechHome.jsx) |
| Floating Glass Navbar & Mobile Drawer | Implemented | Client-side React | [EdTechNavbar.jsx](file:///d:/Clg_placement_project/Career-Prep/src/components/edtech/EdTechNavbar.jsx) |
| Semesters 1–8 Study Hub (11 B.Tech Branches) | Implemented | Static data + `localStorage` | [SemesterHub.jsx](file:///d:/Clg_placement_project/Career-Prep/src/components/edtech/SemesterHub.jsx), [curriculumData.js](file:///d:/Clg_placement_project/Career-Prep/src/data/curriculumData.js) |
| Chapter Completion & MCQ Checkpoint Quizzes | Partially Implemented | Completion persisted; quiz answers ephemeral | [SemesterHub.jsx](file:///d:/Clg_placement_project/Career-Prep/src/components/edtech/SemesterHub.jsx) |
| Tech Docs Hub (13 Docs × 3 Mastery Levels) | Implemented | Static data | [TechDocsHub.jsx](file:///d:/Clg_placement_project/Career-Prep/src/components/edtech/TechDocsHub.jsx), [docsAndInterviewData.js](file:///d:/Clg_placement_project/Career-Prep/src/data/docsAndInterviewData.js) |
| Interview Q&A Bank (807 Q&As) | Implemented (with PDF extraction noise) | Static data | [InterviewHub.jsx](file:///d:/Clg_placement_project/Career-Prep/src/components/edtech/InterviewHub.jsx), [driveQuestionsAll.js](file:///d:/Clg_placement_project/Career-Prep/src/data/driveQuestionsAll.js), [sqlInterviewData.js](file:///d:/Clg_placement_project/Career-Prep/src/data/sqlInterviewData.js) |
| Google Drive Study Vault (14 External PDF Links) | Implemented (external links only) | Static metadata links | [InterviewHub.jsx](file:///d:/Clg_placement_project/Career-Prep/src/components/edtech/InterviewHub.jsx), [driveResourcesData.js](file:///d:/Clg_placement_project/Career-Prep/src/data/driveResourcesData.js) |
| Coding Arena (12 DSA + 8 SQL Problems) | Partially Implemented | Real JS execution (Web Worker); **heuristic validation only** for SQL/Python/C++/Java | [CodingArena.jsx](file:///d:/Clg_placement_project/Career-Prep/src/components/placement/CodingArena.jsx), [codeRunnerWorker.js](file:///d:/Clg_placement_project/Career-Prep/src/utils/codeRunnerWorker.js) |
| ATS Resume Checker & Side-by-Side Bullet Fixer | Partially Implemented | Rule-based regex engine; `.docx` & compressed `.pdf` parsing incomplete | [AtsAndFitStudio.jsx](file:///d:/Clg_placement_project/Career-Prep/src/components/placement/AtsAndFitStudio.jsx), [atsEngine.js](file:///d:/Clg_placement_project/Career-Prep/src/utils/atsEngine.js) |
| Print-to-PDF Resume Export | Implemented | Browser `window.print()` + `@media print` sheet | [AtsAndFitStudio.jsx](file:///d:/Clg_placement_project/Career-Prep/src/components/placement/AtsAndFitStudio.jsx), [index.css](file:///d:/Clg_placement_project/Career-Prep/src/index.css) |
| Company-Fit Matching & Skill Radar | Implemented (branch mismatch bug) | Heuristic weighted scoring | [atsEngine.js](file:///d:/Clg_placement_project/Career-Prep/src/utils/atsEngine.js) |
| Multi-Year Campus Company Vault (2012–2025) | Implemented | Static data (8 companies, 23 visit snapshots) | [CampusCompanyVault.jsx](file:///d:/Clg_placement_project/Career-Prep/src/components/placement/CampusCompanyVault.jsx), [placementData.js](file:///d:/Clg_placement_project/Career-Prep/src/data/placementData.js) |
| Global Search Modal (`Ctrl+K` / `Cmd+K`) | Partially Implemented | Linear substring search; CSE-only curriculum index | [GlobalSearchModal.jsx](file:///d:/Clg_placement_project/Career-Prep/src/components/edtech/GlobalSearchModal.jsx) |
| Revision Bookmarks Drawer | Implemented | Client-side `localStorage` (omits `branchId`) | [BookmarksDrawer.jsx](file:///d:/Clg_placement_project/Career-Prep/src/components/edtech/BookmarksDrawer.jsx) |
| Dark / Light Theme Toggle | Implemented | CSS variables + `localStorage` | [App.jsx](file:///d:/Clg_placement_project/Career-Prep/src/App.jsx), [index.css](file:///d:/Clg_placement_project/Career-Prep/src/index.css) |
| URL Query-Parameter Deep Linking | Partially Implemented | `history.pushState` / `popstate`; incomplete hub sync | [urlSync.js](file:///d:/Clg_placement_project/Career-Prep/src/utils/urlSync.js), [App.jsx](file:///d:/Clg_placement_project/Career-Prep/src/App.jsx) |
| User Auth / Accounts / Profiles | Not Implemented | — | — |
| Backend REST/GraphQL API | Not Implemented | — | — |
| Persistent Database | Not Implemented | — | — |
| Admin Dashboard / Content CMS | Not Implemented | — | — |
| Server-Side Code Execution Judge | Not Implemented | — | — |
| Submission History / Analytics / Leaderboards | Not Implemented | — | — |

### 1.5 Overall Application Workflow

A student opens the deployed SPA and lands directly on `EdTechHome` with zero login barrier. From there, navigation switches client-side among four lazily referenced portals (`semesters`, `docs`, `interview`, `placement`), synchronized partially with URL query parameters (`?portal=...`). All content is read directly from imported JS modules in memory, JavaScript coding solutions run in a temporary Blob-URL Web Worker with a 2,000 ms timeout, ATS analysis executes synchronously on the client, and bookmarks, completed chapter IDs, solved problem IDs, theme, and editor code drafts persist in `localStorage`.

---

## 2. Technology Stack

All versions below are verified directly from [package.json](file:///d:/Clg_placement_project/Career-Prep/package.json) and `package-lock.json`.

### 2.1 Frontend Technologies

| Category | Technology | Declared Range | Locked Version | Role |
| --- | --- | --- | --- | --- |
| UI Library | `react` | `^19.0.0` | `19.3.1` | Component rendering, hooks, `React.lazy` / `Suspense` |
| DOM Renderer | `react-dom` | `^19.0.0` | `19.3.1` | Client root mounting (`createRoot`) |
| Build Tool / Bundler | `vite` | `^6.2.0` | `6.4.6` | Dev server, HMR, ESM production bundling |
| React Vite Plugin | `@vitejs/plugin-react` | `^4.3.4` | `4.7.0` | JSX transform and React Fast Refresh |
| CSS Framework | `tailwindcss` | `^4.0.9` | `4.3.5` | Utility-first styling with CSS custom properties |
| Tailwind Vite Plugin | `@tailwindcss/vite` | `^4.0.9` | `4.3.5` | Native Tailwind v4 Vite integration |
| Icon Library | `lucide-react` | `^0.475.0` | `0.475.0` | Vector UI icons across all portals |
| Typography | `OpenMono` (self-hosted WOFF2) + `Inter` (Google Fonts) | — | — | Code/labels (`--font-mono`) and body/headings (`--font-sans`) |
| Language | JavaScript (ESM, JSX) | `"type": "module"` | — | No TypeScript (`tsconfig.json` absent) |

### 2.2 Backend Technologies

- **None implemented.** There is no Node/Express, Fastify, Next.js API route, Django, FastAPI, Spring Boot, or serverless function directory (`api/`, `server/`, `backend/` do not exist).

### 2.3 Database & Storage

- **No DBMS or ORM.** No PostgreSQL, MySQL, MongoDB, SQLite, Prisma, Drizzle, Mongoose, Supabase, or Firebase dependencies exist.
- **Actual persistence mechanisms:**
  - Static in-bundle JavaScript modules under `src/data/` (`1,127,407` bytes / `1,101.0 KB` total).
  - Browser `window.localStorage` for client-side state (`campusstack-theme`, `campusstack-chapters`, `campusstack-bookmarks`, `thelabgen-solved-problems`, and `arena-code-<problemId>-<lang>`).

### 2.4 Authentication

- **None implemented.** No Auth0, Clerk, Firebase Auth, NextAuth, Passport, OAuth, JWT signing, bcrypt, or session middleware is present.

### 2.5 APIs and External Integrations

- **Google Fonts (`fonts.googleapis.com`, `fonts.gstatic.com`):** Loads `Inter` weights 400, 500, 600, 700 in [index.html](file:///d:/Clg_placement_project/Career-Prep/index.html#L24-L29).
- **Google Drive (`drive.google.com`):** Outbound static hyperlinks to 1 folder and 14 external PDF study guides in [driveResourcesData.js](file:///d:/Clg_placement_project/Career-Prep/src/data/driveResourcesData.js). No Google Drive API SDK or OAuth integration is used.
- **Browser Web APIs:** `Worker`, `Blob`, `URL.createObjectURL`, `localStorage`, `history.pushState`/`replaceState`/`popstate`, `navigator.clipboard.writeText`, `window.print()`, `File.text()`, `File.arrayBuffer()`, `TextDecoder`.
- **No third-party runtime REST APIs, webhooks, analytics, error-tracking SDKs, email services, or payment SDKs.**
- **Note on scraped reference URL:** `https://www.javatpoint.com` appears inside an auto-extracted PDF answer string in [driveQuestionsAll.js](file:///d:/Clg_placement_project/Career-Prep/src/data/driveQuestionsAll.js#L795) (data artifact, not an integration).

### 2.6 Deployment Technologies

- **Vercel Static SPA Hosting** configured in [vercel.json](file:///d:/Clg_placement_project/Career-Prep/vercel.json):
  - `framework`: `"vite"`
  - `buildCommand`: `"npm run build"`
  - `outputDirectory`: `"dist"`
  - Immutable caching header (`public, max-age=31536000, immutable`) on `/fonts/(.*)`
  - SPA fallback rewrite: `/(.*)` -> `/index.html`
- Git remote: `https://github.com/yogeshkumar-22/Career-Prep.git` (branch `main`).
- **Absent:** Dockerfile, `docker-compose.yml`, GitHub Actions / CI workflows, Terraform/IaC, staging environment config.

### 2.7 Testing & Other Dependencies

- **Test runner:** `vitest` (`^5.1.2`, locked `5.1.2`) invoked via `npm test` (`vitest run`).
- **Absent tooling:** No ESLint, Prettier, TypeScript, Playwright/Cypress, React Testing Library, Husky, or bundle analyzer.
- **Note on local workspace state:** Neither `node_modules/` nor `dist/` exists in the inspected checkout (dependencies must be installed to run `vite build` or `vitest run`).

### 2.8 Configuration & Environment Variables

- **Environment variables:** None exist (no `.env`, `.env.example`, `import.meta.env`, or `process.env` references anywhere in `src/`). `.gitignore` ignores `.env`, `.env.*`, `*.local`, `.vercel`, `node_modules`, `dist`, and `dist-ssr` (with duplicate `.vercel` and `.env*` lines at lines 9–10).
- **Secrets audit:** Zero hardcoded API keys, tokens, or passwords detected in source files.

---

## 3. Complete Folder Structure

Every tracked file in the repository (excluding `.git/` internals):

```text
Career-Prep/
├── .gitignore                              # Git ignore rules (11 lines; contains duplicate .vercel/.env* entries)
├── index.html                              # SPA HTML shell, OpenMono preloads, Inter Google Font link (36 lines)
├── package.json                            # Manifest ("thelabgen-ai-cloud" v2.0.0), scripts & deps (24 lines)
├── package-lock.json                       # Locked npm dependency graph (2,781 lines / 93,359 bytes)
├── README.md                               # Outdated v1 documentation describing "University Placement OS" (39 lines)
├── vercel.json                             # Vercel static build config, font Cache-Control, SPA rewrite (23 lines)
├── vite.config.js                          # Vite config with React & Tailwind CSS v4 plugins (7 lines)
├── public/
│   └── fonts/
│       ├── openmono-regular-latin.woff2    # Self-hosted OpenMono Regular (29,724 bytes)
│       ├── openmono-bold-latin.woff2       # Self-hosted OpenMono Bold (29,316 bytes)
│       └── openmono-italic-latin.woff2     # Self-hosted OpenMono Italic (33,168 bytes)
├── src/
│   ├── main.jsx                            # ReactDOM.createRoot mount with StrictMode (11 lines)
│   ├── index.css                           # @font-face, Tailwind v4 @theme, light/dark CSS tokens, @media print (184 lines)
│   ├── App.jsx                             # Root state orchestrator, lazy portals, localStorage, URL & keyboard sync (493 lines)
│   ├── components/
│   │   ├── edtech/
│   │   │   ├── EdTechNavbar.jsx            # Floating pill glass sticky navbar + mobile drawer (158 lines)
│   │   │   ├── EdTechHome.jsx              # Landing hero, progress banner, year/docs/placement cards (342 lines)
│   │   │   ├── EdTechFooter.jsx            # 4-column footer with portal shortcuts & theme switcher (135 lines)
│   │   │   ├── GlobalSearchModal.jsx       # Ctrl+K modal indexing chapters, docs, Q&As, problems, companies (190 lines)
│   │   │   ├── BookmarksDrawer.jsx         # Slide-over revision bookmarks drawer (94 lines)
│   │   │   ├── SemesterHub.jsx             # 11-branch selector, Sem 1-8 bar, 3-col reader + MCQ quizzes (469 lines)
│   │   │   ├── TechDocsHub.jsx             # 13 tech docs, Beginner/Intermediate/Expert switcher, Drive PDFs (321 lines)
│   │   │   └── InterviewHub.jsx            # Sub-tabs: Coding Arena, 807 Q&A Bank, 14-PDF Drive Vault (384 lines)
│   │   └── placement/
│   │       ├── AtsAndFitStudio.jsx         # Resume upload/editor, ATS rubric, bullet diff, SWOT, company fit, PDF print (699 lines)
│   │       ├── CampusCompanyVault.jsx      # 8-company directory & 2012-2025 year-by-year placement archive (332 lines)
│   │       └── CodingArena.jsx             # 3-pane coding workspace (list, statement, editor + test runner) (679 lines)
│   ├── data/                               # Static ES modules totaling 1,127,407 bytes (1,101.0 KB)
│   │   ├── curriculumData.js               # SOA_BRANCHES (11), CSE_SPECIALIZATIONS, getSemestersForBranch() (153 lines / 11.1 KB)
│   │   ├── curriculumSem1to4.js            # CSE Semesters 1-4: 24 subjects, 26 chapters (952 lines / 37.0 KB)
│   │   ├── curriculumSem5to8.js            # CSE Semesters 5-8: 24 subjects, 28 chapters (1,020 lines / 42.6 KB)
│   │   ├── curriculumCoreBranches.js       # Sem 3-8 subjects for ECE, EEE, EE, ME, CE (640 lines / 103.4 KB)
│   │   ├── docsAndInterviewData.js         # TECH_DOCS_DATA (13) + merged INTERVIEW_QUESTIONS_BANK (807) (882 lines / 41.7 KB)
│   │   ├── sqlInterviewData.js             # 100 curated SQL interview Q&As (1,004 lines / 52.3 KB)
│   │   ├── driveQuestionsAll.js            # 697 PDF-extracted Q&As across 9 topics (10,459 lines / 694.3 KB)
│   │   ├── driveResourcesData.js           # Drive folder + 14 PDFs + unused DRIVE_INTERVIEW_QUESTIONS (38 Qs) (579 lines / 33.6 KB)
│   │   ├── placementData.js                # PLATFORM_BRAND (unused), SAMPLE_RESUMES (3), CAMPUS_COMPANIES (8), CODING_PROBLEMS (20) (1,229 lines / 60.8 KB)
│   │   └── sqlCodingProblems.js            # 8 SQL coding challenges merged into CODING_PROBLEMS (422 lines / 24.2 KB)
│   └── utils/
│       ├── atsEngine.js                    # Bullet rewriter, ATS scorer, skill radar, fit matcher, file parser (374 lines)
│       ├── codeRunnerWorker.js             # Blob-URL Web Worker sandbox for JS execution with timeout (71 lines)
│       └── urlSync.js                      # Query-param router (readRouteFromUrl / writeRouteToUrl) (63 lines)
└── tests/
    └── platform.test.js                    # 7 Vitest unit tests for data integrity & atsEngine (104 lines)
```

### Notable Git History (Context of Evolution)

Recent commit history (11 commits total on `main`) explains legacy names and architectural shifts:
1. `16896df` — Initial "University Placement OS" (`thelabgen`) + Vercel config.
2. `402caee` — Neo-Brutalist redesign.
3. `608db77` — Rebrand to **CampusStack** with Semesters 1–8, Tech Docs, Interview Bank, and GeeksforGeeks-inspired UI.
4. `d5226e5` — Expanded Semesters 1–8 to 6 subjects each (48 total).
5. `41d2dc4` — Added Web Worker sandbox, URL sync, `React.lazy`, ATS Print-to-PDF, and Vitest.
6. `58a903a` / `7e1f0a2` — Removed `OPEN ACCESS` navbar badge, Home tab, XP points, and streak gamification.
7. `5ab75ba` — Added all 11 SOA B.Tech 2026 branches.
8. `1f68401` — Added 100 SQL Q&As, 8 SQL coding problems, extra DBMS chapters, and Drive Study Vault.
9. `02cabb6` — Extracted and merged 697 Q&As from Placement Drive PDFs (807 total).
10. `fe05002` — Applied Floating Glass Pill styling to `EdTechNavbar`.

---

## 4. System Architecture

### 4.1 Architectural Pattern

CampusStack uses a **Single-Page, Local-First, Static-Data Architecture**:

- **Presentation & State Layer:** `App.jsx` owns all cross-portal state (`activePortal`, `semState`, `docId`, `interviewSubTab`, `placementSubTab`, `completedChapterIds`, `bookmarks`, `solvedProblemIds`, `resumeText`, `cgpa`, `branch`, `acceptedLineIds`, `vaultCompanyId`, `arenaCompanyFilter`, `arenaProblemId`, `theme`). There is no React Context, Redux, or Zustand store; state flows down via props and up via callbacks.
- **Code Splitting (Partially Defeated):** `App.jsx` declares `React.lazy()` imports for `SemesterHub`, `TechDocsHub`, `InterviewHub`, `AtsAndFitStudio`, and `CampusCompanyVault`. However, `GlobalSearchModal` and `EdTechHome` (both eagerly imported by `App.jsx`), plus `atsEngine.js`, **statically import all data modules**, pulling virtually the entire ~1.10 MB `src/data/` graph into the initial bundle.
- **Domain/Utility Layer:** Pure client-side modules handle ATS scoring/file parsing (`atsEngine.js`), isolated JavaScript test execution (`codeRunnerWorker.js`), and URL query-parameter sync (`urlSync.js`).
- **Persistence Layer:** Read/write directly to browser `localStorage` via React `useEffect` hooks in `App.jsx` and event handlers in `CodingArena.jsx`.
- **Execution Isolation:** User JavaScript submissions execute inside a transient Blob-URL Web Worker (`new Worker(blobUrl)`) terminated after completion or after a 2,000 ms timeout. SQL, Python, C++, and Java are **not** executed or compiled; they pass through lightweight client-side string checks.
- **Network Boundary:** After the browser downloads the static bundle from Vercel CDN, the only outbound requests are Google Fonts (`Inter`) and user-initiated external clicks to Google Drive PDFs.

### 4.2 Architecture Diagram

```mermaid
flowchart TB
    subgraph Browser["Student Browser (Client Runtime)"]
        direction TB
        Main["main.jsx -> App.jsx (Root State & Routing)"]
        Nav["EdTechNavbar / EdTechFooter"]
        Home["EdTechHome (Eager)"]
        Search["GlobalSearchModal (Eager - Ctrl+K)"]
        BM["BookmarksDrawer (Eager)"]

        subgraph LazyPortals["Lazy-Loaded Portal Components (React.lazy + Suspense)"]
            Sem["SemesterHub (11 Branches x 8 Sems)"]
            Docs["TechDocsHub (13 Docs x 3 Levels)"]
            Int["InterviewHub (Q&A + Drive Vault + Arena)"]
            Arena["CodingArena (12 DSA + 8 SQL)"]
            ATS["AtsAndFitStudio (Score, Diff, SWOT, Fit, Print)"]
            Vault["CampusCompanyVault (8 Companies, 2012-2025)"]
        end

        subgraph Utils["Client Utilities"]
            AtsEng["atsEngine.js (Regex ATS + Fit + File Reader)"]
            UrlSync["urlSync.js (URL Query Params / History API)"]
            WorkerMgr["codeRunnerWorker.js (Blob Web Worker, 2s Timeout)"]
        end

        Worker["Ephemeral Web Worker (JS new Function Sandbox)"]

        subgraph StaticData["Static ES Module Data Layer (~1.10 MB bundled)"]
            Curr["curriculumData + Sem1to4 + Sem5to8 + CoreBranches"]
            DocsData["docsAndInterviewData + sqlInterviewData + driveQuestionsAll"]
            DriveRes["driveResourcesData (14 PDF Links)"]
            PlaceData["placementData + sqlCodingProblems"]
        end

        LS[("window.localStorage (Theme, Chapters, Bookmarks, Solved, Code Drafts)")]
        FileIn["Local Resume File (.txt, .md, .pdf, .doc/.docx)"]
        Print["Browser Print-to-PDF (@media print)"]
    end

    subgraph External["External Static Origins (No Backend API)"]
        Vercel["Vercel CDN (Static Dist + SPA Rewrite)"]
        GFonts["Google Fonts (Inter CSS/WOFF2)"]
        GDrive["Google Drive (External PDF Links)"]
    end

    Vercel -->|"Serves HTML/JS/CSS/OpenMono"| Main
    Main -->|"Loads stylesheet"| GFonts
    Main --- Nav
    Main --- Home
    Main --- Search
    Main --- BM
    Main --> LazyPortals
    Int --> Arena

    Main <--> UrlSync
    Main <--> LS
    Arena <--> LS
    Main --> AtsEng
    AtsEng --> PlaceData
    ATS --> FileIn
    ATS --> Print
    Arena --> WorkerMgr
    WorkerMgr -->|"postMessage / terminate"| Worker

    Home --> StaticData
    Search --> Curr
    Search --> DocsData
    Search --> PlaceData
    Sem --> Curr
    Docs --> DocsData
    Docs --> DriveRes
    Int --> DocsData
    Int --> DriveRes
    Arena --> PlaceData
    Vault --> PlaceData
    Docs -->|"External anchor"| GDrive
    Int -->|"External anchor"| GDrive
```

### 4.3 Communication Flow Summary

- **Frontend ↔ Backend:** None (no backend exists).
- **Frontend ↔ Database:** None (static JS imports + `localStorage`).
- **Component ↔ Component:** Parent-owned state in `App.jsx` passed down as props; cross-module deep navigation goes through `handleDeepNavigate(target)` in [App.jsx](file:///d:/Clg_placement_project/Career-Prep/src/App.jsx#L230-L273).
- **CodingArena ↔ Sandbox:** Async `Promise` wrapper around `Worker.postMessage` / `onmessage` / `onerror` with `setTimeout(2000)` termination in [codeRunnerWorker.js](file:///d:/Clg_placement_project/Career-Prep/src/utils/codeRunnerWorker.js).
- **AtsAndFitStudio ↔ Browser:** Local file bytes read via `File.text()` / `File.arrayBuffer()`, processed in-memory by `extractTextFromUploadedFile()`, analyzed reactively via `useMemo` in `App.jsx`.

---

## 5. Database Architecture

> **Critical Clarification:** This project currently has **NO database** (no SQL tables, no NoSQL collections, no migrations, no ORM models, no foreign-key constraints enforced by a DBMS, and no database indexes).
> Below is the complete documentation of the **actual data persistence layer**: (A) Static in-memory ES module datasets acting as read-only "tables", and (B) Browser `localStorage` keys acting as per-device client state.

### 5.1 Logical Entity-Relationship Diagram (Static Modules + `localStorage`)

Relationships below are **logical references verified in code** (string IDs/topic names matched via `.find()` / `.includes()` / `.filter()`), not DBMS-enforced foreign keys.

```mermaid
erDiagram
    SOA_BRANCH ||--o{ BRANCH_SEMESTER : "resolves via getSemestersForBranch"
    BRANCH_SEMESTER ||--|{ SUBJECT : contains
    SUBJECT ||--|{ CHAPTER : contains
    CHAPTER ||--|{ QUIZ_QUESTION : embeds
    CHAPTER }o..o| TECH_DOC : "linkedDocId"
    CHAPTER }o..o| CODING_PROBLEM : "linkedProblemId"
    CHAPTER }o..o{ INTERVIEW_QUESTION : "linkedInterviewTopic"

    TECH_DOC ||--|{ DOC_LEVEL : "levels (Beginner/Intermediate/Expert)"
    DRIVE_FOLDER ||--|{ DRIVE_RESOURCE : contains
    DRIVE_RESOURCE }o..o| TECH_DOC : "linkedDocId"
    DRIVE_RESOURCE }o..o{ INTERVIEW_QUESTION : "linkedInterviewTopic"

    CAMPUS_COMPANY ||--|{ VISIT_YEAR : visitHistory
    VISIT_YEAR ||--|{ VAULT_QUESTION : questions
    VAULT_QUESTION }o..o| CODING_PROBLEM : "linkedProblemId"
    CODING_PROBLEM ||--|{ TEST_CASE : testCases
    CODING_PROBLEM }o..o{ CAMPUS_COMPANY : "companies[]"

    LOCAL_STORAGE_STATE }o..o{ CHAPTER : "completedChapterIds[]"
    LOCAL_STORAGE_STATE }o..o{ CODING_PROBLEM : "solvedProblemIds[]"
    LOCAL_STORAGE_STATE }o..o{ BOOKMARK : "bookmarks[]"
    LOCAL_STORAGE_STATE }o..o{ CODE_DRAFT : "arena-code-<problemId>-<lang>"

    SOA_BRANCH {
        string id PK "CSE, CSIT, CSE-AIML, ECE, etc."
        string code
        string name
        string group "Computing | Electronics | Core Engg"
    }
    BRANCH_SEMESTER {
        string id "sem-1 .. sem-8"
        number year "1 .. 4"
        number semNumber "1 .. 8"
        string title
        string badge
        string summary
    }
    SUBJECT {
        string id PK "239 unique IDs across 528 slots"
        string code "e.g. CS101, EC201"
        string name
        number credits
    }
    CHAPTER {
        string id PK "233 unique IDs"
        string number
        string title
        string readTime
        string_array keyTakeaways
        string_array notes
        string codeTitle
        string code
        string output
        string_array vivaQuestions
        string linkedDocId FK "optional"
        string linkedProblemId FK "optional"
        string linkedInterviewTopic "optional"
    }
    QUIZ_QUESTION {
        string q
        string_array options
        number answerIndex "0-based index"
    }
    TECH_DOC {
        string id PK "13 entries"
        string category
        string name
        string badge
        string summary
    }
    DOC_LEVEL {
        string level "Beginner | Intermediate | Expert"
        string title
        string overview
        string_array points
        string code
        string output
        string pitfall
    }
    INTERVIEW_QUESTION {
        string id PK "807 entries"
        string topic "12 topics"
        string difficulty "Core | Medium | Hard"
        string_array companies
        string source "optional (drive Qs only)"
        string question
        string shortAnswer
        string followUp
    }
    DRIVE_FOLDER {
        string id PK
        string name
        string url
        number fileCount
    }
    DRIVE_RESOURCE {
        string id PK "14 PDFs"
        string title
        string fileName
        string size
        string category
        string url
        string summary
        string_array keyTopics
        string linkedDocId FK
        string linkedInterviewTopic
    }
    CAMPUS_COMPANY {
        string id PK "8 entries"
        string name
        string shortCode
        string tier
        number firstVisitedYear
        number totalAlumniHired
        number latestCtcLpa
        number latestBaseLpa
        number cgpaBar
        string_array allowedBranches "6 legacy codes"
        string idealProfile
        object skillWeights "dsa, backend, coreCs, systemDesign, projects"
        string_array mustHaveKeywords
    }
    VISIT_YEAR {
        number year "2012 .. 2025 (23 total)"
        string_array roles
        string ctcBreakdown
        string internStipend
        number cgpaCutoff
        number hiredCount
        string_array rounds
    }
    VAULT_QUESTION {
        string round
        string q
        string topic
        string linkedProblemId FK "optional"
    }
    CODING_PROBLEM {
        string id PK "20 entries (12 DSA + 8 SQL)"
        string number "01 .. 20"
        string title
        string difficulty "Easy | Medium | Hard"
        number levelGate "1 | 2 | 3 (unused for locking)"
        boolean isSql "optional"
        string topic
        string_array companies FK
        string_array askedTags
        string timeTarget
        string spaceTarget
        string description
        object_array examples
        string_array constraints
        string_array hints
        string_array sqlChecks "optional (SQL only)"
        string fnName "solve"
        object starterCode "js, py, cpp, java (+ sql)"
    }
    TEST_CASE {
        array args
        any expected
    }
    LOCAL_STORAGE_STATE {
        string campusstack_theme "light | dark"
        string_array campusstack_chapters "chapter IDs"
        string_array thelabgen_solved_problems "default: ['two-sum-ledger']"
    }
    BOOKMARK {
        string id PK "chapter:<id> | doc:<id>:<lvl> | iq:<id>"
        string title
        string meta
        string portal
        string semId "optional"
        string subjectId "optional"
        string chapterId "optional"
        string docId "optional"
        string subTab "optional"
        string topic "optional"
    }
    CODE_DRAFT {
        string key PK "arena-code-<problemId>-<lang>"
        string sourceCode
    }
```

### 5.2 Static Data Modules Inventory & Record Counts

All counts verified directly by loading the actual ES modules:

| Module File | Exported Symbols | Record Count | Size | Key Notes |
| --- | --- | --- | --- | --- |
| [curriculumSem1to4.js](file:///d:/Clg_placement_project/Career-Prep/src/data/curriculumSem1to4.js) | `SEMESTERS_1_TO_4` | 4 semesters, 24 subjects, 26 chapters | 37.0 KB | CSE Sem 1–4; Sem 1–2 reused across all 11 branches |
| [curriculumSem5to8.js](file:///d:/Clg_placement_project/Career-Prep/src/data/curriculumSem5to8.js) | `SEMESTERS_5_TO_8` | 4 semesters, 24 subjects, 28 chapters | 42.6 KB | Sem 5 DBMS expanded to 5 chapters |
| [curriculumCoreBranches.js](file:///d:/Clg_placement_project/Career-Prep/src/data/curriculumCoreBranches.js) | `CORE_BRANCH_SEMESTERS_3_TO_8`, `CORE_BRANCHES_DATA` | 5 branches (`ECE`, `EEE`, `EE`, `ME`, `CE`) × 6 sems × 6 subjects = 180 unique subjects/chapters | 103.4 KB | 1 chapter per subject |
| [curriculumData.js](file:///d:/Clg_placement_project/Career-Prep/src/data/curriculumData.js) | `SEMESTERS_DATA`, `SOA_BRANCHES`, `getSemestersForBranch` | 11 branches; 528 total subject slots (239 unique subject IDs, 233 unique chapter IDs) | 11.1 KB | `CSE_SPECIALIZATIONS` overrides 11 subjects across `CSIT`, `CSE-AIML`, `CSE-DS`, `CSE-CYS`, `CSE-IOT`; **324 non-CSE chapter slots intentionally reuse CSE chapter IDs** |
| [docsAndInterviewData.js](file:///d:/Clg_placement_project/Career-Prep/src/data/docsAndInterviewData.js) | `TECH_DOCS_DATA`, `INTERVIEW_QUESTIONS_BANK` | 13 tech docs (39 mastery levels); 807 merged interview Q&As (10 inline core + 100 SQL + 697 Drive PDF) | 41.7 KB | Categories: Programming Languages (8), Technologies & Stacks (3), Core CS & Systems (1), Data & Analytics (1) |
| [sqlInterviewData.js](file:///d:/Clg_placement_project/Career-Prep/src/data/sqlInterviewData.js) | `SQL_INTERVIEW_QUESTIONS` | 100 SQL Q&As | 52.3 KB | All `difficulty: 'Core'` |
| [driveQuestionsAll.js](file:///d:/Clg_placement_project/Career-Prep/src/data/driveQuestionsAll.js) | `DRIVE_ALL_QUESTIONS` | 697 Q&As across 10 source PDFs | 694.3 KB | Contains 280 `\u0000` escaped null bytes, 4 noise hits, 3 truncated answers |
| [driveResourcesData.js](file:///d:/Clg_placement_project/Career-Prep/src/data/driveResourcesData.js) | `PLACEMENT_DRIVE_FOLDER`, `PLACEMENT_DRIVE_RESOURCES`, `DRIVE_INTERVIEW_QUESTIONS` | 1 folder, 14 PDFs; **38 unused Q&As** | 33.6 KB | `DRIVE_INTERVIEW_QUESTIONS` is never imported anywhere |
| [placementData.js](file:///d:/Clg_placement_project/Career-Prep/src/data/placementData.js) | `PLATFORM_BRAND` (unused), `SAMPLE_RESUMES`, `CAMPUS_COMPANIES`, `CODING_PROBLEMS` | 3 sample resumes, 8 companies (23 visits, 41 Qs), 20 coding problems (12 DSA + 8 SQL merged) | 60.8 KB | `PLATFORM_BRAND = 'thelabgen'` |
| [sqlCodingProblems.js](file:///d:/Clg_placement_project/Career-Prep/src/data/sqlCodingProblems.js) | `SQL_CODING_PROBLEMS` | 8 SQL coding challenges (`#13`–`#20`) | 24.2 KB | 5 of 8 SQL problems have only **1 test case** |

### 5.3 Referential Integrity Verification (Static Links)

Automated verification against the loaded ES modules showed:
- **Zero broken IDs** for `linkedDocId`, `linkedProblemId`, `linkedInterviewTopic` in `SEMESTERS_DATA`, `CAMPUS_COMPANIES`, and `PLACEMENT_DRIVE_RESOURCES`.
- **Zero duplicate primary IDs** in `TECH_DOCS_DATA`, `INTERVIEW_QUESTIONS_BANK`, `CODING_PROBLEMS`, or CSE `SEMESTERS_DATA` chapters.
- **Mismatched branch domain values:** `CAMPUS_COMPANIES.allowedBranches` uses `['CSE', 'IT', 'ECE', 'EEE', 'MECH', 'CIVIL']`, while `SOA_BRANCHES` uses `['CSE', 'CSIT', 'CSE-AIML', 'CSE-DS', 'CSE-CYS', 'CSE-IOT', 'ECE', 'EEE', 'EE', 'ME', 'CE']` — **3 codes (`IT`, `MECH`, `CIVIL`) do not exist in `SOA_BRANCHES`**, and **8 SOA codes do not exist in `CAMPUS_COMPANIES` or `AtsAndFitStudio`**.
- **Duplicate content (non-ID):** 17 duplicate normalized question texts exist inside `INTERVIEW_QUESTIONS_BANK` due to merging 10 inline + 100 SQL + 697 Drive PDF Q&As without deduplication.
- **Interview Q&A topic skew:** `Java` (268), `Data Science` (137), `SQL` (100), `DSA` (61), `DBMS` (53), `Python` (49), `CN` (47), `OS` (43), `OOP` (38), `HR / Behavioral` (9), `System Design` (1), `Web Dev` (1). Difficulty skew: `Core` (523), `Medium` (276), `Hard` (8).

### 5.4 Client-Side `localStorage` Schema

| Key | Value Format | Default When Empty | Owner File | Error Handling |
| --- | --- | --- | --- | --- |
| `campusstack-theme` | Raw string (`'light'` \| `'dark'`) | `'light'` | [App.jsx](file:///d:/Clg_placement_project/Career-Prep/src/App.jsx#L36-L41) | No `try/catch` on `getItem` or `setItem` |
| `campusstack-chapters` | JSON array of chapter ID strings | `[]` | [App.jsx](file:///d:/Clg_placement_project/Career-Prep/src/App.jsx#L63-L70) | `try/catch` on read only; none on write |
| `campusstack-bookmarks` | JSON array of bookmark objects | `[]` | [App.jsx](file:///d:/Clg_placement_project/Career-Prep/src/App.jsx#L72-L79) | `try/catch` on read only; none on write |
| `thelabgen-solved-problems` | JSON array of problem ID strings | `['two-sum-ledger']` (pre-seeded!) | [App.jsx](file:///d:/Clg_placement_project/Career-Prep/src/App.jsx#L81-L88) | `try/catch` on read only; none on write |
| `arena-code-<problemId>-<lang>` | Raw source code string | Starter template | [CodingArena.jsx](file:///d:/Clg_placement_project/Career-Prep/src/components/placement/CodingArena.jsx#L74-L91) | No `try/catch` on read/write/remove |

### 5.5 Constraints, Indexes, and Data Flow

- **Constraints:** No DB constraints. Only light runtime assertions exist in [tests/platform.test.js](file:///d:/Clg_placement_project/Career-Prep/tests/platform.test.js) (checking 8 semesters × 6 subjects, valid quiz `answerIndex`, 3 doc levels, JS starter solutions passing test cases, and ATS score bounds).
- **Indexes:** **None.** Every search (`GlobalSearchModal`), topic filter (`InterviewHub`), and company lookup (`CampusCompanyVault`, `CodingArena`) runs linear `Array.prototype.filter` / `.find` scans in browser memory.
- **Data Flow:** Build-time ES imports → client heap memory → read-only display / computed ATS & fit projections → mutation only on the 5 `localStorage` key groups above.

---

## 6. Feature Documentation

### 6.1 Landing Home (`EdTechHome`)
- **Files:** [EdTechHome.jsx](file:///d:/Clg_placement_project/Career-Prep/src/components/edtech/EdTechHome.jsx)
- **Implementation:** Renders hero banner, search trigger button (`Ctrl K`), quick topic pills (`Sem 1`, `Sem 3`, `Sem 5`, `Python Docs`, `System Design`), study progress banner (chapters read vs `totalChapters` calculated from CSE `SEMESTERS_DATA`, arena solved vs **hardcoded `12 OAs`**), 4 academic-year cards, 13-card Tech Docs grid, and 3 placement/interview cards with 6 company quick links.
- **Database/API:** Reads static `SEMESTERS_DATA`, `TECH_DOCS_DATA`, `CAMPUS_COMPANIES`; receives `completedChapterIds` and `solvedProblemIds` from `App.jsx`.
- **Known defect:** Displays `{solvedProblemIds.length} / 12 OAs` even though `CODING_PROBLEMS.length` is `20`.

### 6.2 Semesters 1–8 Study Hub (`SemesterHub`)
- **Files:** [SemesterHub.jsx](file:///d:/Clg_placement_project/Career-Prep/src/components/edtech/SemesterHub.jsx), [curriculumData.js](file:///d:/Clg_placement_project/Career-Prep/src/data/curriculumData.js)
- **Branches supported (11):**
  - *Computing (6):* `CSE`, `CSIT`, `CSE-AIML`, `CSE-DS`, `CSE-CYS`, `CSE-IOT` (each has 48 subjects, 54 chapters, 55 quiz questions).
  - *Electronics & Core (5):* `ECE`, `EEE`, `EE`, `ME`, `CE` (each has 48 subjects, 49 chapters, 50 quiz questions).
- **Workflow:** Top bar switches branch → second bar switches Semester 1–8 → 3-column layout: left subject/chapter tree (collapsible on mobile), center article (breadcrumbs, bookmark toggle, key takeaways, prose notes, worked code block with clipboard copy, expected output, viva Qs, cross-module links to Tech Docs / Coding Arena / Interview Topic), right completion toggle + inline MCQ checkpoint quiz.
- **Gaps:** Quiz answers are kept in ephemeral component state (`quizAnswers`) and wiped on refresh or chapter switch; no quiz explanations or score tracking. Only branch changes call `writeRouteToUrl` (semester/subject/chapter clicks do not update the URL). Non-CSE chapters sharing CSE IDs share completion state globally.

### 6.3 Tech Docs Hub (`TechDocsHub`)
- **Files:** [TechDocsHub.jsx](file:///d:/Clg_placement_project/Career-Prep/src/components/edtech/TechDocsHub.jsx), [docsAndInterviewData.js](file:///d:/Clg_placement_project/Career-Prep/src/data/docsAndInterviewData.js), [driveResourcesData.js](file:///d:/Clg_placement_project/Career-Prep/src/data/driveResourcesData.js)
- **Content (13 docs, 3 levels each):**
  - *Programming Languages:* `C`, `C++ (Modern C++20)`, `Java (Java 21)`, `Python 3.12`, `JavaScript (ES2024)`, `TypeScript`, `SQL (PostgreSQL / MySQL)`, `Go (Golang)`.
  - *Technologies & Stacks:* `React & Modern Frontend`, `Git, Linux & Docker`, `System Design`.
  - *Core CS & Systems:* `OS & Computer Networks`.
  - *Data & Analytics:* `Data Science & Analytics`.
- **Workflow:** Select doc in left sidebar → switch `01. Beginner` / `02. Intermediate` / `03. Expert` tabs → read overview, core points, code snippet (copyable), expected output, and interview pitfall callout → bookmark per `(docId, level)` → jump to Coding Arena or related Drive PDF links.
- **Known quirk:** If a doc has no matching PDFs (`PLACEMENT_DRIVE_RESOURCES.filter(r => r.linkedDocId === activeDoc.id)` is empty — e.g. React, TypeScript, Go, Docker, C, JS), the sidebar silently shows the first 3 Drive PDFs (`DBMS & SQL` PDFs) instead of an empty state. Selecting a doc or level also does not update the URL.

### 6.4 Interview Hub: Q&A Bank & Drive Study Vault (`InterviewHub`)
- **Files:** [InterviewHub.jsx](file:///d:/Clg_placement_project/Career-Prep/src/components/edtech/InterviewHub.jsx), [docsAndInterviewData.js](file:///d:/Clg_placement_project/Career-Prep/src/data/docsAndInterviewData.js), [driveQuestionsAll.js](file:///d:/Clg_placement_project/Career-Prep/src/data/driveQuestionsAll.js), [sqlInterviewData.js](file:///d:/Clg_placement_project/Career-Prep/src/data/sqlInterviewData.js), [driveResourcesData.js](file:///d:/Clg_placement_project/Career-Prep/src/data/driveResourcesData.js)
- **Three sub-tabs:**
  1. `arena` — embeds `CodingArena`.
  2. `questions` — 807 Q&As filterable across 12 topics (`SQL`, `OS`, `DBMS`, `CN`, `OOP`, `Java`, `Python`, `DSA`, `Data Science`, `System Design`, `Web Dev`, `HR / Behavioral`) plus free-text filter on `question` and `companies`. Paginated client-side (initial 40, "Load 50 More"). Accordion reveals `shortAnswer` and `followUp`; supports bookmarking.
  3. `resources` — 14 external Google Drive PDF cards categorized across 5 tags (`DBMS & SQL`: 4, `Java & OOP`: 4, `Python & Data Science`: 2, `OS & Networking`: 2, `Campus Placement & HR`: 2) with direct external `target="_blank" rel="noopener noreferrer"` links and buttons to jump to linked Q&A topics.
- **Note:** All `Easy`, `Medium`, and `Hard` content is openly unlocked (no gating). Sub-tab and topic changes inside `InterviewHub` do not update the browser URL.

### 6.5 Company-Wise Coding Arena (`CodingArena`)
- **Files:** [CodingArena.jsx](file:///d:/Clg_placement_project/Career-Prep/src/components/placement/CodingArena.jsx), [codeRunnerWorker.js](file:///d:/Clg_placement_project/Career-Prep/src/utils/codeRunnerWorker.js), [placementData.js](file:///d:/Clg_placement_project/Career-Prep/src/data/placementData.js), [sqlCodingProblems.js](file:///d:/Clg_placement_project/Career-Prep/src/data/sqlCodingProblems.js)
- **Problem inventory (20 total):**
  - *DSA (12):* Easy (`#01`–`#04`), Medium (`#05`–`#09`), Hard (`#10`–`#12`).
  - *SQL (8):* Easy (`#13`–`#16`), Medium (`#17`–`#19`), Hard (`#20`).
  - Overall: 8 Easy, 8 Medium, 4 Hard; 54 total test cases across all 20 problems (all 20 JavaScript starter solutions pass 54/54 test cases when executed directly).
- **Workflow:** Filter by recruiter (8 companies or All) and difficulty → select problem → edit code in a plain `<textarea>` (no syntax highlighting, line numbers, or autocomplete; `Tab` inserts 2 spaces) → code drafts auto-save to `localStorage` → click **Run Sample** (first 2 test cases) or **Submit All** (all test cases) → passing all cases on **Submit All** appends `problemId` to `solvedProblemIds`, which immediately boosts `skillRadar.dsa` in the ATS Company Fit engine.
- **Execution reality by language:**
  - **JavaScript:** Actually executes user code inside an isolated Blob-URL Web Worker via `new Function(...)` with a 2,000 ms timeout and `JSON.stringify` deep equality check.
  - **SQL:** **Does NOT run a SQL engine.** Strips SQL comments, checks for `\bSELECT\b`, `\bFROM\b`, and uppercase keyword substrings in `activeProblem.sqlChecks`, then runs the problem's **built-in JavaScript starter solution** and mirrors `expected` as `actual` with hardcoded `passed: true`.
  - **Python / C++ / Java:** **Does NOT compile or run code.** Strips comments, verifies only `/\breturn\b/` and `>= 4` non-empty lines, runs the problem's **built-in JS starter solution**, mirrors `expected` as `actual`, and marks all cases `passed: true`.
- **Important note:** On `CODING_PROBLEMS`, `levelGate` (`1`, `2`, `3`) is retained in the data schema from an earlier version, but the UI unlocks every difficulty level.

### 6.6 ATS Resume Checker, Side-by-Side Fixer & Company Fit (`AtsAndFitStudio`)
- **Files:** [AtsAndFitStudio.jsx](file:///d:/Clg_placement_project/Career-Prep/src/components/placement/AtsAndFitStudio.jsx), [atsEngine.js](file:///d:/Clg_placement_project/Career-Prep/src/utils/atsEngine.js)
- **Capabilities:**
  - Load 3 pre-built sample resumes (`third-yr-sde`, `third-yr-data-core`, `strong-product-ready`), upload `.txt`/`.md`/`.pdf`/`.doc`/`.docx`, or edit raw text.
  - Adjust branch (`CSE`, `IT`, `ECE`, `EEE`, `MECH`, `CIVIL`) and CGPA.
  - Computes 5 ATS rubric categories summing to 100 max (clamped to `18..98`):
    - Contact & Portfolio Links (max `15`: email 4, phone 3, GitHub 4, LinkedIn 4)
    - ATS Section Structure (max `20`: education 5, skills 5, projects 5, experience 3, achievements 2)
    - Engineering Action Verbs (max `20`)
    - Quantified Impact Metrics (max `25`)
    - Technical Keyword Density (max `20`, normalized against 14 matched keywords)
  - Side-by-side bullet diff flags `WEAK_VERB`, `PASSIVE_START`, `NO_METRICS`, and `LOW_DETAIL` and produces deterministic template-based rewrites (no LLM/AI API call despite comments/copy referring to "AI bullet rewrites").
  - Individual accept/revert per bullet, "Fix All", Reset, Copy text, Download `.txt`, and single-column `@media print` PDF export.
  - 5-axis Skill Radar (`dsa`, `backend`, `coreCs`, `projects`, `systemDesign`) combining resume keywords + `solvedProblemIds` bonus (`Easy +4`, `Medium +6`, `Hard +10`).
  - SWOT strengths/weaknesses with 1-click study links (note: Core CS/OS/DBMS maps to `sem-4` even though DBMS is in `sem-5`).
  - Ranked Company Fit across all 8 campus companies using weighted axis proximity (80%) + keyword overlap (20%), minus eligibility penalties (`-22` below CGPA bar, `-30` branch restricted).

### 6.7 Multi-Year Campus Company Vault (`CampusCompanyVault`)
- **Files:** [CampusCompanyVault.jsx](file:///d:/Clg_placement_project/Career-Prep/src/components/placement/CampusCompanyVault.jsx), [placementData.js](file:///d:/Clg_placement_project/Career-Prep/src/data/placementData.js)
- **Recruiters Covered (8 companies, 23 sampled visit snapshots, 41 real/curated questions):**

| Company | Tier | Latest CTC (Base) | CGPA Bar | Allowed Branches | Visits Stored (Range) | Reported Total Hired (Sum of Shown Visits) |
| --- | --- | --- | --- | --- | --- | --- |
| Atlassian | Super Dream / Product | ₹82.0L (₹22.0L) | 8.0 | CSE, IT, ECE | 4 (2021–2025) | 19 (19) |
| Microsoft | Dream / Product | ₹51.0L (₹16.5L) | 7.5 | CSE, IT, ECE | 3 (2017–2025) | 48 (22) |
| Amazon | Dream / FAANG | ₹45.5L (₹19.5L) | 7.0 | CSE, IT, ECE, EEE | 4 (2018–2025) | 64 (43) |
| NVIDIA | Tier-1 Systems / AI Infra | ₹31.5L (₹18.0L) | 8.0 | CSE, ECE, EEE | 2 (2019–2025) | 22 (9) |
| Razorpay | Tier-1 FinTech / Core | ₹28.0L (₹18.0L) | 7.0 | CSE, IT, ECE | 3 (2020–2025) | 27 (15) |
| JP Morgan Chase & Co. | Tier-1 Enterprise / FinTech | ₹19.75L (₹15.5L) | 7.5 | CSE, IT, ECE, EEE | 3 (2016–2025) | 112 (45) |
| Infosys (SP & DSE) | Core Digital / Specialist | ₹9.5L (₹9.0L) | 6.5 | CSE, IT, ECE, EEE, MECH, CIVIL | 2 (2014–2025) | 290 (112) |
| TCS (Prime & Digital) | Prime / Digital Cadre | ₹9.0L (₹8.4L) | 6.0 | CSE, IT, ECE, EEE, MECH, CIVIL | 2 (2012–2025) | 540 (163) |

- Note: For 7 of 8 companies, `visitHistory` contains milestone snapshots rather than every contiguous calendar year (e.g., TCS lists `2025` and `2012`), which explains why `totalAlumniHired` exceeds the sum of `hiredCount` across displayed years.

### 6.8 Global Search, Bookmarks, Theme & Deep Linking
- **Global Search (`GlobalSearchModal.jsx`):** Keyboard shortcut `Ctrl+K` / `Cmd+K` indexes CSE `SEMESTERS_DATA` chapters (54), `TECH_DOCS_DATA` (13), `INTERVIEW_QUESTIONS_BANK` (807), `CODING_PROBLEMS` (20), and `CAMPUS_COMPANIES` (8) — **902 total items**. Returns default top 10 when empty or up to 14 substring matches when typing. Does **not** index the 179 branch-specific chapters outside CSE or the 14 Drive PDFs.
- **Bookmarks Drawer (`BookmarksDrawer.jsx`):** Slide-over right drawer showing saved chapters, docs, and interview questions with jump-to and delete controls.
- **Theme Switcher:** Toggles `html.dark` class, swapping CSS variables defined in [index.css](file:///d:/Clg_placement_project/Career-Prep/src/index.css#L33-L79), persisted in `campusstack-theme`.
- **Toast Notifications:** Ephemeral 3.2-second bottom-right `role="status"` `aria-live="polite"` banner in `App.jsx`.

---

## 7. API Documentation

### 7.1 Backend HTTP / REST / GraphQL APIs

**None exist.** There are zero server endpoints, zero OpenAPI/Swagger specs, zero `fetch()`/`axios` calls, and zero WebSocket handlers in the codebase.

### 7.2 Internal Client Module Contracts

| Module | Function Signature | Input | Output / Behavior |
| --- | --- | --- | --- |
| [atsEngine.js](file:///d:/Clg_placement_project/Career-Prep/src/utils/atsEngine.js#L50) | `rewriteBulletLine(rawLine)` | `string` | `{ isBullet, original, improved, issues: string[], isStrong: boolean }` |
| [atsEngine.js](file:///d:/Clg_placement_project/Career-Prep/src/utils/atsEngine.js#L97) | `analyzeResumeAndFit({ resumeText, cgpa, branch, solvedProblemIds })` | `{ string, number, string, string[] }` | `{ atsScoreBefore, projectedAfterFixes, rubric[], lineDiffs[], bulletCount, weakBulletCount, skillRadar, detectedSkills, strengths[], weaknesses[], companyMatches[] }` |
| [atsEngine.js](file:///d:/Clg_placement_project/Career-Prep/src/utils/atsEngine.js#L320) | `async extractTextFromUploadedFile(file)` | Browser `File` | `Promise<string>` (throws descriptive `Error` for compressed PDFs or unreadable binaries) |
| [codeRunnerWorker.js](file:///d:/Clg_placement_project/Career-Prep/src/utils/codeRunnerWorker.js#L5) | `runJsInWorker(code, fnName, testCases, timeoutMs = 2000)` | `(string, string, TestCase[], number)` | `Promise<{ results: { index, input, expected, actual, passed }[], elapsedMs: string }>` (rejects on syntax/runtime error or timeout) |
| [urlSync.js](file:///d:/Clg_placement_project/Career-Prep/src/utils/urlSync.js#L8) | `readRouteFromUrl()` | None | `{ portal, branchId?, semId?, subjectId?, chapterId?, docId?, subTab?, topic?, companyId?, problemId? }` |
| [urlSync.js](file:///d:/Clg_placement_project/Career-Prep/src/utils/urlSync.js#L28) | `writeRouteToUrl(state, replace = false)` | Route object + boolean | Calls `history.pushState` / `replaceState` with canonical query params |
| [curriculumData.js](file:///d:/Clg_placement_project/Career-Prep/src/data/curriculumData.js#L110) | `getSemestersForBranch(branchId = 'CSE')` | Branch ID string | Array of 8 semester objects (each with 6 subjects) |

### 7.3 URL Query Routing Schema (Vercel SPA Rewrite -> `index.html`)

| Portal (`?portal=`) | Supported Query Params | Example |
| --- | --- | --- |
| `home` (default; omitted) | None | `/` |
| `semesters` | `branch`, `sem`, `sub`, `ch` | `/?portal=semesters&branch=ECE&sem=sem-3&sub=ece-s3-ed&ch=ece-s3-ed-ch1` |
| `docs` | `doc` | `/?portal=docs&doc=lang-python` |
| `interview` | `tab` (`arena`\|`questions`\|`resources`), `topic`, `problem` | `/?portal=interview&tab=arena&problem=two-sum-ledger` |
| `placement` | `tab` (`ats`\|`vault`), `company` | `/?portal=placement&tab=vault&company=atlassian` |

### 7.4 Static Hosting Routes & Headers (`vercel.json`)

| Pattern | Type | Value |
| --- | --- | --- |
| `/fonts/(.*)` | Response Header | `Cache-Control: public, max-age=31536000, immutable` |
| `/(.*)` | SPA Rewrite | Destination `/index.html` |

---

## 8. Authentication and Authorization

| Mechanism | Status | Details |
| --- | --- | --- |
| User Registration / Sign-Up | Not Implemented | Zero forms, routes, or backend services |
| Login / Logout / Password Reset | Not Implemented | Zero auth flows |
| Sessions / Cookies / JWT / OAuth | Not Implemented | Zero tokens or session stores |
| User Roles & RBAC (`student`, `faculty`, `admin`) | Not Implemented | Every visitor has identical unrestricted read/client-write access |
| Route Guards / Protected Routes | Not Implemented | Intentionally "100% open access" |
| Admin Dashboard / CMS | Not Implemented | Content changes require editing JS files, committing to Git, and redeploying |
| Multi-Device Sync | Not Implemented | Progress lives exclusively in one browser's `localStorage` |

**Advisory-only filtering (NOT authorization):** `cgpa` and `branch` inputs in `AtsAndFitStudio` only adjust displayed match scores (`cgpaEligible` / `branchEligible`) and do not restrict access to any company archive or coding problem.

---

## 9. Current Application Workflow

Because there is no registration or login flow, the real end-to-end student journey starts directly at the Home portal:

```mermaid
flowchart LR
    A["Open Deployed URL (No Login)"] --> B["App.jsx reads URL query params & localStorage"]
    B --> C["EdTechHome (Progress Summary, Years, Docs, Quick Vault)"]
    C --> D["Semesters 1-8 (Pick 1 of 11 Branches -> Sem -> Chapter -> Viva/Quiz -> Mark Complete)"]
    C --> E["Tech Docs (Pick 1 of 13 Docs -> Beginner/Intermediate/Expert -> Copy Code / Drive PDF)"]
    C --> F["Interview Hub (Filter 807 Q&As or Open 14 Drive PDFs)"]
    C --> G["Coding Arena (Pick Problem -> Edit Draft -> Run JS Worker / Check SQL-Py-C++-Java -> Mark Solved)"]
    C --> H["ATS Studio (Upload/Paste Resume -> Score -> Fix Bullets -> SWOT -> Company Fit -> Export TXT/PDF)"]
    C --> I["Campus Vault (Browse 8 Recruiters -> Pick Year 2012-2025 -> Inspect Packages & Qs)"]
    G -->|"solvedProblemIds updated"| H
    H -->|"Practice OAs / Past Years"| G
    H -->|"Open Company"| I
    I -->|"Solve in Arena"| G
    D -->|"Linked Doc / Problem / Topic"| E
    D -->|"Linked Problem"| G
    D -->|"Linked Topic"| F
    D & E & F -->|"Bookmark"| BM["BookmarksDrawer -> localStorage"]
    D & G -->|"Progress saved"| LS[("localStorage (Single Browser)")]
```

---

## 10. Code Quality and Technical Audit

Issues are classified as **Critical**, **High**, **Medium**, or **Low** based on impact on correctness, security, performance, scalability, and maintainability. Every finding references actual files and line numbers inspected in this session.

### 10.1 Critical Issues

> **Note:** There are zero exposed secrets, SQL injection flaws, or server-side RCE vulnerabilities because no backend or database exists. The Critical item below reflects the core architectural gap relative to a multi-user GeeksforGeeks/LeetCode/academic platform.

| ID | Category | Finding | Evidence | Impact |
| --- | --- | --- | --- | --- |
| C-01 | Architecture | **No backend, database, authentication, or admin layer.** All state is trapped in a single browser's `localStorage`, and all content is hardcoded in static JS files. | No `server/`/`api/`, no DB packages in [package.json](file:///d:/Clg_placement_project/Career-Prep/package.json), all state in [App.jsx](file:///d:/Clg_placement_project/Career-Prep/src/App.jsx#L63-L121) | Cannot support user accounts, cross-device sync, real leaderboards, faculty/admin content uploads, submission history, analytics, or secure assessment integrity. |

### 10.2 High Issues

| ID | Category | Finding | Evidence | Impact |
| --- | --- | --- | --- | --- |
| H-01 | Correctness / Integrity | **Non-JS coding submissions are NOT executed or verified.** Python, C++, and Java pass all tests if the code contains the word `return` and `>= 4` non-empty lines; SQL checks only keyword substrings (`SELECT`, `FROM`, `sqlChecks`). Both branches execute the built-in JS reference solution and echo `expected` as `actual`, marking the problem solved and boosting ATS Company Fit. | [CodingArena.jsx](file:///d:/Clg_placement_project/Career-Prep/src/components/placement/CodingArena.jsx#L163-L240) | Students can submit broken or bogus code (e.g., `return 0;` in 4 lines) and receive `"ACCEPTED — ALL TESTS PASSED"`, fatally undermining coding practice reliability. |
| H-02 | Performance / Bundle Size | **`React.lazy()` code splitting is effectively defeated.** `GlobalSearchModal` and `EdTechHome` (both eagerly imported by `App.jsx`) and `atsEngine.js` statically import `curriculumData`, `docsAndInterviewData` (which imports the 694 KB `driveQuestionsAll.js`), and `placementData`. All **1,101.0 KB** of static `src/data/` is pulled into the initial bundle path. | [App.jsx](file:///d:/Clg_placement_project/Career-Prep/src/App.jsx#L4-L24), [GlobalSearchModal.jsx](file:///d:/Clg_placement_project/Career-Prep/src/components/edtech/GlobalSearchModal.jsx#L12-L14), [EdTechHome.jsx](file:///d:/Clg_placement_project/Career-Prep/src/components/edtech/EdTechHome.jsx#L13-L15), [atsEngine.js](file:///d:/Clg_placement_project/Career-Prep/src/utils/atsEngine.js#L1) | Slow initial download and main-thread JS parse/compile on low-end mobile devices and campus Wi-Fi, even when viewing only the Home page. |
| H-03 | Data Consistency / Bug | **Branch taxonomy mismatch across modules.** `SOA_BRANCHES` defines 11 IDs (`CSE`, `CSIT`, `CSE-AIML`, `CSE-DS`, `CSE-CYS`, `CSE-IOT`, `ECE`, `EEE`, `EE`, `ME`, `CE`), whereas `AtsAndFitStudio` and `CAMPUS_COMPANIES.allowedBranches` use 6 legacy codes (`CSE`, `IT`, `ECE`, `EEE`, `MECH`, `CIVIL`). | [curriculumData.js](file:///d:/Clg_placement_project/Career-Prep/src/data/curriculumData.js#L7-L19), [AtsAndFitStudio.jsx](file:///d:/Clg_placement_project/Career-Prep/src/components/placement/AtsAndFitStudio.jsx#L19), [placementData.js](file:///d:/Clg_placement_project/Career-Prep/src/data/placementData.js#L105) | Students in 8 of the 11 SOA branches (`CSIT`, `CSE-AIML`, `CSE-DS`, `CSE-CYS`, `CSE-IOT`, `EE`, `ME`, `CE`) cannot select their actual branch in the ATS checker or match company eligibility accurately. |
| H-04 | Broken Feature | **`.docx`/`.doc` and modern compressed `.pdf` resume uploads fail or produce binary garbage.** The `<input accept=".txt,.md,.pdf,.doc,.docx">` implies Word support, and a code comment claims `docx (XML strip)`, yet `.docx` is a ZIP archive decoded directly as `latin1`. PDF extraction skips FlateDecode streams used by Word, Google Docs, Overleaf, and Canva. No file-size limit is enforced. | [AtsAndFitStudio.jsx](file:///d:/Clg_placement_project/Career-Prep/src/components/placement/AtsAndFitStudio.jsx#L144), [atsEngine.js](file:///d:/Clg_placement_project/Career-Prep/src/utils/atsEngine.js#L319-L372) | Most real student resumes cannot be parsed on upload; oversized or adversarial PDFs risk tab freezes via regex backtracking (`BT[\s\S]*?ET`). |
| H-05 | Security Hardening | **Web Worker sandbox retains same-origin network/API privileges & `vercel.json` lacks security headers.** A Blob-URL Worker inherits the page's origin (`fetch`, `XMLHttpRequest`, `WebSocket`, `importScripts` are available to pasted JS). No `Content-Security-Policy`, `X-Content-Type-Options`, `X-Frame-Options`, or `Referrer-Policy` headers exist. | [codeRunnerWorker.js](file:///d:/Clg_placement_project/Career-Prep/src/utils/codeRunnerWorker.js#L7-L38), [vercel.json](file:///d:/Clg_placement_project/Career-Prep/vercel.json#L1-L23) | Today's risk is Self-XSS / data exfiltration from pasted untrusted snippets; **once cookies/auth or backend APIs are added**, user JS in a same-origin worker could perform authenticated requests against the backend. |

### 10.3 Medium Issues

| ID | Category | Finding | Evidence | Impact |
| --- | --- | --- | --- | --- |
| M-01 | Bug | **Stale closure in `handleDeepNavigate` resets branch to `CSE`.** `useCallback(..., [])` reads `semState.branchId` with an empty dependency array. | [App.jsx](file:///d:/Clg_placement_project/Career-Prep/src/App.jsx#L230-L273) | Switching to `ECE`, then using search/footer/quick navigation without explicit `branchId`, silently resets the user back to `CSE`. |
| M-02 | Bug | **Double `JSON.stringify` in `CodingArena` test output.** `codeRunnerWorker.js` already stringifies `expected` and `actual`, and `CodingArena.jsx` stringifies them a second time. | [codeRunnerWorker.js](file:///d:/Clg_placement_project/Career-Prep/src/utils/codeRunnerWorker.js#L25-L26), [CodingArena.jsx](file:///d:/Clg_placement_project/Career-Prep/src/components/placement/CodingArena.jsx#L146-L147) | Displayed test outputs are double-quoted/escaped (e.g., `"[0,1]"` or `"\"abc\""`), confusing students debugging failures. |
| M-03 | Bug | **Cross-portal URL param collision on `interviewSubTab`.** `interviewSubTab` initializes to `initialRoute.subTab || 'arena'` even when `initialRoute.portal === 'placement'`. | [App.jsx](file:///d:/Clg_placement_project/Career-Prep/src/App.jsx#L54-L57) | Opening `/?portal=placement&tab=vault` and later clicking **Interview & Coding** leaves `interviewSubTab === 'vault'`, showing Interview Questions with no active sub-tab highlighted. |
| M-04 | Bug | **Hardcoded `12 OAs` progress denominator on Home.** `CODING_PROBLEMS` now contains 20 problems (12 DSA + 8 SQL). | [EdTechHome.jsx](file:///d:/Clg_placement_project/Career-Prep/src/components/edtech/EdTechHome.jsx#L115) | Displays misleading totals (up to `20 / 12 OAs`). |
| M-05 | Scoring Bug | **`atsEngine.js` heuristics contain magic strings, substring false positives, and broken projection math.** Hardcodes `lower.includes('460+')` / `'180+'` (tailored to `SAMPLE_RESUMES`); uses raw `lower.includes(kw)` for company keywords so `'go'` matches `'mongodb'`/`'algorithms'`/`'good'`; `projectedAfterFixes` awards `+3` LinkedIn / `+2` Phone (mismatched with actual `+4`/`+3`) and hardcodes `verbScore=20`, `impactScore=23` even for 0 bullets; empty resume scores `18`. | [atsEngine.js](file:///d:/Clg_placement_project/Career-Prep/src/utils/atsEngine.js#L157-L190), [atsEngine.js](file:///d:/Clg_placement_project/Career-Prep/src/utils/atsEngine.js#L254) | Inflated or arbitrary ATS and company-fit percentages that can mislead students preparing for real recruiters. |
| M-06 | Data Quality | **PDF-extracted `driveQuestionsAll.js` contains control characters, web noise, duplicates, and truncated answers.** Contains **280 escaped `\u0000` null bytes**, **4 scraped web/video noise artifacts** (e.g., `00:06/04:28 57.2M Hello Java Program for Beginners`, blog promo text, `javatpoint.com`), **3 truncated answers** (`"Java C++"`, `"Interface Abstract Class"`, `"TreeSet is preferred"`), **17 duplicate question texts**, boilerplate `followUp` text on all 697 items, and severe topic skew (`Java: 268`, `System Design: 1`, `Web Dev: 1`). | [driveQuestionsAll.js](file:///d:/Clg_placement_project/Career-Prep/src/data/driveQuestionsAll.js#L60), [driveQuestionsAll.js](file:///d:/Clg_placement_project/Career-Prep/src/data/driveQuestionsAll.js#L795), [driveQuestionsAll.js](file:///d:/Clg_placement_project/Career-Prep/src/data/driveQuestionsAll.js#L8295) | Lower study quality; `\u0000` bytes will cause **PostgreSQL UTF-8 import errors** during future DB migration if uncleaned. |
| M-07 | Incomplete UX | **Global Search omits 179 non-CSE chapters, 14 Drive PDFs, full text fields, and `Escape` close.** Indexes only `SEMESTERS_DATA` (CSE 54 chapters), matches only substrings on limited fields, silently caps results at 14, and ignores keyboard `Escape` and arrow navigation. | [GlobalSearchModal.jsx](file:///d:/Clg_placement_project/Career-Prep/src/components/edtech/GlobalSearchModal.jsx#L12-L99) | Non-CSE students cannot search their core subjects; users cannot search Drive PDFs or answer text. |
| M-08 | Incomplete UX | **URL sync missing inside hubs & bookmarks drop `branchId`.** Clicking semesters/subjects/chapters, docs/levels, or interview tabs/topics/problems does not update the URL; chapter bookmarks do not store `branchId`. | [SemesterHub.jsx](file:///d:/Clg_placement_project/Career-Prep/src/components/edtech/SemesterHub.jsx#L276-L284), [TechDocsHub.jsx](file:///d:/Clg_placement_project/Career-Prep/src/components/edtech/TechDocsHub.jsx), [InterviewHub.jsx](file:///d:/Clg_placement_project/Career-Prep/src/components/edtech/InterviewHub.jsx), [urlSync.js](file:///d:/Clg_placement_project/Career-Prep/src/utils/urlSync.js) | Reloading or sharing a link often loses the exact chapter, doc, tab, or problem the student is viewing. |
| M-09 | Error Handling | **Uncaught `localStorage.setItem` / `getItem` failures.** Writes in `App.jsx` and reads/writes/removes in `CodingArena.jsx` lack `try/catch`. | [App.jsx](file:///d:/Clg_placement_project/Career-Prep/src/App.jsx#L38), [App.jsx](file:///d:/Clg_placement_project/Career-Prep/src/App.jsx#L104-L121), [CodingArena.jsx](file:///d:/Clg_placement_project/Career-Prep/src/components/placement/CodingArena.jsx#L75-L91) | Can crash component effects or event handlers in quota-full or restricted private browsing environments. |
| M-10 | Testing / CI | **Minimal automated testing & no lint/typecheck/CI.** Only 7 unit tests in `tests/platform.test.js` (0 component tests, 0 Web Worker tests, 0 `urlSync` tests, 0 file parser tests, 0 E2E tests). No ESLint, Prettier, TypeScript, or CI pipeline. | [tests/platform.test.js](file:///d:/Clg_placement_project/Career-Prep/tests/platform.test.js) | Regressions like M-01, M-02, M-03, H-01, and H-03 ship undetected. |
| M-11 | Data Coverage | **Insufficient test cases on SQL problems.** 5 of 8 SQL challenges (`#16`–`#20`) have only **1 test case**; core branch subjects (`ECE`, `EEE`, `EE`, `ME`, `CE`) and most CSE Sem 2/4/6/7/8 subjects have only **1 chapter** each. | [sqlCodingProblems.js](file:///d:/Clg_placement_project/Career-Prep/src/data/sqlCodingProblems.js), [curriculumCoreBranches.js](file:///d:/Clg_placement_project/Career-Prep/src/data/curriculumCoreBranches.js) | Shallow coverage relative to real semester syllabi and OA edge-case grading. |

### 10.4 Low Issues

| ID | Category | Finding | Evidence |
| --- | --- | --- | --- |
| L-01 | Dead Code | Unused export `DRIVE_INTERVIEW_QUESTIONS` (38 curated Q&As) and unused `PLATFORM_BRAND = 'thelabgen'`. | [driveResourcesData.js](file:///d:/Clg_placement_project/Career-Prep/src/data/driveResourcesData.js#L180), [placementData.js](file:///d:/Clg_placement_project/Career-Prep/src/data/placementData.js#L3) |
| L-02 | Dead Imports | `GraduationCap`, `BookOpen`, and `CheckCircle2` imported but never rendered in `EdTechHome.jsx`. | [EdTechHome.jsx](file:///d:/Clg_placement_project/Career-Prep/src/components/edtech/EdTechHome.jsx#L4-L10) |
| L-03 | Branding / Docs | Inconsistent names (`Career-Prep`, `CampusStack`, `thelabgen-ai-cloud`, `thelabgen-solved-problems`) and stale `README.md` describing an older v1 UI and 12 problems. | [package.json](file:///d:/Clg_placement_project/Career-Prep/package.json#L2), [README.md](file:///d:/Clg_placement_project/Career-Prep/README.md), [App.jsx](file:///d:/Clg_placement_project/Career-Prep/src/App.jsx#L83) |
| L-04 | UX Polish | `TechDocsHub` falls back to showing the first 3 DBMS/SQL PDFs on unrelated docs (React, TS, Go, Docker). | [TechDocsHub.jsx](file:///d:/Clg_placement_project/Career-Prep/src/components/edtech/TechDocsHub.jsx#L297-L313) |
| L-05 | UX Polish | `EdTechFooter` academic links (`1st Year`, `2nd Year`, `3rd & 4th Year`) all navigate to default `sem-1`. | [EdTechFooter.jsx](file:///d:/Clg_placement_project/Career-Prep/src/components/edtech/EdTechFooter.jsx#L30-L56) |
| L-06 | UX / State | `solvedProblemIds` initializes to `['two-sum-ledger']` for first-time visitors (pre-marked solved without user action); `uploadedFilename` defaults to `'aarav_sharma_cse.pdf'` even before upload; `getGapStudyAction` links Core CS/OS/DBMS gaps only to `sem-4` (DBMS is in `sem-5`). | [App.jsx](file:///d:/Clg_placement_project/Career-Prep/src/App.jsx#L84), [AtsAndFitStudio.jsx](file:///d:/Clg_placement_project/Career-Prep/src/components/placement/AtsAndFitStudio.jsx#L42), [AtsAndFitStudio.jsx](file:///d:/Clg_placement_project/Career-Prep/src/components/placement/AtsAndFitStudio.jsx#L114-L121) |
| L-07 | Accessibility | `Tab` inserts spaces in `CodingArena`'s `<textarea>` with no escape hatch (keyboard focus trap); missing `Escape` close on `GlobalSearchModal` and `BookmarksDrawer`; missing `aria-label` on icon-only close/bookmark buttons; `quiz` buttons use option text as React `key={opt}`. | [CodingArena.jsx](file:///d:/Clg_placement_project/Career-Prep/src/components/placement/CodingArena.jsx#L242-L252), [GlobalSearchModal.jsx](file:///d:/Clg_placement_project/Career-Prep/src/components/edtech/GlobalSearchModal.jsx), [SemesterHub.jsx](file:///d:/Clg_placement_project/Career-Prep/src/components/edtech/SemesterHub.jsx#L398) |
| L-08 | Validation / Assets | CGPA input allows `0` via `Number(e.target.value) || 0` bypassing `min="5.0"`; `readRouteFromUrl()` doesn't validate enum IDs; `index.html` lacks `<link rel="icon">` (requests to `/favicon.ico` hit the SPA rewrite and return HTML); `ats-print-sheet` uses `visibility: hidden` (can produce extra blank printed pages); `rewriteBulletLine` replaces `•`/`*` markers with `-`. | [AtsAndFitStudio.jsx](file:///d:/Clg_placement_project/Career-Prep/src/components/placement/AtsAndFitStudio.jsx#L206), [urlSync.js](file:///d:/Clg_placement_project/Career-Prep/src/utils/urlSync.js#L8-L26), [index.html](file:///d:/Clg_placement_project/Career-Prep/index.html), [index.css](file:///d:/Clg_placement_project/Career-Prep/src/index.css#L154-L182), [atsEngine.js](file:///d:/Clg_placement_project/Career-Prep/src/utils/atsEngine.js#L61) |
| L-09 | Code Hygiene | `InterviewHub` does not reset `visibleLimit` when search query changes and does not search `shortAnswer`/`source`; `CodingArena` shows C++/Java options for SQL problems where starter code is a stub returning `0`; `CampusCompanyVault` `useEffect` causes a transient render showing the prior company's year; `localStorage` data is not schema-versioned; `.gitignore` duplicates `.vercel` and `.env*`; `node_modules/` not installed in checkout. | [InterviewHub.jsx](file:///d:/Clg_placement_project/Career-Prep/src/components/edtech/InterviewHub.jsx#L54-L59), [CodingArena.jsx](file:///d:/Clg_placement_project/Career-Prep/src/components/placement/CodingArena.jsx#L39-L51), [CampusCompanyVault.jsx](file:///d:/Clg_placement_project/Career-Prep/src/components/placement/CampusCompanyVault.jsx#L32-L36), [.gitignore](file:///d:/Clg_placement_project/Career-Prep/.gitignore#L9-L10) |
| L-10 | Offline / Privacy | Google Fonts `Inter` loads from external CDN; `index.html` has no `robots.txt`/`sitemap.xml`/Open Graph tags. | [index.html](file:///d:/Clg_placement_project/Career-Prep/index.html#L24-L29) |

---

## 11. Existing Limitations

The current application **cannot**:

1. **Authenticate or identify users** (no sign-up, login, SSO, college email verification, roles, or profiles).
2. **Persist data beyond one browser** (clearing site data or switching devices wipes all progress, bookmarks, and code drafts).
3. **Host or manage content dynamically** (no admin dashboard, faculty portal, approval queue, Markdown/PDF uploader, or CMS; updates require code edits and redeployment).
4. **Compile or execute Python, C++, Java, or SQL** (only JavaScript executes natively in the browser Web Worker; SQL runs keyword regexes, not SQLite/PostgreSQL).
5. **Run hidden server-side test cases or prevent cheating** (all test cases and reference solutions are shipped in plain client JS).
6. **Track submission history, runtime/memory telemetry, streaks, leaderboards, or contests.**
7. **Parse `.docx`/`.doc` files or Flate-compressed modern PDFs reliably.**
8. **Provide AI/LLM-powered resume feedback or mock interviews** (bullet rewriting is deterministic regex/template replacement).
9. **Support college-wide placement cell workflows** (no student eligibility rosters, drive registration, offer tracking, resume verification, or placement analytics).
10. **Host PDF study material natively** (PDFs live externally on a Google Drive folder that depends on third-party link availability and permissions).
11. **Perform fuzzy, typo-tolerant, or full-text search across all 11 branches and PDF contents.**
12. **Provide rich IDE editing** (no Monaco/CodeMirror, syntax highlighting, linting, IntelliSense, or custom stdin test runner).

---

## 12. Recommendations

*(Analysis and planning only — none of these changes have been implemented.)*

### Priority 0 — Immediate Bug & Integrity Fixes (Frontend-Only, Low Cost)
1. **Fix deceptive Coding Arena grading (H-01):** Either clearly badge Python/C++/Java as *"Reference Only — Server Judge Coming Soon"* (and disable auto-pass) or execute SQL in-browser via **sql.js / DuckDB-Wasm** and Python via **Pyodide** before enabling a backend judge.
2. **Unify branch codes (H-03):** Map `SOA_BRANCHES` (11 IDs) cleanly across `AtsAndFitStudio` and `CAMPUS_COMPANIES` (e.g., `CSIT` -> `IT` eligibility group, or update company schemas explicitly).
3. **Fix state & UI bugs (M-01, M-02, M-03, M-04, L-02, L-04, L-05, L-06):** Remove double `JSON.stringify`, add `semState.branchId` (or functional updater) to `handleDeepNavigate`, scope `interviewSubTab` initialization to `portal === 'interview'`, replace hardcoded `12 OAs` with `CODING_PROBLEMS.length`, wrap all `localStorage` calls in `try/catch`, fix `TechDocsHub` PDF fallback and footer links, and stop pre-seeding `two-sum-ledger`.
4. **Harden headers & worker isolation (H-05):** Add `Content-Security-Policy`, `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, and `Referrer-Policy` to `vercel.json`; move JS execution into a sandboxed `<iframe sandbox="allow-scripts">` (opaque origin, no `allow-same-origin`) or a real server-side judge.

### Priority 1 — Performance, Search & Data Quality
5. **Restore real code splitting (H-02):** Split `driveQuestionsAll.js` (694 KB) and branch curricula into dynamic `import()` chunks loaded per portal/branch/topic; build a tiny lightweight search index JSON (~30 KB) loaded lazily when `Ctrl+K` opens.
6. **Clean PDF-extracted Q&A data (M-06):** Strip the 280 `\u0000` bytes, remove the 4 web/video artifacts, repair or drop the 3 truncated Java answers, deduplicate the 17 repeated questions, replace boilerplate `followUp` strings, and decide whether to merge or remove the unused `DRIVE_INTERVIEW_QUESTIONS` (38 Qs).
7. **Fix ATS file parsing & heuristics (H-04, M-05):** Integrate `pdfjs-dist` for real Flate-compressed PDFs and `mammoth` for `.docx` (with file size limits), replace raw `includes()` matching with word-boundary regexes, remove `180+`/`460+` magic strings, and fix `projectedAfterFixes` math.
8. **Expand tooling & tests (M-10, L-03):** Add ESLint + Prettier + GitHub Actions CI (`npm test` + `npm run build`), add tests for `urlSync`, `codeRunnerWorker`, `GlobalSearchModal`, and `extractTextFromUploadedFile`, standardize branding (`CampusStack`), and update `README.md`.

### Priority 2 — Content Depth & Student Experience
9. Add syntax-highlighted editor (**CodeMirror 6** or **Monaco Editor**) in `CodingArena`.
10. Expand SQL coding test cases (at least 3–5 edge-case tests per problem, including NULLs, ties, empty tables) and deepen single-chapter subjects across Sem 2/4/6/7/8 and core branches.
11. Complete bi-directional URL sync across all hubs and include `branchId` in chapter bookmarks; persist quiz attempts and add answer explanations.
12. Fix accessibility (`Escape` modal close, `aria-label`s, editor `Tab` focus toggle) and add a favicon + SEO metadata.

### Priority 3 — Platform Evolution (Requires Backend)
13. Introduce backend API, PostgreSQL database, Auth/RBAC (students, faculty, T&P admins), self-hosted PDF object storage, real multi-language judge, and placement analytics (detailed in Section 13).

---

## 13. Future Architecture

*(PROPOSED target architecture — NOT implemented in the current repository.)*

To evolve CampusStack into a scalable, multi-user academic learning, coding practice, and college placement platform:

```mermaid
flowchart TB
    subgraph Clients["Client Layer"]
        Web["React 19 / Next.js SPA (CDN Hosted, Code-Split)"]
        AdminUI["Admin & T&P Cell Dashboard (RBAC Protected)"]
    end

    subgraph Edge["Edge & Security"]
        CDN["CDN + WAF + CSP Headers + Rate Limiting"]
    end

    subgraph Backend["Backend API Layer (Node/Fastify, NestJS, or Go)"]
        API["REST / OpenAPI v1 API Gateway"]
        AuthSvc["Auth Service (College SSO / OAuth2 / JWT + HttpOnly Cookies)"]
        ContentSvc["Academic & Docs CMS Service"]
        JudgeSvc["Submission Orchestrator & Queue Producer"]
        AtsSvc["Async Resume Parsing & ATS Service"]
        PlacementSvc["Placement Drives, Eligibility & Vault Service"]
    end

    subgraph Data["Data & Async Infrastructure"]
        PG[("PostgreSQL (Users, Curriculum, Problems, Submissions, Drives)")]
        SearchIdx[("Meilisearch / Postgres FTS + pgvector")]
        Redis[("Redis (Cache, Rate Limit, Session Revocation, BullMQ)")]
        ObjStore[("S3 / Cloudflare R2 (PDFs, Resumes, Exports)")]
    end

    subgraph Exec["Isolated Code Execution Fleet"]
        WorkerQ["Judge Queue Workers"]
        Sandbox["Judge0 / Piston / Firecracker / gVisor MicroVMs (C++, Java, Py, JS, SQL)"]
    end

    Web --> CDN
    AdminUI --> CDN
    CDN --> API
    API --> AuthSvc
    API --> ContentSvc
    API --> JudgeSvc
    API --> AtsSvc
    API --> PlacementSvc

    AuthSvc --> PG
    AuthSvc --> Redis
    ContentSvc --> PG
    ContentSvc --> SearchIdx
    ContentSvc --> ObjStore
    PlacementSvc --> PG
    AtsSvc --> ObjStore
    AtsSvc --> PG

    JudgeSvc --> PG
    JudgeSvc --> Redis
    Redis --> WorkerQ
    WorkerQ --> Sandbox
    Sandbox -->|"Verdict, runtime, memory"| WorkerQ
    WorkerQ --> PG
```

### Key Proposed Building Blocks

1. **Relational Database (PostgreSQL):**
   - Normalize `users`, `roles`, `branches`, `semesters`, `subjects`, `chapters`, `quiz_questions`, `quiz_attempts`, `tech_docs`, `interview_questions`, `coding_problems`, `test_cases` (split `is_public` vs hidden server-only cases!), `submissions`, `bookmarks`, `companies`, `company_visits`, `placement_questions`, `resources`, and `resumes`.
   - Add GIN full-text indexes (`tsvector`), composite indexes on `(user_id, problem_id, created_at)`, and clean `\u0000` bytes before importing existing static datasets.
2. **Authentication & RBAC:**
   - College domain email SSO / Google OAuth2 + short-lived JWT access tokens + rotating refresh tokens in `HttpOnly; Secure; SameSite=Lax` cookies.
   - Roles: `student`, `mentor`/`faculty` (author & review study notes/questions), `tnp_admin` (manage campus drives, company records, eligibility, placement analytics), `super_admin`.
3. **Real Multi-Language Code Judge:**
   - Self-hosted **Judge0** or **Piston** running inside non-privileged containers/microVMs (gVisor or Firecracker) with strict CPU, memory, PID, filesystem, and **disabled outbound network** limits, backed by a Redis/BullMQ queue.
   - Run SQL problems against isolated ephemeral PostgreSQL schemas or DuckDB/SQLite sandboxes seeded per problem.
4. **Object Storage & Content Pipeline:**
   - Migrate the 14 external Google Drive PDFs (with copyright/ownership verification) into **S3 / Cloudflare R2** behind signed URLs and CDN caching.
   - Parse uploaded PDF/DOCX resumes asynchronously in a sandboxed worker (`pdfplumber` / `pdfjs-dist` / `python-docx`), optionally augmenting heuristic scoring with structured LLM feedback while preserving user privacy and retention limits.
5. **Observability, Security & CI/CD:**
   - GitHub Actions for lint, typecheck (gradual TypeScript migration), Vitest, Playwright E2E, build, and preview deployments.
   - OpenTelemetry traces, Sentry error monitoring, structured JSON logs, automated DB backups, and security headers + dependency scanning (Dependabot/npm audit).

### Suggested Phased Migration Path

1. **Phase A (Hardening):** Fix P0/P1 client bugs, clean `driveQuestionsAll.js`, fix `React.lazy` chunking, unify branch codes, and add CI.
2. **Phase B (Core Backend & DB):** Stand up PostgreSQL + REST API + Auth/RBAC; migrate static datasets via seed scripts; sync progress/bookmarks/quiz attempts per user.
3. **Phase C (Judge & Storage):** Integrate Judge0/Piston for real C++/Java/Python/SQL execution with hidden tests + submission history; migrate Drive PDFs and resume uploads to object storage.
4. **Phase D (Admin & Placement Cell):** Build Admin/Faculty CMS, T&P placement drive portal, eligibility automation, analytics dashboards, and contest mode.

---

## 14. Phase 3 Verification Summary

| Verification Check | Result |
| --- | --- |
| All directories and source files inspected? | Yes — every tracked file across root, `public/`, `src/`, `src/components/edtech/`, `src/components/placement/`, `src/data/`, `src/utils/`, and `tests/` was inspected (small/medium files read in full; large data modules inspected structurally via read + Node ES module audit). |
| Documented technologies match actual source & lockfile? | Yes — verified directly against [package.json](file:///d:/Clg_placement_project/Career-Prep/package.json) and `package-lock.json`. |
| Database relationships verified against actual code? | Yes — confirmed no DB exists; all static module schemas, record counts, ID integrity, and `localStorage` keys were verified programmatically via Node. |
| Documented APIs actually exist? | Yes — confirmed zero backend APIs exist; only internal utility functions and URL query parameters are documented. |
| Any invented features or endpoints? | No — all implemented, partially implemented, absent, and proposed items are explicitly separated. |
| Any secrets exposed? | No — zero secrets or `.env` files exist in the workspace. |
| Any existing files modified, deleted, or installed? | No — strictly read-only analysis; only `PROJECT_DOCUMENTATION.md` was created. |
