# Tech Docs Content Sources & Licensing Registry (`TECH_DOCS_CONTENT_SOURCES.md`)

**Audit Date:** 2026-12-25
**Collection Policy:** Zero copyrighted article bodies, tutorials, proprietary code snippets, or restricted PDFs are mirrored or copied. External educational websites are strictly **`METADATA_LINK_ONLY`** outbound references.

---

## 1. Registered Content Sources (`14` rows in `content_sources`)

| Source Name | Domain | `robots.txt` HTTP | AI Crawlers Blocked | License (`spdx_code`) | Collection Mode | Live Refs (`Total / Pub / Review`) |
| --- | --- | :---: | :---: | --- | --- | :---: |
| CampusStack Original Authoring | `localhost` | N/A | No | `CAMPUSSTACK-ORIGINAL` | `ORIGINAL_AUTHORED` | 0 external (all 98 topics original) |
| GeeksforGeeks | `www.geeksforgeeks.org` | `200` | **Yes** (`CCBot`, `anthropic-ai`, `cohere-ai`, `Bytespider`) | `ALL-RIGHTS-RESERVED-LINK-ONLY` | `METADATA_LINK_ONLY` | `13` (`10` pub / `3` review) |
| Official Python Documentation | `docs.python.org` | `200` | No | `PSF-2.0` (snippets `0BSD`) | `METADATA_LINK_ONLY` | `8` (`8` / `0`) |
| MDN Web Docs | `developer.mozilla.org` | `200` | No | `CC-BY-SA-2.5+` (code `CC0`) | `METADATA_LINK_ONLY` | `7` (`7` / `0`) |
| Open Ecosystem Official Docs (React, OWASP, Docker, K8s, sklearn, PyTorch) | `multi-official` | N/A (multi-domain) | N/A | `ALL-RIGHTS-RESERVED-LINK-ONLY` | `METADATA_LINK_ONLY` | `6` (`6` / `0`) |
| Programiz | `www.programiz.com` | `200` | No | `MIT-CODE-ONLY` (prose copyrighted) | `METADATA_LINK_ONLY` | `5` (`5` / `0`) |
| PostgreSQL Official Documentation | `www.postgresql.org` | `200` | No | `PostgreSQL` | `METADATA_LINK_ONLY` | `4` (`4` / `0`) |
| Oracle Dev.java Official Portal | `dev.java` | `200` | No | `ALL-RIGHTS-RESERVED-LINK-ONLY` | `METADATA_LINK_ONLY` | `3` (`3` / `0`) |
| W3Schools | `www.w3schools.com` | `200` | No | `ALL-RIGHTS-RESERVED-LINK-ONLY` | `METADATA_LINK_ONLY` | `3` (`3` / `0`) |
| TutorialsPoint | `www.tutorialspoint.com` | `200` | **Yes** (`GPTBot`, `ChatGPT-User`, `CCBot`) | `ALL-RIGHTS-RESERVED-LINK-ONLY` | `METADATA_LINK_ONLY` | `2` (`2` / `0`) |
| cplusplus.com | `cplusplus.com` | `200` | No | `ALL-RIGHTS-RESERVED-LINK-ONLY` | `METADATA_LINK_ONLY` | `2` (`2` / `0`) |
| Operating Systems: Three Easy Pieces (OSTEP) | `pages.cs.wisc.edu` | N/A | No | `OPEN-ACCESS-FREE-READ` | `METADATA_LINK_ONLY` | `1` (`1` / `0`) |
| Pro Git (`git-scm.com`) | `git-scm.com` | N/A | No | `CC-BY-NC-SA-3.0` | `METADATA_LINK_ONLY` | `1` (`1` / `0`) |
| TpointTech (formerly JavaTpoint) | `www.tpointtech.com` | `200` | No | `ALL-RIGHTS-RESERVED-LINK-ONLY` | `METADATA_LINK_ONLY` | `1` (`0` / `1`) |

**Total External Reference Rows:** `56` (`52` published, `4` awaiting review in `IN_REVIEW`).

> **JavaTpoint Domain Observation:** `https://www.javatpoint.com/robots.txt` failed DNS/network fetch on 2026-12-25. Its active successor property `https://www.tpointtech.com/robots.txt` responded `HTTP 200 OK`, and `https://www.tpointtech.com/dbms-tutorial` returned `HTTP 200 OK` (seeded as `IN_REVIEW`).

---

## 2. Licensing Policy Summary (`9` rows in `content_licenses`)

| SPDX / Code | Storage Permitted | Modification Permitted | Commercial Use | Attribution Required | ShareAlike | Policy Enforced |
| --- | :---: | :---: | :---: | :---: | :---: | --- |
| `CAMPUSSTACK-ORIGINAL` | Yes | Yes | Yes | No | No | Original first-party docs |
| `0BSD` | Yes | Yes | Yes | No | No | Python 3.8.6+ doc code snippets |
| `PSF-2.0` | Yes | Yes | Yes | Yes | No | Linked out; original prose authored |
| `CC-BY-SA-2.5+` | Yes | Yes | Yes | Yes | Yes | Linked out to avoid ShareAlike obligation |
| `PostgreSQL` | Yes | Yes | Yes | Yes | No | Linked out to live official docs |
| `MIT-CODE-ONLY` | No (prose) | No (prose) | No (prose) | Yes | No | Link only (Programiz prose copyrighted) |
| `CC-BY-NC-SA-3.0` | No | No | No | Yes | Yes | Link only (`Pro Git` online book) |
| `OPEN-ACCESS-FREE-READ` | No | No | No | Yes | No | Link only (`OSTEP` UW-Madison chapters) |
| `ALL-RIGHTS-RESERVED-LINK-ONLY` | No | No | No | Yes | No | Strict metadata + outbound URL only |

---

## 3. Compliance Limitations & Explicit Exclusions

- **No copied text or code from copyrighted portals:** Even where `programiz.com` allows MIT reuse of standalone code or `docs.python.org` offers `0BSD` snippets, all prose and examples shipped in CampusStack were **authored freshly** and verified locally.
- **Excluded URL discovered during validation:** `https://www.geeksforgeeks.org/cybersecurity-tutorial/` returned **`HTTP 404`** on 2026-12-25 and was **excluded** from the database. Cybersecurity references instead link to live `HTTP 200` official portals (`owasp.org/www-project-top-ten/` and `developer.mozilla.org/en-US/docs/Web/Security`).
- **Automated scraping disabled for restricted sites:** `techDocsDiscovery.js` enforces per-domain rate limits and strictly performs **query generation** + polite **`HEAD` link-health checks**. It never fetches HTML article bodies, never parses paywalled/Course Pro pages, and never bypasses CAPTCHAs or 403/429 blocks.
