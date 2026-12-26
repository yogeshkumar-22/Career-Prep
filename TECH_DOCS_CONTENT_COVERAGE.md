# Tech Docs Content Coverage & Quality Validation Report (`TECH_DOCS_CONTENT_COVERAGE.md`)

**Generated From Live SQLite Audit:** [techDocsValidator.js](file:///d:/Clg_placement_project/Career-Prep/server/services/techDocsValidator.js) & [verify_doc_examples.mjs](file:///d:/Clg_placement_project/Career-Prep/scripts/verify_doc_examples.mjs)
**Date:** 2026-12-25

---

## 1. Executive Coverage Metrics (Exact Database Counts)

| Metric | Count | Notes |
| --- | ---: | --- |
| Technology Categories | **21** | Original 19 + `Cloud Computing` + `Cybersecurity` |
| Standalone & Mastery Learning Paths | **36** | Decoupled from semester restrictions |
| Canonical Documentation Topics | **98** | `97` `PUBLISHED`, `1` `IN_REVIEW` draft (`be-graphql-vs-rest-draft`) |
| Topics With Original Structured 17-Section Content | **98 / 98** | `0` awaiting structured content |
| Topics With Linked External References | **98 / 98** | `223` `topic_resources` edges |
| Standalone Topics (no direct academic mapping required) | **29** | e.g., deep language/framework tracks |
| B.Tech CSE Subjects Mapped (Total) | **64 / 64** | **`0` unmapped!** (`248` `topic_subject_mappings` edges) |
| — `CAMPUSSTACK-REF` CSE Subjects | **48 / 48** | `186` canonical reuse edges |
| — Official `LEGACY-VIDEO-PAGES` CSE Subjects (Sem 4/6/8) | **16 / 16** | `62` canonical reuse edges (no invented syllabus units!) |
| Curriculum Topics in B.Tech CSE (`topics` table) | **54** | Across `CAMPUSSTACK-REF` units |
| Verified External Resource Links | **56** | `52` `PUBLISHED`, `4` `IN_REVIEW`, **`0` failed**, **`0` unchecked** |
| Authored Multi-Language Code Examples | **100** | **`72` compiler/runtime verified verbatim**; `28` conceptual/static |
| Practice Exercises & Knowledge-Check MCQs | **127** | `KNOWLEDGE_CHECK`, `PRACTICE`, `CODING_LINK` |
| Prerequisite DAG Edges | **73** | **`0` cycles detected** |
| Related-Topic Graph Edges | **126** | Cross-technology knowledge graph |

---

## 2. Technology-by-Technology Breakdown (`21` Categories)

| Slug | Technology | Learning Paths | Total Topics | Published |
| --- | --- | ---: | ---: | ---: |
| `prog-fundamentals` | Programming Fundamentals | 2 | 7 | 7 |
| `lang-c` | C Programming | 1 | 3 | 3 |
| `lang-cpp` | C++ (Modern C++20) | 1 | 3 | 3 |
| `lang-java` | Java (Java 21) | 1 | 3 | 3 |
| `lang-python` | Python Programming | 2 | 19 | 19 |
| `lang-js` | JavaScript (ES2024) | 1 | 3 | 3 |
| `cs-dsa` | Data Structures & Algorithms | 2 | 13 | 13 |
| `cs-oop` | Object-Oriented Programming | 2 | 2 | 2 |
| `cs-dbms` | Database Management Systems | 2 | 5 | 5 |
| `cs-os` | Operating Systems | 2 | 4 | 4 |
| `cs-cn` | Computer Networks | 2 | 3 | 3 |
| `cs-coa` | Computer Org & Architecture | 2 | 3 | 3 |
| `cs-se` | Software Engineering | 2 | 2 | 2 |
| `web-dev` | Web Development & React | 2 | 6 | 6 |
| `backend-dev` | Backend Development | 2 | 4 | 3 (`1` `IN_REVIEW`) |
| `lang-sql` | SQL & Database Development | 2 | 5 | 5 |
| `tools-git` | Git & GitHub | 2 | 2 | 2 |
| `tech-sysdesign` | System Design | 2 | 4 | 4 |
| `tech-aiml` | AI & Machine Learning | 2 | 3 | 3 |
| `tech-cloud` | Cloud Computing & DevOps | 1 | 2 | 2 |
| `tech-cybersecurity` | Cybersecurity & AppSec | 1 | 2 | 2 |

---

## 3. Code Example Verification Breakdown (`100` Total)

| Verification Method | Verified Verbatim (`is_verified_output`) | Count |
| --- | :---: | ---: |
| `EXECUTED_PYTHON` (Python 3.12) | Yes (`1`) | **34** |
| `EXECUTED_NODE` (Node.js v24) | Yes (`1`) | **20** |
| `EXECUTED_SQLITE` (in-memory `node:sqlite`) | Yes (`1`) | **6** |
| `EXECUTED_JAVA` (JDK 21 `javac`/`java`) | Yes (`1`) | **5** |
| `EXECUTED_GPP` (MinGW `g++ -std=c++20`) | Yes (`1`) | **4** |
| `EXECUTED_GCC` (MinGW `gcc -std=c11`) | Yes (`1`) | **3** |
| `CONCEPTUAL` (HTML/CSS/Bash/comments) | No (`0`) | 14 |
| `STATIC_REVIEW` (legacy mismatches / MinGW header / schema-less SQL) | No (`0`) | 14 |

> **Honest Note on Legacy `src/data/docsAndInterviewData.js` Examples (Preserved Untouched):**
> Offline execution caught **4 formatting/value mismatches** and **4 compile/run gaps** strictly inside pre-existing v2 legacy examples (0 in the 46 newly authored KB topics!):
> 1. `lang-python-intermediate`: legacy expected string says `Top 'a': 2` while actual Python 3.12 `Counter` outputs **`Top 'a': 3`**.
> 2. `lang-c-expert`, `lang-js-beginner`, `lang-js-expert`: newline/space formatting differences vs raw console output.
> 3. `lang-cpp-intermediate`: WinLibs MinGW 14.2 `<bits/stdc++.h>` fails locally on missing `bits/messages_members.h`.
> 4. `lang-sql-beginner`, `lang-sql-intermediate`, `lang-sql-expert`: reference pre-existing tables (`students`, `campus_offers`) without inline `CREATE TABLE` DDL.
> All 8 remain honestly flagged `is_verified_output = 0` (`STATIC_REVIEW`) rather than falsely marked verified.

---

## 4. Automated Quality & Compliance Checks

| Check | Result |
| --- | ---: |
| Duplicate Topic Titles | **0** |
| Duplicate Resource URLs | **0** |
| Failed External URL Checks | **0** |
| Unchecked External URLs | **0** |
| Topics Missing License | **0** |
| Licensing Policy Violations | **0** |
| Broken Internal Coding Problem Links | **0** |
| Prerequisite DAG Cycles | **0** |
| Orphaned Topics | **0** |
| Unmapped B.Tech CSE Subjects | **0** |

---

## 5. Honest Remaining Content Gaps

- Official ITER/SOA **2021–2026+2027 downloadable syllabus PDFs** remain preview-only on SOA Box (`canDownload: false`), so exact unit-by-unit topic mapping for those cohorts awaits authorized PDF access.
- Depth expansion candidates for future authoring batches: **C** (`3` topics), **C++** (`3`), **Java** (`3`), **JavaScript** (`3`), **OOP** (`2`), **SE** (`2`), **Git** (`2`), **Cloud** (`2`), and **Cybersecurity** (`2`) can grow from starter/core mastery paths into 12–16 topic zero-to-expert tracks like Python (`19`) and DSA (`13`).
- `4` external references and `1` draft topic (`be-graphql-vs-rest-draft`) are intentionally pending human review in the Admin CMS queue.
