import { test, describe, before, after } from 'node:test';
import assert from 'node:assert/strict';
import zlib from 'node:zlib';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { openDatabase } from '../server/db.js';
import { runMigrations } from '../server/migrations/runner.js';
import { seedDatabase } from '../server/seed.js';
import { createAppServer } from '../server/app.js';
import { hashPassword } from '../server/auth.js';
import { CONFIG } from '../server/config.js';

let db;
let server;
let baseUrl;
let tempResumeDir;
let studentToken;
let studentBToken;
let adminToken;
let uploadedResumeId;
let pendingExpId;
let firstSem2SubjectId;
let firstTopicId;

async function req(method, urlPath, { body, token, headers = {} } = {}) {
  const hdrs = { ...headers };
  if (token) hdrs.Authorization = `Bearer ${token}`;
  let sendBody = body;
  if (body && !(body instanceof Buffer) && !(body instanceof FormData) && typeof body !== 'string') {
    hdrs['Content-Type'] = 'application/json';
    sendBody = JSON.stringify(body);
  }
  const res = await fetch(`${baseUrl}${urlPath}`, { method, headers: hdrs, body: sendBody });
  const text = await res.text();
  let json = null;
  try { json = JSON.parse(text); } catch { /* ignore */ }
  return { status: res.status, json, text, headers: res.headers };
}

function buildMinimalZipDocx(innerText) {
  const xml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>${
    innerText.split('\n').map((l) => `<w:p><w:r><w:t>${l.replace(/&/g, '&amp;').replace(/</g, '&lt;')}</w:t></w:r></w:p>`).join('')
  }</w:body></w:document>`;
  const filename = Buffer.from('word/document.xml', 'utf8');
  const uncompressed = Buffer.from(xml, 'utf8');
  const compressed = zlib.deflateRawSync(uncompressed);

  const lfh = Buffer.alloc(30);
  lfh.writeUInt32LE(0x04034b50, 0);
  lfh.writeUInt16LE(20, 4);
  lfh.writeUInt16LE(0, 6);
  lfh.writeUInt16LE(8, 8);
  lfh.writeUInt32LE(compressed.length, 18);
  lfh.writeUInt32LE(uncompressed.length, 22);
  lfh.writeUInt16LE(filename.length, 26);
  lfh.writeUInt16LE(0, 28);
  return Buffer.concat([lfh, filename, compressed]);
}

function buildMinimalFlatePdf(lines) {
  const contentStr = 'BT /F1 12 Tf 50 750 Td ' + lines.map((l) => `(${l.replace(/[()\\]/g, '')}) Tj 0 -16 Td`).join(' ') + ' ET';
  const compressed = zlib.deflateSync(Buffer.from(contentStr, 'latin1'));
  return Buffer.concat([
    Buffer.from(`%PDF-1.4\n1 0 obj\n<< /Length ${compressed.length} /Filter /FlateDecode >>\nstream\n`, 'latin1'),
    compressed,
    Buffer.from('\nendstream\nendobj\n%%EOF', 'latin1'),
  ]);
}

function buildMultipart(fieldName, filename, contentType, fileBuf, extraFields = {}) {
  const boundary = '----TestBoundary12345';
  const parts = [];
  for (const [k, v] of Object.entries(extraFields)) {
    parts.push(Buffer.from(`--${boundary}\r\nContent-Disposition: form-data; name="${k}"\r\n\r\n${v}\r\n`));
  }
  parts.push(Buffer.from(`--${boundary}\r\nContent-Disposition: form-data; name="${fieldName}"; filename="${filename}"\r\nContent-Type: ${contentType}\r\n\r\n`));
  parts.push(fileBuf);
  parts.push(Buffer.from(`\r\n--${boundary}--\r\n`));
  return { body: Buffer.concat(parts), contentType: `multipart/form-data; boundary=${boundary}` };
}

before(async () => {
  tempResumeDir = fs.mkdtempSync(path.join(os.tmpdir(), 'campusstack-test-'));
  CONFIG.resumeStorageDir = tempResumeDir;
  db = openDatabase(':memory:');
  runMigrations(db);
  await seedDatabase(db);

  // Create test admin account strictly in memory test DB
  const adminId = 'test-admin-id';
  db.prepare('INSERT INTO users (id, email, password_hash, full_name) VALUES (?, ?, ?, ?)').run(
    adminId, 'admin@test.local', hashPassword('AdminTestPass!99'), 'Test Admin'
  );
  for (const rc of ['admin', 'moderator', 'student']) {
    const r = db.prepare('SELECT id FROM roles WHERE code = ?').get(rc);
    db.prepare('INSERT INTO user_roles (user_id, role_id) VALUES (?, ?)').run(adminId, r.id);
  }

  server = createAppServer(db);
  await new Promise((resolve) => server.listen(0, resolve));
  const { port } = server.address();
  baseUrl = `http://127.0.0.1:${port}`;
});

after(async () => {
  await new Promise((resolve) => server.close(resolve));
  db.close();
  fs.rmSync(tempResumeDir, { recursive: true, force: true });
});

describe('CampusStack Full-Stack API Integration Tests', () => {
  test('1. Health check, student registration, login, and invalid credentials', async () => {
    const health = await req('GET', '/api/v1/health');
    assert.equal(health.status, 200);
    assert.equal(health.json.status, 'ok');

    const reg = await req('POST', '/api/v1/auth/register', {
      body: { fullName: 'Aarav Test', email: 'aarav@test.local', password: 'Password123!', programId: 'btech-cse', semesterNumber: 2, cgpa: 8.4 },
    });
    assert.equal(reg.status, 201);
    assert.ok(reg.json.token);
    studentToken = reg.json.token;

    const regB = await req('POST', '/api/v1/auth/register', {
      body: { fullName: 'Other Student', email: 'other@test.local', password: 'Password123!', programId: 'btech-cse', semesterNumber: 3 },
    });
    assert.equal(regB.status, 201);
    studentBToken = regB.json.token;

    const badLogin = await req('POST', '/api/v1/auth/login', {
      body: { email: 'aarav@test.local', password: 'WrongPassword' },
    });
    assert.equal(badLogin.status, 401);

    const adminLogin = await req('POST', '/api/v1/auth/login', {
      body: { email: 'admin@test.local', password: 'AdminTestPass!99' },
    });
    assert.equal(adminLogin.status, 200);
    adminToken = adminLogin.json.token;
  });

  test('2. Academic Materials dynamically loads student Semester 2 subjects & tracks progress', async () => {
    const subs = await req('GET', '/api/v1/academic/subjects', { token: studentToken });
    assert.equal(subs.status, 200);
    assert.equal(subs.json.semesterNumber, 2);
    assert.ok(subs.json.subjects.length >= 6);
    firstSem2SubjectId = subs.json.subjects[0].id;

    const detail = await req('GET', `/api/v1/academic/subjects/${encodeURIComponent(firstSem2SubjectId)}`, { token: studentToken });
    assert.equal(detail.status, 200);
    assert.ok(detail.json.units.length >= 1);
    firstTopicId = detail.json.units[0].chapters[0].topics[0].id;

    const prog = await req('PUT', `/api/v1/me/topics/${encodeURIComponent(firstTopicId)}/progress`, {
      token: studentToken,
      body: { status: 'COMPLETED' },
    });
    assert.equal(prog.status, 200);
    assert.equal(prog.json.completionPct > 0, true);
  });

  test('3. Official ITER/SOA regulations remain strictly separated from reference seed', async () => {
    const cat = await req('GET', '/api/v1/catalog/academic');
    assert.equal(cat.status, 200);
    assert.equal(cat.json.programs.length, 11);
    const legacySubs = await req('GET', '/api/v1/academic/subjects?regulationId=btech-cse-reg-legacy-video-pages&semester=4');
    assert.equal(legacySubs.status, 200);
    assert.equal(legacySubs.json.subjects.length, 5);
    assert.ok(legacySubs.json.subjects.some((s) => s.code === 'CSE3131'));
  });

  test('4. Tech Docs serves 21 categories (incl. original 19), full 16-topic Python path, and persists progress', async () => {
    const cats = await req('GET', '/api/v1/tech-docs/categories', { token: studentToken });
    assert.equal(cats.status, 200);
    assert.equal(cats.json.categories.length, 21);
    assert.ok(cats.json.totals.publishedTopics >= 95);
    assert.ok(cats.json.totals.verifiedResources >= 50);

    const pyTree = await req('GET', '/api/v1/tech-docs/technologies/lang-python', { token: studentToken });
    assert.equal(pyTree.status, 200);
    const pyFundTopics = pyTree.json.learningPaths[0].modules[0].chapters[0].topics;
    assert.equal(pyFundTopics.length, 16);

    const topicRes = await req('GET', '/api/v1/tech-docs/topics/py-variables', { token: studentToken });
    assert.equal(topicRes.status, 200);
    assert.ok(topicRes.json.prevTopic);
    assert.ok(topicRes.json.nextTopic);

    const done = await req('PUT', '/api/v1/tech-docs/topics/py-variables/progress', {
      token: studentToken,
      body: { isCompleted: true },
    });
    assert.equal(done.status, 200);
    assert.equal(done.json.isCompleted, true);
  });

  test('5. Interview Prep serves 12 categories, cleaned Q&As, random practice, and mock sessions', async () => {
    const cats = await req('GET', '/api/v1/interview/categories');
    assert.equal(cats.status, 200);
    assert.equal(cats.json.categories.length, 12);

    const list = await req('GET', '/api/v1/interview/questions?page=1&limit=10');
    assert.equal(list.status, 200);
    assert.ok(list.json.pagination.total >= 750);

    const rand = await req('GET', '/api/v1/interview/random?count=5');
    assert.equal(rand.status, 200);
    assert.equal(rand.json.questions.length, 5);

    const mock = await req('POST', '/api/v1/interview/mock-sessions', {
      token: studentToken,
      body: { count: 3 },
    });
    assert.equal(mock.status, 201);
    const q0 = mock.json.session.questions[0];
    const ans = await req('POST', `/api/v1/interview/mock-sessions/${mock.json.session.id}/answer`, {
      token: studentToken,
      body: { questionId: q0.id, userAnswer: 'My answer', selfRating: 'CONFIDENT' },
    });
    assert.equal(ans.status, 200);
    assert.equal(ans.json.responses.length, 1);
  });

  test('6. Coding Arena hides hidden test cases, executes real SQLite SQL, blocks DDL, and rejects fake Py/C++ passes', async () => {
    const qRes = await req('GET', '/api/v1/coding-questions/two-sum-ledger');
    assert.equal(qRes.status, 200);
    assert.equal(qRes.json.question.sampleTestCases.length, 2);
    assert.ok(qRes.json.question.totalTestCaseCount >= 4);

    // Valid SQL runs genuinely in ephemeral :memory: SQLite!
    const sqlOk = await req('POST', '/api/v1/coding-questions/sql-second-max-salary/submit', {
      token: studentToken,
      body: { language: 'sql', sourceCode: 'SELECT MAX(salary) FROM Employees WHERE salary < (SELECT MAX(salary) FROM Employees);' },
    });
    assert.equal(sqlOk.status, 201);
    assert.equal(sqlOk.json.verdict, 'ACCEPTED');
    assert.equal(sqlOk.json.passedCases, 3);

    // Disallowed DDL blocked!
    const sqlDrop = await req('POST', '/api/v1/coding-questions/sql-second-max-salary/submit', {
      token: studentToken,
      body: { language: 'sql', sourceCode: 'DROP TABLE Employees;' },
    });
    assert.equal(sqlDrop.json.verdict, 'RUNTIME_ERROR');

    // Python without Judge0 NEVER fakes ACCEPTED!
    const pySub = await req('POST', '/api/v1/coding-questions/two-sum-ledger/submit', {
      token: studentToken,
      body: { language: 'python', sourceCode: 'def solve(a, b):\n  x = 1\n  y = 2\n  return [0, 1]\n' },
    });
    assert.equal(pySub.json.verdict, 'JUDGE_UNAVAILABLE');
  });

  test('7. Resume PDF & DOCX upload, validation, non-fabricating enhancer, owner isolation & delete', async () => {
    // Reject spoofed PDF magic bytes
    const fakePdf = buildMultipart('file', 'bad.pdf', 'application/pdf', Buffer.from('not a pdf'), { title: 'Spoof' });
    const badRes = await req('POST', '/api/v1/resumes/upload', {
      token: studentToken,
      body: fakePdf.body,
      headers: { 'Content-Type': fakePdf.contentType },
    });
    assert.equal(badRes.status, 400);

    // Real Flate-compressed PDF
    const pdfBuf = buildMinimalFlatePdf([
      'Aarav Test',
      'aarav@test.local | +91-9876543210 | github.com/aarav',
      'EDUCATION',
      'B.Tech CSE - 8.4 CGPA',
      'SKILLS',
      'Python, C++, SQL, React, Git, Docker, Redis',
      'PROJECTS',
      '- Worked on building a campus portal using React and SQL.',
    ]);
    const pdfForm = buildMultipart('file', 'aarav_resume.pdf', 'application/pdf', pdfBuf, { title: 'Aarav PDF' });
    const pdfRes = await req('POST', '/api/v1/resumes/upload', {
      token: studentToken,
      body: pdfForm.body,
      headers: { 'Content-Type': pdfForm.contentType },
    });
    assert.equal(pdfRes.status, 201);
    assert.equal(pdfRes.json.parseStatus, 'OK');
    assert.ok(pdfRes.json.report.disclaimer.includes('NOT reproduce'));
    // Ensure enhancer did NOT invent fake percentages!
    const wb = pdfRes.json.report.weakBullets[0];
    assert.ok(wb.suggested.includes('[add real outcome/metric'));
    assert.ok(!/\d+%/.test(wb.suggested));
    uploadedResumeId = pdfRes.json.resumeId;

    // Real DOCX ZIP/XML
    const docxBuf = buildMinimalZipDocx('Aarav Test\naarav@test.local\nEDUCATION\nB.Tech CSE 8.4 CGPA\nSKILLS\nPython, SQL, Java, Git\nPROJECTS\n- Made a student notes web app using Python and SQL.');
    const docxForm = buildMultipart('file', 'aarav_resume.docx', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', docxBuf, { title: 'Aarav DOCX' });
    const docxRes = await req('POST', '/api/v1/resumes/upload', {
      token: studentToken,
      body: docxForm.body,
      headers: { 'Content-Type': docxForm.contentType },
    });
    assert.equal(docxRes.status, 201);
    assert.equal(docxRes.json.parseStatus, 'OK');

    // Explainable company matches returned
    assert.ok(pdfRes.json.companyMatches.length >= 8);
    assert.ok(['ELIGIBLE', 'POTENTIALLY_ELIGIBLE', 'NOT_ELIGIBLE', 'INSUFFICIENT_INFORMATION'].includes(pdfRes.json.companyMatches[0].eligibilityStatus));

    // RBAC isolation: Student B MUST get 403 accessing Student A's resume!
    const forbidden = await req('GET', `/api/v1/resumes/${uploadedResumeId}`, { token: studentBToken });
    assert.equal(forbidden.status, 403);

    // Delete works for owner
    const del = await req('DELETE', `/api/v1/resumes/${uploadedResumeId}`, { token: studentToken });
    assert.equal(del.status, 200);
  });

  test('8. Placement Studio, experience moderation, RBAC 403, admin company creation & audit logs', async () => {
    const comps = await req('GET', '/api/v1/placement/companies?q=atlassian');
    assert.equal(comps.status, 200);
    assert.equal(comps.json.companies.length, 1);
    assert.equal(comps.json.companies[0].verificationStatus, 'UNVERIFIED_SAMPLE_SEED');

    // Student submits experience -> PENDING (hidden publicly)
    const expSub = await req('POST', '/api/v1/placement/experiences', {
      token: studentToken,
      body: {
        companyName: 'Atlassian',
        placementYear: 2026,
        roleOffered: 'SDE Intern',
        interviewRounds: ['OA', 'Technical'],
        codingQuestions: ['Rate limiter problem'],
        overallExperience: 'Clear coding and values discussion.',
        difficulty: 'Hard',
      },
    });
    assert.equal(expSub.status, 201);
    assert.equal(expSub.json.moderationStatus, 'PENDING');
    pendingExpId = expSub.json.id;

    const pubBefore = await req('GET', '/api/v1/placement/experiences');
    assert.ok(!pubBefore.json.experiences.some((e) => e.id === pendingExpId));

    // Student CANNOT access admin endpoints
    const studentAdminTry = await req('PATCH', `/api/v1/admin/experiences/${pendingExpId}`, {
      token: studentToken,
      body: { moderationStatus: 'APPROVED', isVerified: true },
    });
    assert.equal(studentAdminTry.status, 403);

    // Admin approves & verifies -> NOW visible publicly
    const approve = await req('PATCH', `/api/v1/admin/experiences/${pendingExpId}`, {
      token: adminToken,
      body: { moderationStatus: 'APPROVED', isVerified: true },
    });
    assert.equal(approve.status, 200);
    const pubAfter = await req('GET', '/api/v1/placement/experiences');
    assert.ok(pubAfter.json.experiences.some((e) => e.id === pendingExpId));

    // Admin adds a new company
    const newComp = await req('POST', '/api/v1/admin/companies', {
      token: adminToken,
      body: { name: 'Acme Test Corp', industry: 'Cloud', minCgpa: 7.5, eligibleBranches: ['CSE', 'CSIT'], requiredSkills: ['python', 'sql'], sourceLabel: 'Test Notice' },
    });
    assert.equal(newComp.status, 201);

    // Unified profile & search
    const prof = await req('GET', '/api/v1/me/profile', { token: studentToken });
    assert.equal(prof.status, 200);
    assert.equal(prof.json.readiness.dsa.solved, 1);
    assert.equal(prof.json.readiness.techDocs.completed, 1);

    const search = await req('GET', '/api/v1/search?q=python');
    assert.equal(search.status, 200);
    assert.ok(search.json.results.length >= 3);

    const ov = await req('GET', '/api/v1/admin/overview', { token: adminToken });
    assert.equal(ov.status, 200);
    assert.ok(ov.json.recentAuditLogs.length >= 3);
  });

  test('9. Tech Docs KB v2: 17 sections, canonical reuse in Academic Materials, search, and hidden drafts', async () => {
    // Rich canonical topic returns structured content, examples, exercises, prereqs, mapped subjects & external refs
    const arrTopic = await req('GET', '/api/v1/tech-docs/topics/dsa-arrays', { token: studentToken });
    assert.equal(arrTopic.status, 200);
    assert.ok(arrTopic.json.topic.structuredContent?.introduction);
    assert.ok(arrTopic.json.topic.structuredContent?.definition);
    assert.ok(arrTopic.json.topic.examples.length >= 2);
    assert.ok(arrTopic.json.topic.exercises.length >= 1);
    assert.ok(arrTopic.json.topic.prerequisites.length >= 1);
    assert.ok(arrTopic.json.topic.mappedSubjects.length >= 1);
    assert.ok(arrTopic.json.topic.externalResources.length >= 1);

    // Search filters by query & difficulty
    const srch = await req('GET', '/api/v1/tech-docs/search?q=binary&difficulty=Beginner');
    assert.equal(srch.status, 200);
    assert.ok(srch.json.items.some((i) => i.slug === 'dsa-searching'));

    // Academic subject returns linked canonical Tech Docs (zero duplication!)
    const subDetail = await req('GET', `/api/v1/academic/subjects/${encodeURIComponent(firstSem2SubjectId)}`, { token: studentToken });
    assert.equal(subDetail.status, 200);
    assert.ok(Array.isArray(subDetail.json.canonicalTechDocs));
    assert.ok(subDetail.json.canonicalTechDocs.length >= 1);

    // Unapproved IN_REVIEW draft topic is hidden from students (404) but visible to admin
    const draftStudent = await req('GET', '/api/v1/tech-docs/topics/be-graphql-vs-rest-draft', { token: studentToken });
    assert.equal(draftStudent.status, 404);
    const draftAdmin = await req('GET', '/api/v1/tech-docs/topics/be-graphql-vs-rest-draft', { token: adminToken });
    assert.equal(draftAdmin.status, 200);
    assert.equal(draftAdmin.json.topic.workflowStatus, 'IN_REVIEW');
  });

  test('10. Admin Tech Docs CMS: RBAC, Draft->Review->Approve->Publish, versioning, discovery & quality report', async () => {
    // Student blocked from Admin CMS
    const deny = await req('GET', '/api/v1/admin/tech-docs/topics', { token: studentToken });
    assert.equal(deny.status, 403);

    // Create topic in DRAFT
    const created = await req('POST', '/api/v1/admin/tech-docs/topics', {
      token: adminToken,
      body: {
        title: 'Test Cache Invalidation Note',
        chapterId: 'dchap-be-rest',
        level: 'Intermediate',
        explanation: 'Original explanation about cache invalidation strategies and TTL safety.',
        codeLanguage: 'javascript',
        codeExample: 'console.log("cache-ok");',
        expectedOutput: 'cache-ok',
        workflowStatus: 'DRAFT',
      },
    });
    assert.equal(created.status, 201);
    const slug = created.json.slug;

    // Invalid jump DRAFT -> PUBLISHED rejected!
    const badJump = await req('POST', `/api/v1/admin/tech-docs/topics/${slug}/transition`, {
      token: adminToken,
      body: { toStatus: 'PUBLISHED' },
    });
    assert.equal(badJump.status, 400);

    // Update topic -> bumps version & snapshots v1
    const upd = await req('PATCH', `/api/v1/admin/tech-docs/topics/${slug}`, {
      token: adminToken,
      body: { title: 'Test Cache Invalidation Guide', changeSummary: 'Clarified title' },
    });
    assert.equal(upd.status, 200);
    assert.equal(upd.json.versionNumber, 2);
    const vers = await req('GET', `/api/v1/admin/tech-docs/topics/${slug}/versions`, { token: adminToken });
    assert.equal(vers.status, 200);
    assert.equal(vers.json.versions.length, 1);

    // Valid transition chain: DRAFT -> IN_REVIEW -> APPROVED -> PUBLISHED
    assert.equal((await req('POST', `/api/v1/admin/tech-docs/topics/${slug}/transition`, { token: adminToken, body: { toStatus: 'IN_REVIEW' } })).status, 200);
    assert.equal((await req('POST', `/api/v1/admin/tech-docs/topics/${slug}/transition`, { token: adminToken, body: { toStatus: 'APPROVED' } })).status, 200);
    assert.equal((await req('POST', `/api/v1/admin/tech-docs/topics/${slug}/transition`, { token: adminToken, body: { toStatus: 'PUBLISHED' } })).status, 200);

    // Now visible to students!
    assert.equal((await req('GET', `/api/v1/tech-docs/topics/${slug}`, { token: studentToken })).status, 200);

    // Register external metadata link -> starts IN_REVIEW -> approve & publish
    const addRes = await req('POST', '/api/v1/admin/tech-docs/resources', {
      token: adminToken,
      body: {
        title: 'Example Official Reference Test',
        canonicalUrl: 'https://docs.python.org/3/library/index.html',
        sourceId: 'src-python-docs',
        category: 'Python',
        metadataDescription: 'Official Python Standard Library index metadata link.',
      },
    });
    assert.equal(addRes.status, 201);
    assert.equal(addRes.json.workflowStatus, 'IN_REVIEW');
    assert.equal((await req('PATCH', `/api/v1/admin/tech-docs/resources/${addRes.json.id}/review`, { token: adminToken, body: { workflowStatus: 'PUBLISHED' } })).status, 200);

    // Dynamic query generation + live validation report
    const disc = await req('POST', '/api/v1/admin/tech-docs/discover', {
      token: adminToken,
      body: { mode: 'QUERY_GENERATION', programId: 'btech-cse', limit: 25 },
    });
    assert.equal(disc.status, 200);
    assert.ok(disc.json.summary.totalQueriesGenerated >= 10);

    const valRep = await req('GET', '/api/v1/admin/tech-docs/validation-report', { token: adminToken });
    assert.equal(valRep.status, 200);
    assert.equal(valRep.json.summary.missingLicenseTopicCount, 0);
    assert.equal(valRep.json.summary.licensingIssueCount, 0);
    assert.equal(valRep.json.summary.prerequisiteCycleCount, 0);
    assert.equal(valRep.json.summary.brokenInternalProblemLinks, 0);
    assert.equal(valRep.json.summary.orphanedTopicCount, 0);
  });
});
