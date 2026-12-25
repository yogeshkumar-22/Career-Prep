# Canonical Curriculum Data Schema (`CURRICULUM_DATA_SCHEMA.md`)

> **Version:** `1.0.0` · **Target Dataset:** [iter_soa_btech_cse_curriculum.json](file:///d:/Clg_placement_project/Career-Prep/data/iter_soa_btech_cse_curriculum.json)
> **Purpose:** Define the canonical, source-traceable interchange schema for academic curricula, syllabus hierarchies, study materials, and coding questions before database ingestion.

---

## 1. Ten-Level Academic Hierarchy

Every extracted curriculum record strictly conforms to this ordered hierarchy:

```text
University
  └── Institution
        └── AcademicProgram
              └── AcademicRegulation        (never merge cohorts without explicit approval)
                    └── Semester            (1..8; year = ceil(semesterNumber / 2))
                          └── Subject       (code, name, L-T-P, credits, COs, books)
                                └── Unit
                                      └── Chapter
                                            └── Topic
                                                  └── Subtopic
```

- **Traceability rule:** Every `AcademicRegulation`, `Subject`, `Unit`, `Chapter`, `Topic`, `Subtopic`, and `StudyMaterial` must carry provenance (`sourceUrl`, `sourceDocumentTitle`, `sourcePageNumber`, `collectedDate`, `verificationStatus`).
- **Immutability across cohorts:** Two admission cohorts (e.g., `2024+2025` vs `2026+2027`) may share a `Subject` code if identical, **or** create distinct `SubjectVersion` / `Subject` records keyed by `(regulationId, code)`. No regulation's syllabus may silently overwrite another's.

---

## 2. Verification State Machine

Allowed values for `verificationStatus`:

| Status | Meaning | Visible to Students? |
| --- | --- | --- |
| `PENDING_OFFICIAL_ACCESS` | Official source identified, document inaccessible (`canDownload: false` or awaiting PDF) | No (placeholder metadata only) |
| `SOURCE_DOCUMENT_VERIFIED_CONTENTS_PENDING` | Official PDF URL, Box file ID, size, and version verified; contents not yet extracted | Metadata only |
| `VERIFIED_OFFICIAL_LEGACY_PARTIAL` | Official HTML list verified, but regulation cohort year or syllabus units missing | Warning badge required |
| `UNCERTAIN_REGULATION_VERSION` | Subject code/name official, exact cohort unconfirmed | Warning badge required |
| `EXTRACTED_UNVERIFIED` | Parsed from PDF into staging; awaiting human QA | No (staging only) |
| `VERIFIED_OFFICIAL` | Cross-checked against official PDF page + human reviewer sign-off | Yes |
| `DEPRECATED` | Superseded by a newer regulation revision | Archived / read-only |

Transitions:
```text
PENDING_OFFICIAL_ACCESS -> SOURCE_DOCUMENT_VERIFIED_CONTENTS_PENDING -> EXTRACTED_UNVERIFIED -> VERIFIED_OFFICIAL -> DEPRECATED
```

---

## 3. Canonical JSON Field Specifications

### 3.1 Root Envelope

| Field | Type | Required | Constraints / Description |
| --- | --- | :---: | --- |
| `schemaVersion` | `string` | Yes | SemVer (e.g., `"1.0.0"`) |
| `datasetId` | `string` | Yes | Unique slug (`^[a-z0-9-]+$`) |
| `collectedAt` | `string` | Yes | ISO-8601 UTC timestamp |
| `collectedDate` | `string` | Yes | `YYYY-MM-DD` |
| `complianceNotice` | `object` | Yes | `robotsTxtChecked[]`, `accessRestrictionsRespected`, `boxDownloadPolicy`, `dataFabricationPolicy` |
| `university` | `University` | Yes | Root university entity |
| `institution` | `Institution` | Yes | Constituent college/faculty |
| `programs` | `AcademicProgram[]` | Yes | Official degree branches |
| `programOutcomesOfficial` | `object` | No | `peos[]`, `pos[]`, `csePsos[]` with source URLs |
| `academicRegulations` | `AcademicRegulation[]` | Yes | Strictly separated cohort regulations |

### 3.2 `Subject` Record (Complete Syllabus Schema)

| Field | Type | Nullable | Validation Rule |
| --- | --- | :---: | --- |
| `code` | `string` | No | Official ITER/SOA pattern `^[A-Z]{3}\d{4}$` (or explicitly flagged `legacy_synthetic` if staging existing demo content) |
| `name` | `string` | No | Trimmed, normalized whitespace, no trailing punctuation, 3–200 chars |
| `semesterNumber` | `integer` | No | `1 <= n <= 8` |
| `credits` | `number` | Yes* | `0.0 <= c <= 20.0`, step `0.5`; `null` if source does not publish it (*never invent*) |
| `lectureHours` (`L`) | `integer` | Yes | `>= 0` weekly contact hours |
| `tutorialHours` (`T`) | `integer` | Yes | `>= 0` weekly contact hours |
| `practicalHours` (`P`) | `integer` | Yes | `>= 0` weekly contact hours |
| `courseType` | `enum` | Yes | `CORE`, `LAB`, `INTEGRATED`, `ELECTIVE_DEPT`, `ELECTIVE_OPEN`, `PROJECT`, `SEMINAR`, `INTERNSHIP`, `HUMANITIES`, `BASIC_SCIENCE`, `AUDIT`, `MANDATORY` |
| `electiveClassification` | `string` | Yes | e.g., `"PE-I"`, `"OE-II"`, `"Core"`, or `null` |
| `hasLabComponent` | `boolean` | Yes | `true` / `false` / `null` |
| `prerequisites` | `string[]` | No | Array of official subject codes; empty `[]` if none or unknown |
| `courseObjectives` | `string[]` | No | Verbatim numbered objectives from syllabus PDF |
| `courseOutcomes` | `object[]` | No | `[{ code: "CO1", text: "...", bloomLevel: "Apply", mappedPos: ["PO1","PO2"] }]` |
| `units` | `Unit[]` | No | Ordered array (`unitNumber` 1..N) |
| `textbooks` | `BookRef[]` | No | `[{ title, authors, edition, publisher, year, isbn }]` |
| `referenceBooks` | `BookRef[]` | No | Same shape as `textbooks` |
| `assessmentStructure` | `object` | Yes | `{ midSemWeightPct, endSemWeightPct, internalWeightPct, labWeightPct }` — sum must equal `100` when all present |
| `sourceUrl` | `string` | Yes | Direct official URL (`https://...`) |
| `sourceDocumentTitle` | `string` | Yes | e.g., `"CSE catalogue.pdf"` |
| `sourcePageNumber` | `integer` | Yes | 1-indexed PDF page number |
| `collectedDate` | `string` | Yes | `YYYY-MM-DD` |
| `verificationStatus` | `enum` | No | From Section 2 |

### 3.3 `Unit -> Chapter -> Topic -> Subtopic`

```json
{
  "unitNumber": 1,
  "title": "Exact unit title from official syllabus",
  "lectureHours": 8,
  "chapters": [
    {
      "chapterNumber": 1,
      "title": "Chapter name",
      "topics": [
        {
          "slug": "binary-search-trees",
          "title": "Binary Search Trees",
          "estimatedReadMinutes": 15,
          "difficulty": "MEDIUM",
          "subtopics": [
            { "sortOrder": 1, "title": "BST insertion and deletion" },
            { "sortOrder": 2, "title": "Height-balanced AVL rotations" }
          ]
        }
      ]
    }
  ]
}
```

*(Shown purely as structural schema illustration — not extracted ITER data.)*

### 3.4 `StudyMaterial` Schema

| Field | Type | Required | Description |
| --- | --- | :---: | --- |
| `title` | `string` | Yes | Material title |
| `description` | `string` | No | Short summary |
| `categoryCode` | `enum` | Yes | `PDF_NOTES`, `LECTURE_NOTES`, `REFERENCE_DOC`, `VIDEO_LINK`, `EXTERNAL_RESOURCE`, `TEXT_EXPLANATION`, `PRACTICE_ASSIGNMENT`, `PREVIOUS_YEAR_QUESTION` |
| `subjectCode` | `string` | Yes | Mapped subject |
| `unitNumber` / `topicSlug` | `number`/`string` | No | Optional narrower scope |
| `fileUrl` / `externalUrl` | `string` | Conditional | At least one URL or `bodyMarkdown` required |
| `source` | `string` | Yes | Attribution (e.g., `"Faculty Notes"`, `"SOA Official Video"`, `"PYQ 2024"`) |
| `uploadedBy` | `UUID` | No | Author/faculty/admin user ID |
| `licenseNote` | `string` | No | Copyright/permission record |
| `verificationStatus` | `enum` | Yes | From Section 2 |
| `createdAt` / `updatedAt` | `ISO-8601` | Yes | Audit timestamps |

### 3.5 `CodingQuestion` Interchange Schema

| Field | Type | Required | Description |
| --- | --- | :---: | --- |
| `slug` | `string` | Yes | Unique problem identifier |
| `title` | `string` | Yes | Problem title |
| `statementMarkdown` | `string` | Yes | Complete problem statement |
| `difficulty` | `enum` | Yes | `EASY` \| `MEDIUM` \| `HARD` |
| `primarySubjectCode` | `string` | No | Optional primary academic subject link |
| `primaryUnitNumber` | `integer` | No | Optional unit link |
| `topicSlugs` | `string[]` | Yes | M:N mapping to curriculum/DSA topics |
| `subtopicIds` | `UUID[]` | No | Optional fine-grained subtopics |
| `tags` | `string[]` | No | e.g., `["sliding-window", "amazon-oa"]` |
| `constraintsMarkdown` | `string` | Yes | Input bounds & edge conditions |
| `inputFormat` / `outputFormat` | `string` | Yes | Explicit I/O specification |
| `supportedLanguages` | `string[]` | Yes | `["javascript", "python", "cpp", "java", "sql"]` |
| `editorialMarkdown` | `string` | No | Approach, proof, complexity analysis |
| `timeLimitMs` | `integer` | Yes | e.g., `2000` |
| `memoryLimitMb` | `integer` | Yes | e.g., `256` |
| `testCases` | `object[]` | Yes | `{ inputData, expectedOutput, isSample, sortOrder, explanation }` — **hidden cases (`isSample=false`) MUST never be serialized to student API responses.** |

---

## 4. Automated Validation Rules (ETL Gate)

Before any staging JSON is promoted to PostgreSQL, a validator enforces:

1. **Encoding & Sanitization:** Reject `\u0000` null bytes (note: existing `src/data/driveQuestionsAll.js` currently has **280 escaped `\u0000` bytes** that must be stripped before migration!). Reject invalid UTF-8 sequences.
2. **Duplicate Detection:**
   - Fail on duplicate `(regulationId, subject.code)`.
   - Warn on normalized-title similarity `>= 0.90` across different codes in the same regulation.
   - Deduplicate Q&A entries via normalized SHA-256 hash (existing repo has **17 duplicate question texts** in `INTERVIEW_QUESTIONS_BANK`).
3. **Subject Code Validation:** Enforce `^[A-Z]{3}\d{4}$` for official ITER/SOA subjects; flag any deviation (e.g., existing `CS101`).
4. **Semester & Year Checks:** Require `semesterNumber ∈ {1..8}` and `yearNumber === ceil(semesterNumber / 2)`.
5. **Credit & L-T-P Consistency:** Require `credits >= 0`, `L, T, P >= 0`, and check against the cohort's Academic Regulation credit formula (once regulation PDF is parsed) — flag mismatches for human review rather than auto-correcting.
6. **Completeness Checks:** Report missing `units`, `topics`, `courseOutcomes`, `textbooks`, `credits`, and `sourcePageNumber` explicitly (never auto-fill with defaults).
7. **Assessment Sum Check:** If `midSemWeightPct + endSemWeightPct + internalWeightPct + labWeightPct` are non-null, require sum `== 100`.
8. **URL & Safety Validation:** Allow only `https://` / `http://` schemes (block `javascript:`, `data:`). Verify `quiz.answerIndex` is strictly in `0..options.length - 1`.

---

## 5. Data Import / ETL Workflow

```mermaid
flowchart LR
    Src["Authorized Official PDF / JSON"] --> Hash["Compute SHA-256 & Register source_documents"]
    Hash --> Parse["Extract Tables & Syllabus Text (pdfplumber / pymupdf)"]
    Parse --> Clean["Normalize Whitespace & Strip Null Bytes"]
    Clean --> Validate["Run Automated Validation Rules (Section 4)"]
    Validate -->|"Errors Found"| Quarantine["Quarantine Report + Manual Fix (No Silent Fill)"]
    Validate -->|"Pass"| Stage["Human Review (Status: EXTRACTED_UNVERIFIED)"]
    Stage -->|"Reviewer Approves"| Import["Transactional Upsert via import_batches (Status: VERIFIED_OFFICIAL)"]
    Import --> DB[("PostgreSQL (Regulation-Scoped Rows)")]
    DB --> Cache["Invalidate Redis Curriculum Cache"]
```

- **Idempotency:** Every import uses natural business keys (`(regulation_id, code)` for subjects, `(subject_id, unit_number)` for units) inside a single PostgreSQL transaction tied to an `import_batches` audit row.
- **No destructive overwrites:** Deprecated subjects or prior regulations are flagged `DEPRECATED`, preserving historical student progress and transcript links.
