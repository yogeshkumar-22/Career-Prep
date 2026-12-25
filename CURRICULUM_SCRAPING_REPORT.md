# ITER, SOA University — B.Tech CSE Curriculum Research & Scraping Report

> **Collection Date:** `2026-12-25` (`2026-12-25T05:34:32Z`)
> **Institution:** Institute of Technical Education and Research (ITER), Siksha 'O' Anusandhan (Deemed to be University), Bhubaneswar, Odisha
> **Companion Dataset:** [iter_soa_btech_cse_curriculum.json](file:///d:/Clg_placement_project/Career-Prep/data/iter_soa_btech_cse_curriculum.json)
> **Strict Integrity Status:** **PARTIAL — Official source catalogue registry, PEOs/POs/PSOs, and 16 legacy CSE subjects verified. Full unit-by-unit PDF syllabi for 2021–2026+2027 regulations are `PENDING_OFFICIAL_ACCESS` due to Box `canDownload: false` restrictions and `robots.txt` policies. Zero syllabus content was invented or merged across versions.**

---

## 1. Executive Summary

Investigation of `https://www.iter.ac.in/` and `https://www.soa.ac.in/` successfully confirmed:

1. **Official institutional and program hierarchy:** 11 official B.Tech branches under ITER/SOA across the `2022`, `2023`, `2024+2025`, and `2026+2027` admission cohorts (7 in `2021`, before the 4 CSE specialization tracks were listed).
2. **Five distinct official B.Tech CSE curriculum versions + four Academic Regulation PDFs:** All hosted on SOA's Box enterprise (`soadu.app.box.com`) — **not merged** because each admission cohort has a distinct catalogue file, byte size, and revision history.
3. **Official Undergraduate PEOs (3), POs (12), and CSE PSOs (2)** retrieved verbatim from public HTML pages on `soa.ac.in`.
4. **16 official legacy B.Tech CSE course codes and titles** retrieved verbatim from public HTML online video lecture index pages (`4th`, `6th`, and `8th` semesters) — strictly quarantined in a separate regulation bucket (`btech-cse-reg-legacy-video-pages`) because those HTML pages do not specify an admission-batch year.
5. **Major discovery vs. existing codebase:** Every subject code currently hardcoded in [curriculumSem1to4.js](file:///d:/Clg_placement_project/Career-Prep/src/data/curriculumSem1to4.js) and [curriculumSem5to8.js](file:///d:/Clg_placement_project/Career-Prep/src/data/curriculumSem5to8.js) (`CS101`–`CS412`, `MA101`, `PH101`, etc.) is a **synthetic placeholder**, not ITER/SOA's official 3-letter + 4-digit coding format (e.g., `CSE3131`, `CSE2033`, `EET2211`, `CHM1002`, `GEN1002`).
6. **Hard access blocker:** Every official `CSE catalogue.pdf` and `Academic Regulation.pdf` on `soadu.app.box.com` sets `"canDownload": false` (preview-only). Out of strict respect for access controls, copyright, and `robots.txt`, no attempt was made to circumvent Box download restrictions or scrape disallowed endpoints.

---

## 2. Compliance, `robots.txt`, and Access-Control Audit

| Check | Target URL | HTTP Status | Observed Policy / Restriction | Action Taken |
| --- | --- | --- | --- | --- |
| `robots.txt` | `https://www.soa.ac.in/robots.txt` | `200 OK` | Squarespace default rules: explicitly disallows AI crawlers (`GPTBot`, `ClaudeBot`, `Google-Extended`, `CCBot`, `Bytespider`, `Amazonbot`, `anthropic-ai`, etc.) and disallows paths `/config`, `/search`, `/account`, `/commerce/digital-download/`, `/api/`, `/static/`, `?format=json`, `?view=`, etc. References `https://www.soa.ac.in/sitemap.xml`. | Zero disallowed paths accessed. Do **not** deploy any automated recurring scraper against `soa.ac.in` without written institutional permission. |
| `robots.txt` | `https://www.iter.ac.in/robots.txt` | `404 Not Found` | No `robots.txt` present at root. | Only public homepage HTML inspected once. |
| Sitemap | `https://www.soa.ac.in/sitemap.xml` | `200 OK` | 2,053 public URLs listed; surfaced `/pso`, `/peo-po-2`, `/btech-4th/6th/8th-semester-online-video-lectures`, `/iter-academic-calendar-current`. | Inspected static academic URLs only. |
| Box Shared Links | `soadu.app.box.com/s/...` | `200 OK` (JS viewer shell) | Public HTML metadata confirms **`"canDownload": false`** (`isDownloadBlockedByShieldAccessPolicy: false`, `ownerEnterpriseID: 321142119`) on **all 9 inspected PDFs**. | **STOPPED** at metadata inspection. Did not bypass preview-only protection or extract Box viewer tokens. |
| Browser Preview | Chrome DevTools MCP | Unavailable | `DevToolsActivePort` not found (Chrome remote debugging disabled in this environment). | Recorded URLs cleanly as `PENDING_OFFICIAL_ACCESS`. |
| Unofficial Mirrors | Scribd / student blogs | Search snippet only | Third-party re-uploads cannot be treated as canonical official syllabi and may contain outdated or altered regulations. | **Excluded** from official dataset. |

> **Governance Recommendation:** Before operating any ongoing curriculum sync or hosting PDFs on CampusStack, obtain written authorization and downloadable official PDFs (or structured syllabus exports) directly from ITER / SOA University's Office of the Dean / Department of CSE.

---

## 3. Official Sources Investigated

| Source Title | Official URL | Type | Verification Status |
| --- | --- | --- | --- |
| SOA Academic Curriculum Hub | `https://www.soa.ac.in/academic-curriculum` | HTML index | `VERIFIED_OFFICIAL` |
| B.Tech Curriculum (2026 + 2027 Admission Batches) | `https://www.soa.ac.in/btech-academic-curriculum-2026` | HTML index | `VERIFIED_OFFICIAL` |
| B.Tech Curriculum (2024 + 2025 Admission Batches) | `https://www.soa.ac.in/btech-academic-curriculum-2024` | HTML index | `VERIFIED_OFFICIAL` |
| B.Tech Curriculum (2023 Admission Batch) | `https://www.soa.ac.in/btech-academic-curriculum-2023` | HTML index | `VERIFIED_OFFICIAL` |
| B.Tech Curriculum (2022 Admission Batch) | `https://www.soa.ac.in/btech-academic-curriculum-2022` | HTML index | `VERIFIED_OFFICIAL` |
| B.Tech Curriculum (2021 Admission Batch) | `https://www.soa.ac.in/btech-academic-curriculum-2021` | HTML index | `VERIFIED_OFFICIAL` |
| B.Tech Academic Regulations | `https://www.soa.ac.in/btech-academic-regulation` | HTML index | `VERIFIED_OFFICIAL` |
| Undergraduate PEOs & POs | `https://www.soa.ac.in/peo-po-2` | HTML content | `VERIFIED_OFFICIAL` |
| Program Specific Outcomes (PSOs) | `https://www.soa.ac.in/pso` | HTML content | `VERIFIED_OFFICIAL` |
| ITER Portal | `https://www.iter.ac.in/` and `https://www.soa.ac.in/iter` | HTML portal | `VERIFIED_OFFICIAL` |
| B.Tech 4th Semester Online Video Lectures | `https://www.soa.ac.in/btech-4th-semester-online-video-lectures` | HTML table (legacy) | `VERIFIED_OFFICIAL_LEGACY_PARTIAL` |
| B.Tech 6th Semester Online Video Lectures | `https://www.soa.ac.in/btech-6th-semester-online-video-lectures` | HTML table (legacy) | `VERIFIED_OFFICIAL_LEGACY_PARTIAL` |
| B.Tech 8th Semester Online Video Lectures | `https://www.soa.ac.in/btech-8th-semester-online-video-lectures` | HTML table (legacy) | `VERIFIED_OFFICIAL_LEGACY_PARTIAL` |
| B.Tech 7th Sem End-Sem Exam Notice (Jan 2027) | `https://www.soa.ac.in/iter-news-and-events/2026/12/24/programme-for-btech-7th-semester-end-semester-examination-january-2027` | HTML notice (Box link `SOA - ITER - 2026 - 5741`) | `VERIFIED_OFFICIAL` (PDF link only) |

*(Note: Relative links found on `iter.ac.in` such as `/iter-academic-calendar-current` returned `404` on `iter.ac.in` because they resolve under `www.soa.ac.in`.)*

---

## 4. Distinct Official B.Tech CSE Curriculum Versions (NOT Merged)

Each admission cohort maps to a separate Box file ID, byte size, and revision count. Merging them without reconciliation would corrupt semester assignments, subject codes, and credit totals for different batches.

| Cohort / Regulation Label | Curriculum PDF (`CSE catalogue.pdf`) | Size (Bytes) | Box Versions | Academic Regulation PDF | Size (Bytes) | Box Versions | `canDownload` | Extraction Status |
| --- | --- | ---: | ---: | --- | ---: | ---: | :---: | --- |
| **2026 + 2027 Admission Batches** *(latest)* | `f_2198448985234` ([link](https://soadu.app.box.com/s/k4f1tgq8taeazjqxs6zxixfyngg17odj)) | 666,547 | 37 | `2026 Academic Regulation.pdf` (`f_2636933228632`, [link](https://soadu.app.box.com/s/n8cqbsdu5h9wryoofn9mq9vr0socqt0d)) | 549,151 | 1 | `false` | `PENDING_OFFICIAL_ACCESS` |
| **2024 + 2025 Admission Batches** | `f_1639000244985` ([link](https://soadu.app.box.com/s/eju8pru89jlehfmtezlikdiwlk048eq1)) | 993,577 | 50 | `2024 Academic Regulation.pdf` (`f_1731597138981`, [link](https://soadu.app.box.com/s/eu7gyvauclfyknfu0ved4s5f0bnkh186)) | 504,555 | 8 | `false` | `PENDING_OFFICIAL_ACCESS` |
| **2023 Admission Batch** | `f_1360910207301` ([link](https://soadu.app.box.com/s/haugli75kmjtxsmxluez8oz6pihm0uhg)) | 399,316 | 23 | `2023 Academic Regulation.pdf` (`f_1333288631506`, [link](https://soadu.app.box.com/s/6n42mg8ekgtwj2lg5u173rga8sffkebn)) | 230,436 | 5 | `false` | `PENDING_OFFICIAL_ACCESS` |
| **2022 Admission Batch** | `f_1360895183235` ([link](https://soadu.app.box.com/s/sticiszyohrlrmdmj6owgykp20euc9rm)) | 336,556 | 9 | `2022 Academic Regulation.pdf` (`f_1256566728243`, [link](https://soadu.app.box.com/s/j2x4u9aeaovcb9puu4ogpep8m5eji6j4)) | 228,990 | 12 | `false` | `PENDING_OFFICIAL_ACCESS` |
| **2021 Admission Batch** | `f_1360907737598` ([link](https://soadu.app.box.com/s/g6qlskhgr456ereujqgokewp8cp40a6l)) | 365,109 | 3 | *Not listed on current regulation page* | — | — | `false` | `PENDING_OFFICIAL_ACCESS` |

> **Version Drift Signal:** Notice that `2024+2025 CSE catalogue.pdf` has **50 Box revisions** (993 KB) and `2026+2027` already has **37 revisions** (666 KB)! This proves SOA actively revises curriculum PDFs in place — our database schema therefore tracks `source_document_version`, `file_sha256`, and `collected_at` on every import batch.

### 4.1 Complete Official Branch Registry (2026 + 2027 Cohort)

Verified verbatim from `https://www.soa.ac.in/btech-academic-curriculum-2026`:

| # | Official Branch Name | Official Link Label | Code | Existing Repo `SOA_BRANCHES` ID | Curriculum Box URL |
| --- | --- | --- | --- | --- | --- |
| 1 | Civil Engineering | CE Curriculum | `CE` | `CE` | `https://soadu.box.com/s/d66tcmzn61vyxlqzsptdyqa73monvf9j` |
| 2 | Mechanical Engineering | ME Curriculum | `ME` | `ME` | `https://soadu.box.com/s/4mcsnxvadz8k7cdzse79d3359ccb0406` |
| 3 | Electrical Engineering | EE Curriculum | `EE` | `EE` | `https://soadu.box.com/s/ptqgqts65ok8f621zohnhhlo0sm66ear` |
| 4 | Electrical and Electronics Engineering | EEE Curriculum | `EEE` | `EEE` | `https://soadu.box.com/s/udxq1kwyurpznhkn8vailpjrm5oaiw8v` |
| 5 | Electronics and Communication Engineering | ECE Curriculum | `ECE` | `ECE` | `https://soadu.box.com/s/2odsm9wugt3paffjpl0zfpnjle35m9il` |
| 6 | **Computer Science and Engineering** | **CSE Curriculum** | **`CSE`** | **`CSE`** | `https://soadu.box.com/s/k4f1tgq8taeazjqxs6zxixfyngg17odj` |
| 7 | Computer Science and Information Technology | CSIT Curriculum | `CSIT` | `CSIT` | `https://soadu.box.com/s/38secbm4ty2636hqndietizgxf39m7ly` |
| 8 | CSE - Artificial Intelligence and Machine Learning | CSE (AIML) Curriculum | `CSE (AIML)` | `CSE-AIML` | `https://soadu.box.com/s/plnnwuj785q1u7j0ctxf258nzywvlddo` |
| 9 | CSE - Cyber Security | CSE (CYSC) Curriculum | `CSE (CYSC)` | `CSE-CYS` | `https://soadu.box.com/s/sfycxx51xtatqazfpqdr7xawxzpht0qg` |
| 10 | CSE - Data Science | CSE (DASC) Curriculum | `CSE (DASC)` | `CSE-DS` | `https://soadu.box.com/s/lzp7ovawasiz3dqwm2rrau14wxqvpu8y` |
| 11 | CSE - Internet of Things | CSE (IOT) Curriculum | `CSE (IOT)` | `CSE-IOT` | `https://soadu.box.com/s/iq56l3033138t3y7zj0u73ez0j597fq0` |

*(Code alignment note: existing repo IDs `CSE-CYS` and `CSE-DS` correspond to official abbreviations `CYSC` and `DASC`.)*

---

## 5. Verified Official Academic Content Collected

### 5.1 Official PEOs, POs & CSE PSOs

- **PEOs (3):** Verified from `https://www.soa.ac.in/peo-po-2` (career success, multidisciplinary leadership/problem solving, lifelong currency).
- **POs (12):** Standard NBA/Washington Accord outcomes `PO1`–`PO12`, verified verbatim in [iter_soa_btech_cse_curriculum.json](file:///d:/Clg_placement_project/Career-Prep/data/iter_soa_btech_cse_curriculum.json).
- **CSE PSOs (2):** Verified verbatim from `https://www.soa.ac.in/pso` (business intelligence/big data/web design/networking systems; standard software project development practices). Note: verbatim source typo `"efficienct"` is preserved faithfully in the raw dataset.

### 5.2 Official Legacy B.Tech CSE Subjects (HTML Video Lecture Pages)

> **Warning:** These pages do **not** state an admission batch year. They are stored strictly under `btech-cse-reg-legacy-video-pages` with `verificationStatus = "UNCERTAIN_REGULATION_VERSION"` and **must NOT be merged** into `2026+2027` or `2024+2025`.

| Semester | Official Course Code | Official Course Title | Credits / L-T-P / Units / Books | Source Page |
| :---: | --- | --- | --- | --- |
| 4 | `CSE3131` | Algorithm Design - I | `null` (not published on HTML page) | [4th Sem Lectures](https://www.soa.ac.in/btech-4th-semester-online-video-lectures) |
| 4 | `CSE2033` | Advanced Discrete Mathematics | `null` | [4th Sem Lectures](https://www.soa.ac.in/btech-4th-semester-online-video-lectures) |
| 4 | `EET2211` | Computer Organisation & Architecture | `null` | [4th Sem Lectures](https://www.soa.ac.in/btech-4th-semester-online-video-lectures) |
| 4 | `CSE3141` | Computer Science Workshop - II | `null` | [4th Sem Lectures](https://www.soa.ac.in/btech-4th-semester-online-video-lectures) |
| 4 | `CHM1002` | Environmental Studies | `null` | [4th Sem Lectures](https://www.soa.ac.in/btech-4th-semester-online-video-lectures) |
| 6 | `CSE4049` | Design of Operating System | `null` | [6th Sem Lectures](https://www.soa.ac.in/btech-6th-semester-online-video-lectures) |
| 6 | `CSE4032` | Foundations of Machine Learning | `null` | [6th Sem Lectures](https://www.soa.ac.in/btech-6th-semester-online-video-lectures) |
| 6 | `GEN1002` | Legal and Ethical Aspects of Engineering | `null` | [6th Sem Lectures](https://www.soa.ac.in/btech-6th-semester-online-video-lectures) |
| 6 | `CSE4021` | Programming Language and Compilers | `null` | [6th Sem Lectures](https://www.soa.ac.in/btech-6th-semester-online-video-lectures) |
| 6 | `CSE3041` | UNIX System Programming | `null` | [6th Sem Lectures](https://www.soa.ac.in/btech-6th-semester-online-video-lectures) |
| 8 | `CSE4052` | Data Mining | `null` | [8th Sem Lectures](https://www.soa.ac.in/btech-8th-semester-online-video-lectures) |
| 8 | `CSE4053` | Information Retrieval | `null` | [8th Sem Lectures](https://www.soa.ac.in/btech-8th-semester-online-video-lectures) |
| 8 | `CSE4033` | Introduction to Artificial Intelligence | `null` | [8th Sem Lectures](https://www.soa.ac.in/btech-8th-semester-online-video-lectures) |
| 8 | `CSE4034` | Introduction to Bioinformatics | `null` | [8th Sem Lectures](https://www.soa.ac.in/btech-8th-semester-online-video-lectures) |
| 8 | `CSE4151` | PHP & MySQL | `null` | [8th Sem Lectures](https://www.soa.ac.in/btech-8th-semester-online-video-lectures) |
| 8 | `CSE4102` | Web Design | `null` | [8th Sem Lectures](https://www.soa.ac.in/btech-8th-semester-online-video-lectures) |

*Semesters 1, 2, 3, 5, and 7 have no matching official HTML lecture index pages in the sitemap; they are recorded as `NOT_PUBLISHED_ON_HTML_INDEX`.*

---

## 6. Gap Analysis: Missing Data Requiring Authorized Official PDFs

| Requested Data Field | 2026+2027 / 2024+2025 / 2023 / 2022 / 2021 | Legacy HTML Video Pages |
| --- | --- | --- |
| Program & Regulation Metadata | **Verified** | Partial (year unspecified) |
| Subject Codes & Names (Sem 1–8) | `PENDING_OFFICIAL_ACCESS` | **Verified** for 16 subjects (Sem 4, 6, 8 only) |
| Credits (`L-T-P` breakdown) | `PENDING_OFFICIAL_ACCESS` | Missing (`null`) |
| Course Type / Elective Classification | `PENDING_OFFICIAL_ACCESS` | Missing (`null`) |
| Prerequisites | `PENDING_OFFICIAL_ACCESS` | Missing (`[]`) |
| Course Objectives & Outcomes (COs) | `PENDING_OFFICIAL_ACCESS` | Missing (`[]`) |
| Unit-wise Syllabus, Chapters, Topics, Subtopics | `PENDING_OFFICIAL_ACCESS` | Missing (`[]`) |
| Textbooks & Reference Books | `PENDING_OFFICIAL_ACCESS` | Missing (`[]`) |
| Laboratory Components | `PENDING_OFFICIAL_ACCESS` | Missing (`null`) |
| Assessment Structure (Mid-Sem/End-Sem/Internal) | `PENDING_OFFICIAL_ACCESS` (in Academic Regulation PDF) | Missing (`null`) |
| Official PEOs / POs / CSE PSOs | **Verified** (program-level HTML) | N/A |

---

## 7. Comparison vs. Existing Repository (`src/data/curriculum*.js`)

| Dimension | Existing Repo (`SEMESTERS_DATA`) | Official ITER/SOA Reality | Reconciliation Needed |
| --- | --- | --- | --- |
| Course Codes | Synthetic: `CS101`–`CS412`, `MA101`, `PH101`, `EC101`, `EE101`, `HS101` | Official legacy pattern: `^[A-Z]{3}\d{4}$` (e.g., `CSE3131`, `CSE2033`, `EET2211`, `CHM1002`, `GEN1002`) | Replace or map via `legacy_synthetic_id` alias column — **never** present synthetic codes as official ITER codes. |
| Semester Assignments | Example: Operating Systems in Sem 4 (`CS204`), Compiler Design in Sem 5 (`CS304`), ML in Sem 7 (`CS402`), Data Mining in Sem 6 (`CS308`) | In official legacy lecture pages: `Design of Operating System` (`CSE4049`), `Programming Language and Compilers` (`CSE4021`), `Foundations of Machine Learning` (`CSE4032`) in **Sem 6**; `Data Mining` (`CSE4052`) & `Introduction to AI` (`CSE4033`) in **Sem 8**. | Verify exact `2026+2027` and `2024+2025` semester placement once official PDFs are supplied. |
| Regulation Versioning | Single flat `SEMESTERS_DATA` array (labeled "2026" in commit `5ab75ba` with no regulation model) | 5 distinct admission cohorts (`2021`, `2022`, `2023`, `2024+2025`, `2026+2027`) | Store each cohort under `academic_regulations`; students pick their admission batch. |
| Branch Codes | `SOA_BRANCHES` uses `CSE-CYS`, `CSE-DS`; ATS & Vault use legacy `IT`, `MECH`, `CIVIL` | Official pages use `CSE (CYSC)`, `CSE (DASC)`, `CSIT`, `ME`, `CE` | Normalize via `academic_programs` table with `legacy_code` aliases. |
| Granularity | `Subject -> Chapter` (no Units, Topics, Subtopics, L-T-P, COs, Books, Prerequisites, Source URL) | Required: `Unit -> Chapter -> Topic -> Subtopic` + full syllabus metadata | Migrate existing 54 CSE chapters into `study_materials` / draft `units` mapped to official subjects only after verification. |

---

## 8. Data Validation Report (Executed on `iter_soa_btech_cse_curriculum.json`)

Executed via automated Python validation script against [iter_soa_btech_cse_curriculum.json](file:///d:/Clg_placement_project/Career-Prep/data/iter_soa_btech_cse_curriculum.json):

| Validation Rule | Result | Details |
| --- | --- | --- |
| Valid UTF-8 JSON parse | **PASS** | `schemaVersion: "1.0.0"` |
| Official Programs Count | **PASS** | `11` programs (`btech-cse` flagged `isPrimaryTarget: true`) |
| Regulation Separation | **PASS** | `6` distinct regulation buckets (`5` cohort PDFs + `1` legacy HTML bucket), `mergedWithOtherVersions: false` |
| Semester Coverage (`1..8` & `year == ceil(sem/2)`) | **PASS** | `0` invalid semester assignments across all `48` regulation-semester slots |
| Duplicate Subject Codes Within Same Regulation | **PASS** | `0` duplicates |
| Subject Code Format (`^[A-Z]{3}\d{4}$`) | **PASS** | `0` invalid codes across all `16` collected subjects |
| Cross-Semester Subject Name Consistency | **PASS** | `0` inconsistencies |
| Missing Credits / L-T-P / Units / COs / Textbooks | **FLAGGED (EXPECTED)** | `16 / 16` legacy HTML subjects lack these fields (explicitly `null` / `[]`; **not fabricated**). `0` subjects yet extracted for `2021`–`2026+2027` Box PDFs (`canDownload: false`). |

---

## 9. Approved Workflow to Complete Official PDF Ingestion

When you are ready to populate the full unit-by-unit official syllabus without violating Box/ToS restrictions:

1. **Obtain Authorized PDFs:** Request official downloadable copies of `CSE catalogue.pdf` and `Academic Regulation.pdf` for the target admission cohort(s) (e.g., `2024+2025` and `2026+2027`) directly from ITER/SOA Department of CSE — or use PDFs legally downloaded via your authorized SOA student/faculty account.
2. **Stage Locally (Not in `src/`):** Place PDFs in a private staging directory (outside Git if copyrighted/restricted) and record SHA-256 checksums, exact revision date, and authorization source.
3. **Structured Extraction (PDF -> Staging JSON):** Run `pdfplumber` / `pymupdf` table extraction (already installed in local Python 3.12) to parse:
   - Semester-wise scheme tables (`code`, `name`, `courseType`, `electiveGroup`, `L`, `T`, `P`, `credits`, `prerequisites`).
   - Per-subject syllabus blocks (`courseObjectives`, `courseOutcomes`, `units[]`, `chapters[]`, `topics[]`, `subtopics[]`, `textbooks[]`, `referenceBooks[]`, `labComponents[]`, `assessmentStructure`).
4. **Automated Validation Gate:** Run schema + regex + credit-math (`L + T + P/2` verified against the cohort's official Academic Regulation PDF!) + duplicate checks. Reject any row missing `sourceDocument` + `sourcePageNumber` or containing `\u0000`.
5. **Human Faculty/Student Verification:** Review extracted diff in staging, mark verified rows `VERIFIED_OFFICIAL`, and import transactionally into PostgreSQL via `import_batches`.
