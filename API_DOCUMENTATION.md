# API Documentation (`API_DOCUMENTATION.md`)

> **Base URL:** `/api/v1` (local dev proxy: `http://localhost:5173/api/v1` → `http://localhost:4000/api/v1`)
> **Auth Mechanisms:** `HttpOnly` cookie `cs_session` (automatic in browser) **or** `Authorization: Bearer <token>`.
> **Error Format:** `{ "error": { "code": "ERROR_CODE", "message": "Human readable message" } }`
> **HTTP Statuses:** `200`, `201`, `204`, `400`, `401`, `403`, `404`, `409`, `413`, `429`, `500`.

---

## 1. System & Health

| Method | Path | Auth | Response |
| --- | --- | --- | --- |
| `GET` | `/health` | Public | `{ status: "ok", service, db, judgeExternalConfigured, timestamp }` |

## 2. Authentication (`/auth/*`) — Rate limited: 30 req/min/IP

| Method | Path | Auth | Request Body | Response |
| --- | --- | --- | --- | --- |
| `POST` | `/auth/register` | Public | `{ fullName, email, password (min 8), programId?, regulationId?, semesterNumber?, cgpa? }` | `201 { user, token }` + `Set-Cookie: cs_session` |
| `POST` | `/auth/login` | Public | `{ email, password }` | `200 { user, token }` + `Set-Cookie: cs_session` |
| `POST` | `/auth/logout` | Any | — | `200 { ok: true }` (clears cookie & deletes DB session) |
| `GET` | `/auth/me` | Auth | — | `200 { user: { id, email, fullName, roles } }` |

## 3. Academic Materials (Module 1)

| Method | Path | Auth | Params / Body | Response |
| --- | --- | --- | --- | --- |
| `GET` | `/catalog/academic` | Public | — | `{ universities, institutions, programs (11), regulations, materialCategories (8), outcomes }` |
| `GET` | `/catalog/regulations/:regId/semesters` | Public | — | `{ regulationId, semesters[] }` (with `subject_count`) |
| `GET` | `/me/academic-profile` | Auth | — | `{ profile }` |
| `PUT` | `/me/academic-profile` | Auth | `{ programId, regulationId, semesterNumber, cgpa?, admissionYear? }` | `{ ok, programId, regulationId, semesterId, semesterNumber, cgpa }` |
| `GET` | `/academic/subjects` | Public/Auth | `?regulationId=&semester=` (defaults to student's saved profile when signed in!) | `{ regulationId, semesterNumber, semester, subjects[] }` |
| `GET` | `/academic/subjects/:subjectId` | Public/Auth | — | `{ subject, units[], materials[], relatedProblems[], progress }` |
| `PUT` | `/me/topics/:topicId/progress` | Auth | `{ status: 'NOT_STARTED' \| 'IN_PROGRESS' \| 'COMPLETED' }` | `{ topicId, subjectId, status, topicsCompleted, topicsTotal, completionPct }` |

## 4. Tech Docs — Learning from Scratch (Module 2)

| Method | Path | Auth | Params / Body | Response |
| --- | --- | --- | --- | --- |
| `GET` | `/tech-docs/categories` | Public/Auth | — | `{ categories[] (19+), lastVisited }` |
| `GET` | `/tech-docs/technologies/:slug` | Public/Auth | — | `{ technology, learningPaths[], totalTopics }` |
| `GET` | `/tech-docs/topics/:slug` | Public/Auth | — | `{ topic, prevTopic, nextTopic, relatedTopics[] }` (records `last_visited_at` when signed in) |
| `PUT` | `/tech-docs/topics/:slug/progress` | Auth | `{ isCompleted: boolean }` | `{ topicId, isCompleted }` |

## 5. Coding Practice Arena (Rate limited: 40 req/min)

| Method | Path | Auth | Params / Body | Response |
| --- | --- | --- | --- | --- |
| `GET` | `/coding-questions` | Public/Auth | `?difficulty=&company=&q=` | `{ questions[], total }` |
| `GET` | `/coding-questions/:slug` | Public/Auth | — | `{ question (sampleTestCases ONLY; hidden excluded!), recentSubmissions[] }` |
| `POST` | `/coding-questions/:slug/submit` | Auth | `{ language, sourceCode, clientSandboxResult? }` | `201 { submissionId, verdict, passedCases, totalCases, runtimeMs, stderrSummary, sampleResults[] }` |
| `GET` | `/me/submissions` | Auth | — | `{ submissions[] }` (latest 50) |

*Verdicts:* `ACCEPTED`, `WRONG_ANSWER`, `RUNTIME_ERROR`, `QUEUED` (when `JUDGE0_API_URL` configured), `JUDGE_UNAVAILABLE` (for Python/C++/Java without external judge or SQL problems without seed DDL).

## 6. Interview Preparation (Module 3)

| Method | Path | Auth | Params / Body | Response |
| --- | --- | --- | --- | --- |
| `GET` | `/interview/categories` | Public | — | `{ categories[] (12) }` |
| `GET` | `/interview/questions` | Public | `?category=&topic=&difficulty=&q=&page=&limit=` | `{ questions[], pagination }` |
| `GET` | `/interview/random` | Public | `?category=&difficulty=&count=` | `{ questions[] }` (max 20) |
| `POST` | `/interview/mock-sessions` | Auth | `{ category?, difficulty?, count? }` | `201 { session }` |
| `POST` | `/interview/mock-sessions/:id/answer` | Auth | `{ questionId, userAnswer, selfRating }` | `{ sessionId, status, responses[], currentIndex }` |
| `GET` | `/me/mock-sessions` | Auth | — | `{ sessions[] }` |

## 7. Placement Studio (Module 4)

| Method | Path | Auth | Params / Body | Response |
| --- | --- | --- | --- | --- |
| `GET` | `/placement/companies` | Public | `?q=&branch=` | `{ companies[] }` (with `highestReportedPackageLpa`, `verificationStatus`) |
| `GET` | `/placement/companies/:slug` | Public/Auth | — | `{ company, roles, skills, records, questions, experiences (APPROVED only), codingProblems, recommendedDocs, prepChecklist, completedChecklistIds }` |
| `PUT` | `/placement/companies/:slug/checklist` | Auth | `{ completedIds: string[] }` | `{ companySlug, completedIds }` |
| `GET` | `/placement/experiences` | Public | `?company=` | `{ experiences[] }` (APPROVED only) |
| `POST` | `/placement/experiences` | Auth | `{ companyName, placementYear, roleOffered, overallExperience, difficulty?, interviewRounds?, aptitudeQuestions?, codingQuestions?, technicalQuestions?, hrQuestions?, preparationSuggestions? }` | `201 { id, moderationStatus: 'PENDING', message }` |
| `POST` | `/placement/reports` | Auth | `{ entityType, entityId, reason }` | `201 { id, status: 'OPEN', message }` |

## 8. ATS Resume Checker, Enhancer & Company Matching (Module 5) — Rate limited: 15 uploads/min

| Method | Path | Auth | Params / Body | Response |
| --- | --- | --- | --- | --- |
| `GET` | `/resumes` | Auth (owner) | — | `{ resumes[], policy }` |
| `POST` | `/resumes/upload` | Auth | `multipart/form-data` (`file`, `title?`, `resumeId?`) OR JSON `{ title, rawText, resumeId? }` | `201 { resumeId, versionId, versionNumber, parseStatus, parseWarning, rawText, report, companyMatches[] }` |
| `GET` | `/resumes/:id` | Auth (owner/admin) | — | `{ resume, versions[] }` (with analyses & matches) |
| `POST` | `/resumes/:id/versions` | Auth (owner) | `{ rawText, extractedProfileOverride? }` | `201 { resumeId, versionId, versionNumber, report, companyMatches[] }` |
| `DELETE` | `/resumes/:id` | Auth (owner) | — | `200 { ok: true, deletedId }` (deletes disk files + DB rows) |
| `POST` | `/resumes/analyze-preview` | Public | `{ rawText, cgpa?, branch? }` | `200 { report, companyMatches[] }` |

## 9. Unified Profile, Bookmarks & Global Search (Module 6)

| Method | Path | Auth | Params / Body | Response |
| --- | --- | --- | --- | --- |
| `GET` | `/me/profile` | Auth | — | `{ user, academicProfile, skills[], readiness, bookmarks[] }` |
| `PUT` | `/me/skills` | Auth | `{ skills: (string \| { name, type?, proficiency? })[] }` | `{ ok: true }` |
| `GET` | `/me/bookmarks` | Auth | — | `{ bookmarks[] }` |
| `POST` | `/me/bookmarks` | Auth | `{ bookmarkType, targetId, title, meta?, route? }` | `201 { id, ok: true }` |
| `DELETE` | `/me/bookmarks/:id` | Auth | — | `{ ok: true }` |
| `GET` | `/search` | Public | `?q=&limit=` | `{ query, results[] }` |

## 10. Admin & Moderation Console (Module 7)

| Method | Path | Role Required | Body / Params | Purpose |
| --- | --- | --- | --- | --- |
| `GET` | `/admin/overview` | `admin` / `moderator` | — | Entity KPI counts, resume policy, latest 25 audit logs |
| `POST` | `/admin/materials` | `admin` | `{ categoryCode, subjectId, title, ... }` | Add study material |
| `POST` | `/admin/technologies` | `admin` | `{ name, category, slug?, badge?, summary? }` | Add Tech Docs category |
| `POST` | `/admin/interview-questions` | `admin` | `{ categoryId, question, expectedAnswer, ... }` | Add interview Q&A |
| `POST` | `/admin/companies` | `admin` | `{ name, industry, minCgpa?, eligibleBranches[], requiredSkills[], ... }` | Add company + eligibility + skills |
| `GET` | `/admin/experiences` | `admin` / `moderator` | `?status=PENDING\|APPROVED\|REJECTED\|ALL` | List experiences for moderation |
| `PATCH` | `/admin/experiences/:id` | `admin` / `moderator` | `{ moderationStatus, isVerified?, moderatorNote? }` | Approve/verify/reject experience |
| `GET` | `/admin/reports` | `admin` / `moderator` | — | List open/resolved content reports |
| `PATCH` | `/admin/reports/:id` | `admin` / `moderator` | `{ status }` | Resolve/dismiss report |
| `PUT` | `/admin/resume-policy` | `admin` | `{ allowedExtensions[], maxFileSizeMb, retentionDays, aiFeedbackEnabled }` | Configure resume policies |
