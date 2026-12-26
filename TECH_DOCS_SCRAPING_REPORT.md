# Tech Docs Scraping, `robots.txt` & Link Discovery Report (`TECH_DOCS_SCRAPING_REPORT.md`)

**Execution Date:** 2026-12-25
**User-Agent Used:** `CampusStack-EduDiscoveryBot/1.0 (ITER-SOA Link Health Check)`
**Mode:** Strictly compliant `robots.txt` audit + `HTTP HEAD` reachability verification. **Zero article bodies scraped.**

---

## 1. Live `robots.txt` Inspection Results (10 Primary Targets + `tpointtech.com`)

| Domain | Status | Disallow Rules Observed (Verbatim Summary) | AI Bot Blocks | Action Taken |
| --- | :---: | --- | --- | --- |
| `www.geeksforgeeks.org` | `200` | `/wp-admin/`, `/community/`, `/search/`, `/wp-content/plugins/`, `/connect/`, `/content-override.php`, `Applebot: /tag/, /category/` | `CCBot`, `anthropic-ai`, `cohere-ai`, `Bytespider` blocked | **Metadata link only**; zero crawling/copying |
| `www.programiz.com` | `200` | `/core/`, `/profiles/`, `/README.md` (scoped to `AmazonAdBot`) | None observed | **Metadata link only**; Pro courses untouched |
| `www.w3schools.com` | `200` | `/images`, `/asp/demo_db_edit.asp`, `*.aspx$`, `/code/` (`Site24x7: /`) | None observed | **Metadata link only**; zero framing/copying |
| `www.javatpoint.com` | **Fetch failed** | Unreachable on 2026-12-25 | N/A | Switched reference pointer to active `tpointtech.com` |
| `www.tpointtech.com` | `200` | `User-agent: *` / `Disallow:` (empty); sitemap `sitemap-core.xml` | None observed | **Metadata link only** (Copyright All Rights Reserved) |
| `www.tutorialspoint.com` | `200` | `/listtutorials/`, `/answers/`, `/search/`, `/programming_example/`, `/videotutorials/`, `/jobs/`, `*_question_bank/` | `ChatGPT-User`, `GPTBot`, `CCBot` blocked | **Metadata link only**; zero crawling |
| `developer.mozilla.org` | `200` | `/api/`, `/*/files/`, `/media` | None observed | **Canonical outbound docs** (CC-BY-SA noted) |
| `docs.python.org` | `200` | `/dev`, `/release`, `/2/`, EOL `/3.0/`–`/3.10/` | None observed | **Canonical outbound docs** (`/3/` current) |
| `dev.java` | `200` | `User-agent: *` / `Disallow:` (empty) | None observed | **Canonical outbound docs** (Oracle ToS link-only) |
| `cplusplus.com` | `200` | `/faq/` | None observed | **Canonical outbound docs** (All Rights Reserved) |
| `www.postgresql.org` | `200` | `/admin/`, `/account/`, `/docs/devel/`, `/list/`, `/search/`, `/message-id/raw|flat|resend|mbox/` | None observed | **Canonical outbound docs** (`/docs/current/`) |

---

## 2. Live URL Health Verification Summary

- **Batch 1 (Primary 10 domains + open textbooks/OWASP/React):** `49 / 49` returned **`HTTP 200 OK`**.
- **Batch 2 (Ecosystem docs & extra GfG topics):** `7 / 8` returned **`HTTP 200 OK`**; **`1` returned `HTTP 404` and was excluded**:
  - `https://docs.docker.com/get-started/` — `200`
  - `https://kubernetes.io/docs/concepts/overview/` — `200`
  - `https://scikit-learn.org/stable/user_guide.html` — `200`
  - `https://docs.pytorch.org/tutorials/` — `200`
  - `https://www.geeksforgeeks.org/computer-organization-and-architecture-tutorials/` — `200` (seeded `IN_REVIEW`)
  - `https://www.geeksforgeeks.org/software-engineering/` — `200` (seeded `IN_REVIEW`)
  - `https://www.geeksforgeeks.org/cloud-computing/` — `200` (seeded `IN_REVIEW`)
  - `https://www.geeksforgeeks.org/cybersecurity-tutorial/` — **`404` (EXCLUDED)**
- **Stored in `educational_resources`:** **`56 / 56`** live-verified `HTTP 200` URLs (`0` failed, `0` unchecked, `0` duplicates).

---

## 3. Discovery Pipeline Engine (`server/services/techDocsDiscovery.js`)

Implemented functions:
1. **`generateCurriculumSearchQueries(db, { programId, regulationId, limit })`**: Dynamically traverses `subjects → academic_regulations → subject_semesters → semesters → units → chapters → topics` in SQLite (zero hardcoded subjects/semesters) and emits deduplicated query descriptors tagged `METADATA_LINK_ONLY_FOR_COPYRIGHTED`.
2. **`verifyExternalResourceUrls(db, { resourceIds, maxCount })`**: Performs rate-limited `HTTP HEAD` checks (respects per-domain `rate_limit_ms`), tags `403`/`429` honestly as `BOT_RESTRICTED_OR_RATE_LIMITED` without retrying/bypassing, and updates `http_status`, `verification_status`, and `last_verified_at`.
3. **`recordDiscoveryRun(db, ...)` / `getDiscoveryRuns(db)`**: Logs every discovery, link-check, and quality-audit execution inside `discovery_runs` with actor attribution.

---

## 4. Items Awaiting Human Moderation (`IN_REVIEW`)

By policy, newly discovered links never auto-publish without review. `4` live-verified metadata references currently sit in `IN_REVIEW` inside the Admin Tech Docs CMS queue:
1. `res-gfg-coa` — Computer Organization & Architecture (GeeksforGeeks)
2. `res-gfg-se` — Software Engineering Index (GeeksforGeeks)
3. `res-gfg-cloud` — Cloud Computing Index (GeeksforGeeks)
4. `res-tpt-dbms` — DBMS Tutorial (TpointTech / formerly JavaTpoint)
