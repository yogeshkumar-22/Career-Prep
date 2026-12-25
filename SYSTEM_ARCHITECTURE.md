# CampusStack (Career-Prep v3.0) — System Architecture (`SYSTEM_ARCHITECTURE.md`)

> **Version:** `3.0.0` · **Institution Target:** ITER, Siksha 'O' Anusandhan University (B.Tech CSE & allied branches)
> **Status:** Implemented & verified locally (full-stack React 19 + Node.js 24 HTTP/REST + SQLite WAL backend), with PostgreSQL 16+ migration DDL ready for multi-instance production deployment.

---

## 1. High-Level Architecture

CampusStack evolved from a static client-only SPA (`v2.0`) into a **modular full-stack web platform** with clear separation of concerns:

```mermaid
flowchart TB
    subgraph Client["React 19 + Vite 6 + Tailwind CSS v4 SPA"]
        Nav["EdTechNavbar (Dashboard, Academic, Tech Docs, Coding, Interview, Placement, Profile, Admin)"]
        Home["DashboardHome (Readiness Summary)"]
        M1["AcademicMaterialsView (Module 1)"]
        M2["TechDocsV2View + CodeBlock (Module 2)"]
        M3["InterviewPrepV2View (Module 3)"]
        Arena["CodingArena + Web Worker JS Sandbox"]
        M45["PlacementStudioView (Modules 4 & 5)"]
        M6["StudentProfileView (Module 6)"]
        M7["AdminDashboardView (Module 7)"]
        Search["GlobalSearchModal (Ctrl+K)"]
        Auth["AuthModal (Register / Sign In)"]
        ApiClient["src/api/client.js (Cookie + Bearer fetch)"]
    end

    subgraph Server["Node.js 24 Backend API (server/)"]
        Http["server/app.js (HTTP Router, CORS, Security Headers, Static dist/)"]
        Rate["rateLimiter.js (Auth / Upload / Code Judge)"]
        AuthMod["auth.js (scrypt + HMAC-SHA256 DB Sessions + RBAC + Audit Logs)"]
        Routes["REST Route Modules (/api/v1/*)"]
        Parser["resumeParser.js (PDF FlateDecode + DOCX ZIP XML)"]
        Analyzer["resumeAnalyzer.js (10-Dim Quality + Non-Fabricating Enhancer + Matcher)"]
        SqlBox["sqlSandbox.js (Ephemeral :memory: SQLite Read-Only Runner)"]
        Mig["migrations/runner.js + seed.js"]
    end

    subgraph Storage["Persistence & Local Secure Storage"]
        DB[("SQLite WAL (campusstack.sqlite) / PostgreSQL 16+ Mirror")]
        Files[("server/storage/resumes/ (Outside Public Webroot)")]
    end

    subgraph OptionalExt["Optional External Integrations (Env-Configured)"]
        Judge0["Judge0 / Piston (JUDGE0_API_URL — C++/Java/Python)"]
        AI["External AI Provider (Disabled unless consented + key set)"]
        GDrive["Google Drive (14 External PDF Study Links)"]
    end

    Client --> ApiClient
    ApiClient -->|"/api/v1/*"| Http
    Http --> Rate --> AuthMod --> Routes
    Routes --> DB
    Routes --> Parser --> Analyzer
    Routes --> Files
    Routes --> SqlBox
    Routes -.->|"When configured"| Judge0
    Routes -.->|"When enabled & consented"| AI
    M1 & M3 -.->|"External anchors"| GDrive
    Mig --> DB
```

---

## 2. Key Architectural Decisions

1. **Zero-Native-Build Local Backend (`node:http`, `node:sqlite`, `node:crypto`, `node:zlib`):** Runs immediately on Node.js 24 without Docker or native C++ compilation pain, while exposing a clean REST boundary (`/api/v1/*`) and mirroring the schema in `server/migrations/postgres/001_initial_schema.sql`.
2. **Real Route-Level Code Splitting Restored:** Switching `GlobalSearchModal` and `DashboardHome` from eager static imports of `src/data/` (~1.10 MB) to backend REST APIs reduced the initial Vite JS bundle from **`1,212.16 kB` (`336.16 kB` gzip)** to **`264.17 kB` (`80.13 kB` gzip)** — a **78.2% reduction**.
3. **Honest Code Execution Boundary:**
   - **JavaScript:** Isolated browser Blob-URL Web Worker (`codeRunnerWorker.js`, 2,000 ms timeout; double `JSON.stringify` fixed).
   - **SQL:** Real read-only `SELECT`/`WITH` execution in an ephemeral `:memory:` SQLite sandbox (`server/sqlSandbox.js`) — DDL/DML/PRAGMA/ATTACH blocked.
   - **Python / C++ / Java:** Never auto-passed; return `JUDGE_UNAVAILABLE` until `JUDGE0_API_URL` is configured.
   - **Hidden test cases:** `question_test_cases.is_sample = 0` rows are never returned to clients.
4. **Security & Privacy Controls:**
   - `scrypt` password hashing with random per-user 16-byte salt + `crypto.timingSafeEqual`.
   - DB-backed revocable sessions with HMAC-SHA256 hashed tokens, `HttpOnly; SameSite=Lax` cookies (+ `Secure` in prod) and `Bearer` header support.
   - Role-based access control (`student`, `moderator`, `admin`) enforced server-side on every privileged route.
   - Strict owner isolation on resumes (`403` for cross-user access), files stored outside `dist/`, magic-byte validation (`%PDF-`, `PK\x03\x04`), size caps, and delete cascades removing disk files.
   - Sliding-window rate limiters on auth (`30/min`), resume upload (`15/min`), and code judge (`40/min`).
   - Security headers (`X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`) on both Node API responses and `vercel.json`.
   - Audit logging (`audit_logs`) on registration, login, resume upload/delete, company/tech/material creation, experience moderation, report resolution, and policy updates.
5. **Non-Fabricating Transparency:**
   - Official ITER/SOA curriculum cohorts (`2021`–`2026+2027`) remain isolated from CampusStack's reference study curriculum (`CAMPUSSTACK-REF`).
   - Existing company seed records are explicitly badged `UNVERIFIED_SAMPLE_SEED`, and highest listed CTC is never labeled average.
   - Resume Enhancer never invents metrics, experiences, internships, or technologies — only phrasing improvements and explicit `[bracketed placeholders]`.

---

## 3. Request Lifecycle

1. Vite dev server (`localhost:5173`) proxies `/api/*` → Node API (`localhost:4000`); in production `node server/index.js` serves both `/api/v1/*` and built `dist/` static assets (or deploy SPA to Vercel with `VITE_API_BASE_URL` pointing to the hosted API).
2. Each API request receives security headers, resolves the authenticated user from cookie or `Authorization: Bearer`, matches a route regex, enforces rate limits / auth / RBAC, runs parameterized SQL, and emits structured JSON errors without leaking stack traces in production.
