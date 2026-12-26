import crypto from 'node:crypto';
import { CONFIG } from './config.js';
import { openDatabase, runInTransaction, stripNullBytes } from './db.js';
import { runMigrations } from './migrations/runner.js';
import { hashPassword } from './auth.js';
import { loadExistingRepoDatasets } from './seedData/loadExistingData.js';
import { ALL_19_TECH_CATEGORIES, PYTHON_FUNDAMENTALS_TOPICS, EXTRA_TECH_MODULES } from './seedData/techDocsCatalog.js';
import { seedTechDocsKnowledgeBase } from './seedData/seedTechDocsKB.js';

// Real SQLite seed DDL + expected rows for all 8 SQL coding challenges so SQL runs genuinely!
const SQL_SANDBOX_DEFS = {
  'sql-second-max-salary': {
    ddl: `CREATE TABLE Employees (id INT, name TEXT, salary INT);
INSERT INTO Employees VALUES (100,'Jennifer',4400),(101,'Michael',13000),(103,'Den',11000);`,
    cases: [
      {
        ddl: `CREATE TABLE Employees (id INT, name TEXT, salary INT); INSERT INTO Employees VALUES (100,'Jennifer',4400),(101,'Michael',13000),(103,'Den',11000);`,
        expected: [[11000]],
        label: '3 employees -> 11000',
        isSample: 1,
      },
      {
        ddl: `CREATE TABLE Employees (id INT, name TEXT, salary INT); INSERT INTO Employees VALUES (1,'A',5000),(2,'B',5000);`,
        expected: [[null]],
        label: 'All equal salaries -> NULL',
        isSample: 1,
      },
      {
        ddl: `CREATE TABLE Employees (id INT, name TEXT, salary INT); INSERT INTO Employees VALUES (1,'A',100),(2,'B',200),(3,'C',300);`,
        expected: [[200]],
        label: '3 ascending -> 200',
        isSample: 0,
      },
    ],
  },
  'sql-duplicate-emails': {
    ddl: `CREATE TABLE Person (id INT, email TEXT);
INSERT INTO Person VALUES (1,'a@b.com'),(2,'c@d.com'),(3,'a@b.com');`,
    cases: [
      {
        ddl: `CREATE TABLE Person (id INT, email TEXT); INSERT INTO Person VALUES (1,'a@b.com'),(2,'c@d.com'),(3,'a@b.com');`,
        expected: [['a@b.com']],
        label: '1 duplicate email',
        isSample: 1,
      },
      {
        ddl: `CREATE TABLE Person (id INT, email TEXT); INSERT INTO Person VALUES (1,'x@y.com'),(2,'z@y.com');`,
        expected: [],
        label: 'No duplicates',
        isSample: 1,
      },
    ],
  },
  'sql-earn-more-than-manager': {
    ddl: `CREATE TABLE Employee (id INT, name TEXT, salary INT, managerId INT);
INSERT INTO Employee VALUES (1,'Joe',70000,3),(2,'Henry',80000,4),(3,'Sam',60000,NULL),(4,'Max',90000,NULL);`,
    cases: [
      {
        ddl: `CREATE TABLE Employee (id INT, name TEXT, salary INT, managerId INT); INSERT INTO Employee VALUES (1,'Joe',70000,3),(2,'Henry',80000,4),(3,'Sam',60000,NULL),(4,'Max',90000,NULL);`,
        expected: [['Joe']],
        label: 'Joe earns more than Sam',
        isSample: 1,
      },
      {
        ddl: `CREATE TABLE Employee (id INT, name TEXT, salary INT, managerId INT); INSERT INTO Employee VALUES (1,'Alice',50000,NULL);`,
        expected: [],
        label: 'Only CEO row',
        isSample: 1,
      },
    ],
  },
};

const INTERVIEW_CATEGORIES = [
  { slug: 'technical', name: 'Technical Interview Questions', desc: 'General core CS & engineering concepts asked across technical rounds.' },
  { slug: 'hr', name: 'HR Interview Questions', desc: 'Behavioral, STAR stories, motivation, and culture-fit questions.' },
  { slug: 'coding', name: 'Coding Interview Questions', desc: 'Problem-solving patterns, dry runs, and coding round prompts.' },
  { slug: 'dsa', name: 'Data Structures and Algorithms', desc: 'Arrays, strings, linked lists, trees, graphs, greedy, and DP.' },
  { slug: 'oop', name: 'OOP Interview Questions', desc: 'Encapsulation, inheritance, polymorphism, abstraction, and SOLID.' },
  { slug: 'dbms', name: 'DBMS Interview Questions', desc: 'Normalization, ACID, transactions, locks, and indexing.' },
  { slug: 'os', name: 'Operating Systems Questions', desc: 'Processes, threads, scheduling, deadlocks, paging, and thrashing.' },
  { slug: 'cn', name: 'Computer Networks Questions', desc: 'OSI, TCP/UDP, DNS, TLS, HTTP, and congestion control.' },
  { slug: 'sql', name: 'SQL Questions', desc: 'Joins, subqueries, GROUP BY, CTEs, window functions, and NULL traps.' },
  { slug: 'system-design', name: 'System Design Questions', desc: 'Caching, load balancing, sharding, queues, and rate limiters.' },
  { slug: 'aptitude', name: 'Aptitude and Logical Reasoning', desc: 'Quantitative aptitude, probability, combinatorics, and puzzles.' },
  { slug: 'project-based', name: 'Project-Based Interview Questions', desc: 'Architecture trade-offs, debugging stories, and resume deep-dives.' },
];

const EXTRA_INTERVIEW_QUESTIONS = [
  {
    id: 'iq-apt-1',
    category: 'aptitude',
    topic: 'Aptitude',
    difficulty: 'Core',
    title: 'Two-hour clock angle problem',
    question: 'What is the smaller angle between the hour and minute hands of a clock at 3:15?',
    answer: 'At 3:15 the minute hand is at 90 degrees (15 * 6). The hour hand moves 0.5 degrees per minute, so at 3:15 it is at 3 * 30 + 15 * 0.5 = 97.5 degrees. The angle between them is 7.5 degrees.',
    explanation: 'Formula: |30H - 5.5M|.',
  },
  {
    id: 'iq-apt-2',
    category: 'aptitude',
    topic: 'Aptitude',
    difficulty: 'Medium',
    title: '25 horses minimum races puzzle',
    question: 'You have 25 horses and a 5-lane track (no stopwatch). What is the minimum number of races needed to find the top 3 fastest horses?',
    answer: '7 races: run 5 group races (5 races), race the 5 winners (race 6) to find #1 overall, then race the 5 remaining candidates that could still be #2 or #3 (race 7).',
    explanation: 'Eliminates any horse beaten by at least 3 others.',
  },
  {
    id: 'iq-proj-1',
    category: 'project-based',
    topic: 'Projects',
    difficulty: 'Core',
    title: 'Explain your project architecture end-to-end',
    question: 'Walk me through the architecture, data flow, and biggest trade-off in one project from your resume.',
    answer: 'Cover: 1) Problem & users, 2) Component diagram (UI, API, DB, external services), 3) One key engineering decision (e.g., SQLite vs PostgreSQL, indexing, caching) with pros/cons, and 4) What you would improve for 10x traffic.',
    explanation: 'Interviewers test genuine ownership over buzzwords.',
  },
  {
    id: 'iq-proj-2',
    category: 'project-based',
    topic: 'Projects',
    difficulty: 'Medium',
    title: 'Production bug & root-cause analysis',
    question: 'Describe the hardest bug you encountered while building a project and how you verified the fix.',
    answer: 'State the observable symptom, the hypothesis-driven debugging steps (logs, reproduction case, profiler/SQL EXPLAIN), the exact root cause, the fix applied, and the automated regression test added afterward.',
    explanation: 'Avoid blaming libraries or teammates; focus on systematic diagnosis.',
  },
];

function mapQuestionCategory(topic) {
  const t = String(topic || '').toLowerCase();
  if (t.includes('hr') || t.includes('behavioral')) return 'hr';
  if (t === 'sql') return 'sql';
  if (t === 'dbms') return 'dbms';
  if (t === 'os') return 'os';
  if (t === 'cn') return 'cn';
  if (t === 'oop') return 'oop';
  if (t === 'dsa') return 'dsa';
  if (t.includes('system design')) return 'system-design';
  if (t.includes('aptitude')) return 'aptitude';
  if (t.includes('project')) return 'project-based';
  return 'technical';
}

function stableId(prefix, key) {
  const hash = crypto.createHash('sha256').update(`${prefix}:${key}`).digest('hex').slice(0, 24);
  return `${prefix}_${hash}`;
}

export async function seedDatabase(db) {
  const data = await loadExistingRepoDatasets();
  const stats = {};

  runInTransaction(db, () => {
    // 1. Roles
    const insertRole = db.prepare('INSERT OR IGNORE INTO roles (code, description) VALUES (?, ?)');
    insertRole.run('student', 'Standard student access to learning, practice, resume, and personal profile');
    insertRole.run('moderator', 'Can review and moderate student-submitted placement experiences and reports');
    insertRole.run('admin', 'Full administrative management across academic, docs, interview, placement, and policy modules');

    // Optional env-configured admin/moderator accounts (NEVER hardcoded passwords!)
    const ensureAccount = (email, password, fullName, roleCodes) => {
      if (!email || !password) return;
      const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(email);
      const userId = existing ? existing.id : crypto.randomUUID();
      if (!existing) {
        db.prepare('INSERT INTO users (id, email, password_hash, full_name) VALUES (?, ?, ?, ?)').run(
          userId,
          email.toLowerCase(),
          hashPassword(password),
          fullName
        );
      }
      for (const rc of roleCodes) {
        const role = db.prepare('SELECT id FROM roles WHERE code = ?').get(rc);
        if (role) {
          db.prepare('INSERT OR IGNORE INTO user_roles (user_id, role_id) VALUES (?, ?)').run(userId, role.id);
        }
      }
    };
    ensureAccount(CONFIG.adminSeedEmail, CONFIG.adminSeedPassword, 'Platform Admin', ['admin', 'moderator', 'student']);
    ensureAccount(CONFIG.moderatorSeedEmail, CONFIG.moderatorSeedPassword, 'Content Moderator', ['moderator', 'student']);

    // 2. Default system settings (Resume System policy)
    const defaultPolicy = {
      allowedExtensions: ['pdf', 'docx', 'txt'],
      maxFileSizeMb: CONFIG.maxUploadMb,
      retentionDays: 180,
      aiFeedbackEnabled: CONFIG.aiProviderEnabled && CONFIG.aiApiKeyPresent,
      aiDisclosure: 'External AI feedback is disabled unless explicitly enabled and consented to by the student.',
    };
    db.prepare(`
      INSERT OR IGNORE INTO system_settings (key, value_json) VALUES ('resume_policy', ?)
    `).run(JSON.stringify(defaultPolicy));

    // 3. Material Categories (all 8 requested types)
    const matCats = [
      ['PDF_NOTES', 'PDF Notes', 'Downloadable or linked PDF lecture handbooks and notes'],
      ['LECTURE_NOTES', 'Lecture Notes', 'Structured unit/topic lecture notes'],
      ['REFERENCE_DOC', 'Reference Document', 'Official syllabus, regulation, or technical reference docs'],
      ['VIDEO_LINK', 'Video Link', 'Recorded lecture or tutorial video links'],
      ['EXTERNAL_RESOURCE', 'External Resource', 'Curated external documentation or academic portal links'],
      ['TEXT_EXPLANATION', 'Text Explanation', 'Built-in markdown chapter notes and worked examples'],
      ['PRACTICE_ASSIGNMENT', 'Practice Assignment', 'Lab sheets, viva prompts, and problem sets'],
      ['PREVIOUS_YEAR_QUESTION', 'Previous-Year Question', 'Verified past mid-sem / end-sem question papers'],
    ];
    const insMatCat = db.prepare('INSERT OR IGNORE INTO material_categories (code, label, description) VALUES (?, ?, ?)');
    for (const [code, label, desc] of matCats) insMatCat.run(code, label, desc);
    const matCatIdByCode = Object.fromEntries(
      db.prepare('SELECT id, code FROM material_categories').all().map((r) => [r.code, r.id])
    );

    // 4. Official University -> Institution -> 11 Programs -> PEO/PO/PSO
    const off = data.iterOfficialRegistry;
    db.prepare(`
      INSERT OR IGNORE INTO universities (id, code, name, city, state, country, website_url, verification_status)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      off.university.id, off.university.code, off.university.name,
      off.university.city, off.university.state, off.university.country,
      off.university.officialWebsite, off.university.verificationStatus
    );

    db.prepare(`
      INSERT OR IGNORE INTO institutions (id, university_id, code, name, role_title, website_url, verification_status)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).run(
      off.institution.id, off.institution.universityId, off.institution.code,
      off.institution.name, off.institution.role, off.institution.officialWebsite,
      off.institution.verificationStatus
    );

    const insProg = db.prepare(`
      INSERT OR IGNORE INTO academic_programs
      (id, institution_id, degree, code, legacy_code_aliases_json, name, program_group, duration_years, total_semesters)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    for (const p of off.programs) {
      const aliases = p.existingRepoBranchId && p.existingRepoBranchId !== p.code ? [p.existingRepoBranchId] : [];
      if (p.code === 'CSIT') aliases.push('IT');
      if (p.code === 'ME') aliases.push('MECH');
      if (p.code === 'CE') aliases.push('CIVIL');
      insProg.run(
        p.id, p.institutionId, p.degree, p.code, JSON.stringify([...new Set(aliases)]),
        p.name, p.group, p.durationYears, p.totalSemesters
      );
    }

    // PEO / PO / CSE PSO
    const insPO = db.prepare(`
      INSERT OR IGNORE INTO program_outcomes (id, program_id, outcome_type, code, title, statement, source_url)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);
    for (const peo of off.programOutcomesOfficial.peos) {
      insPO.run(stableId('po', `btech-cse-PEO-${peo.code}`), 'btech-cse', 'PEO', peo.code, null, peo.text, off.programOutcomesOfficial.peoSourceUrl);
    }
    for (const po of off.programOutcomesOfficial.pos) {
      insPO.run(stableId('po', `btech-cse-PO-${po.code}`), 'btech-cse', 'PO', po.code, po.title, po.text, off.programOutcomesOfficial.peoSourceUrl);
    }
    for (const pso of off.programOutcomesOfficial.csePsos) {
      insPO.run(stableId('po', `btech-cse-PSO-${pso.code}`), 'btech-cse', 'PSO', pso.code, null, pso.text, off.programOutcomesOfficial.psoSourceUrl);
    }

    // 5. Official Regulations + Source Documents + 16 Legacy Official CSE Subjects
    const insSrcDoc = db.prepare(`
      INSERT OR IGNORE INTO source_documents
      (id, title, source_url, index_page_url, external_file_id, file_size_bytes, source_version, can_download, license_note)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    const insReg = db.prepare(`
      INSERT OR IGNORE INTO academic_regulations
      (id, program_id, code, label, admission_batches_json, is_latest_published, is_reference_seed, curriculum_source_doc_id, regulation_source_doc_id, verification_status, notes)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    const insSem = db.prepare(`
      INSERT OR IGNORE INTO semesters (id, regulation_id, semester_number, year_number, title, summary, is_published)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);
    const insSub = db.prepare(`
      INSERT OR IGNORE INTO subjects
      (id, regulation_id, code, name, overview, credits, lecture_hours, tutorial_hours, practical_hours, course_type, source_doc_id, source_url, verification_status)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    const insSubSem = db.prepare(`
      INSERT OR IGNORE INTO subject_semesters (id, semester_id, subject_id, is_mandatory, display_order)
      VALUES (?, ?, ?, ?, ?)
    `);

    for (const reg of off.academicRegulations) {
      let curDocId = null;
      let regDocId = null;
      if (reg.curriculumDocument) {
        curDocId = stableId('srcdoc', reg.curriculumDocument.boxFileId);
        insSrcDoc.run(
          curDocId, reg.curriculumDocument.title, reg.curriculumDocument.url,
          reg.sourceIndexUrl, reg.curriculumDocument.boxFileId, reg.curriculumDocument.itemSizeBytes,
          reg.curriculumDocument.boxVersionCount, reg.curriculumDocument.canDownload ? 1 : 0,
          'Official SOA Box preview-only document (canDownload=false).'
        );
      }
      if (reg.regulationDocument) {
        regDocId = stableId('srcdoc', reg.regulationDocument.boxFileId);
        insSrcDoc.run(
          regDocId, reg.regulationDocument.title, reg.regulationDocument.url,
          reg.regulationDocument.sourceIndexUrl, reg.regulationDocument.boxFileId, reg.regulationDocument.itemSizeBytes,
          reg.regulationDocument.boxVersionCount, reg.regulationDocument.canDownload ? 1 : 0,
          'Official SOA Box preview-only document (canDownload=false).'
        );
      }

      insReg.run(
        reg.id, reg.programId, reg.id.replace('btech-cse-reg-', '').toUpperCase(),
        reg.label, JSON.stringify(reg.admissionBatches), reg.isLatestPublished ? 1 : 0, 0,
        curDocId, regDocId, reg.verificationStatus, reg.notes || null
      );

      for (const sem of reg.semesters) {
        const semId = `${reg.id}-sem-${sem.semesterNumber}`;
        insSem.run(
          semId, reg.id, sem.semesterNumber, sem.yearNumber,
          `Semester ${sem.semesterNumber}`,
          sem.subjects.length ? `Verified legacy HTML subject list (${sem.subjects.length} subjects).` : 'Official PDF contents pending authorized access.',
          sem.subjects.length > 0 ? 1 : 0
        );
        sem.subjects.forEach((s, idx) => {
          const subId = stableId('sub', `${reg.id}-${s.code}`);
          insSub.run(
            subId, reg.id, s.code, s.name,
            `Official ITER/SOA legacy subject listing (${s.sourceDocumentTitle}). Credits, L-T-P, COs, and units are pending official PDF access.`,
            s.credits, s.lectureHours, s.tutorialHours, s.practicalHours, s.courseType,
            null, s.sourceUrl, s.verificationStatus
          );
          insSubSem.run(stableId('ss', `${semId}-${subId}`), semId, subId, 1, idx + 1);
        });
      }
    }

    // 6. Seed existing CampusStack Reference Curriculum (clearly marked UNVERIFIED reference seed!)
    // Preserves ALL existing Semester 1-8 study notes, code blocks, viva Qs, and MCQ quizzes!
    const insUnit = db.prepare(`
      INSERT OR IGNORE INTO units (id, subject_id, unit_number, title, summary, verification_status)
      VALUES (?, ?, ?, ?, ?, ?)
    `);
    const insChap = db.prepare(`
      INSERT OR IGNORE INTO chapters (id, unit_id, chapter_number, title, summary)
      VALUES (?, ?, ?, ?, ?)
    `);
    const insTopic = db.prepare(`
      INSERT OR IGNORE INTO topics
      (id, chapter_id, slug, title, sort_order, estimated_read_minutes, difficulty, key_takeaways_json, notes_markdown, code_title, code_example, code_output, viva_questions_json, quiz_json, linked_doc_slug, linked_problem_slug, linked_interview_topic)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    const insMat = db.prepare(`
      INSERT OR IGNORE INTO study_materials
      (id, category_id, subject_id, unit_id, topic_id, title, description, body_markdown, external_url, source_attribution, size_label, verification_status)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const topicSlugBySubject = new Map();
    let refSubjectsCount = 0;
    let refTopicsCount = 0;
    const allProgramsByRepoId = new Map(off.programs.map((p) => [p.existingRepoBranchId, p]));

    for (const branch of data.SOA_BRANCHES) {
      const prog = allProgramsByRepoId.get(branch.id);
      if (!prog) continue;
      const refRegId = `${prog.id}-reg-campusstack-ref`;
      insReg.run(
        refRegId, prog.id, 'CAMPUSSTACK-REF',
        `${branch.name} — CampusStack Study Reference (Unverified vs Official ITER PDF)`,
        JSON.stringify([2026]), 0, 1, null, null, 'UNCERTAIN_REGULATION_VERSION',
        'Existing study-guide reference curriculum migrated from src/data/. Course codes and semester placements should be reconciled once official downloadable ITER PDFs are imported.'
      );

      const sems = data.getSemestersForBranch(branch.id);
      for (const sem of sems) {
        const semId = `${refRegId}-sem-${sem.semNumber}`;
        insSem.run(semId, refRegId, sem.semNumber, sem.year, sem.title, sem.summary, 1);

        sem.subjects.forEach((sub, sIdx) => {
          const subId = stableId('refsub', `${refRegId}-${sub.id}`);
          insSub.run(
            subId, refRegId, sub.code, sub.name,
            `Study reference module for ${sub.name}. Course code (${sub.code}) is a CampusStack reference code pending reconciliation against official ITER catalogue PDF.`,
            sub.credits ?? null, null, null, null, 'CORE', null, null, 'UNCERTAIN_REGULATION_VERSION'
          );
          insSubSem.run(stableId('ss', `${semId}-${subId}`), semId, subId, 1, sIdx + 1);
          refSubjectsCount++;

          // Map each existing chapter into Unit 1 -> Chapter N -> Topic
          const unitId = stableId('unit', `${subId}-u1`);
          insUnit.run(unitId, subId, 1, 'Core Study Reference Unit', `Study notes and practice checkpoints for ${sub.name}.`, 'UNCERTAIN_REGULATION_VERSION');

          sub.chapters.forEach((ch, cIdx) => {
            const chapId = stableId('chap', `${unitId}-c${cIdx + 1}`);
            insChap.run(chapId, unitId, cIdx + 1, ch.title, `${ch.readTime || '10 min'} read`);

            const topicId = stableId('topic', `${chapId}-${ch.id}`);
            const readMins = parseInt(String(ch.readTime || '10'), 10) || 10;
            insTopic.run(
              topicId, chapId, ch.id, ch.title, cIdx + 1, readMins, 'Medium',
              JSON.stringify(ch.keyTakeaways || []),
              (ch.notes || []).join('\n\n'),
              ch.codeTitle || null, ch.code || null, ch.output || null,
              JSON.stringify(ch.vivaQuestions || []),
              JSON.stringify(ch.quiz || []),
              ch.linkedDocId || null,
              ch.linkedProblemId || null,
              ch.linkedInterviewTopic || null
            );
            refTopicsCount++;

            if (branch.id === 'CSE') {
              topicSlugBySubject.set(ch.id, { topicId, subjectId: subId, unitId });
            }

            // Attach text explanation material
            insMat.run(
              stableId('mat', `text-${topicId}`),
              matCatIdByCode.TEXT_EXPLANATION, subId, unitId, topicId,
              `${ch.title} — Study Notes`,
              `Concept summary, worked example, and key takeaways for ${sub.name}.`,
              (ch.notes || []).join('\n\n'),
              null, 'CampusStack Study Reference', ch.readTime || null, 'UNCERTAIN_REGULATION_VERSION'
            );

            // Attach viva questions as practice assignment
            if ((ch.vivaQuestions || []).length > 0) {
              insMat.run(
                stableId('mat', `viva-${topicId}`),
                matCatIdByCode.PRACTICE_ASSIGNMENT, subId, unitId, topicId,
                `${ch.title} — Viva & Exam Questions`,
                'Self-test oral and short-answer prompts.',
                ch.vivaQuestions.map((q, i) => `${i + 1}. ${q}`).join('\n'),
                null, 'CampusStack Study Reference', null, 'UNCERTAIN_REGULATION_VERSION'
              );
            }
          });
        });
      }
    }

    // Attach 14 Drive PDF study materials to relevant CSE reference subjects
    const cseRefRegId = 'btech-cse-reg-campusstack-ref';
    const findCseSubjectByKeyword = (kw) =>
      db.prepare(`SELECT id FROM subjects WHERE regulation_id = ? AND lower(name) LIKE ? LIMIT 1`).get(cseRefRegId, `%${kw.toLowerCase()}%`)?.id;

    const fallbackCseSub = db.prepare(`SELECT id FROM subjects WHERE regulation_id = ? LIMIT 1`).get(cseRefRegId)?.id;
    for (const res of data.PLACEMENT_DRIVE_RESOURCES) {
      let targetSub = null;
      if (res.category.includes('DBMS') || res.linkedDocId === 'lang-sql') targetSub = findCseSubjectByKeyword('database');
      else if (res.linkedDocId === 'lang-java') targetSub = findCseSubjectByKeyword('java');
      else if (res.linkedDocId === 'lang-python') targetSub = findCseSubjectByKeyword('python');
      else if (res.linkedInterviewTopic === 'OS') targetSub = findCseSubjectByKeyword('operating');
      else if (res.linkedInterviewTopic === 'CN') targetSub = findCseSubjectByKeyword('network');
      else if (res.linkedInterviewTopic === 'Data Science') targetSub = findCseSubjectByKeyword('machine learning') || findCseSubjectByKeyword('data mining');
      else if (res.linkedInterviewTopic === 'DSA') targetSub = findCseSubjectByKeyword('data structures');
      else targetSub = findCseSubjectByKeyword('interview') || fallbackCseSub;

      if (targetSub) {
        insMat.run(
          stableId('mat', `drive-${res.id}`),
          matCatIdByCode.PDF_NOTES, targetSub, null, null,
          res.title, res.summary, null, res.url,
          'Google Drive Study Vault (External Link)', res.size, 'EXTERNAL_UNVERIFIED'
        );
      }
    }

    stats.refSubjectsCount = refSubjectsCount;
    stats.refTopicsCount = refTopicsCount;

    // 7. Coding Questions + Test Cases (sample vs hidden!) + Topic mappings
    const insQ = db.prepare(`
      INSERT OR IGNORE INTO coding_questions
      (id, slug, display_number, title, statement_markdown, difficulty, topic_label, primary_subject_id, primary_unit_id, input_format, output_format, constraints_json, hints_json, tags_json, company_slugs_json, supported_languages_json, starter_code_json, editorial_markdown, time_target, space_target, fn_name, is_sql, sql_seed_ddl, sql_checks_json)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    const insTC = db.prepare(`
      INSERT OR IGNORE INTO question_test_cases (id, question_id, sort_order, is_sample, input_json, expected_json, explanation)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);
    const insQT = db.prepare(`
      INSERT OR IGNORE INTO question_topics (question_id, topic_id, is_primary) VALUES (?, ?, ?)
    `);

    const dsaSubId = findCseSubjectByKeyword('data structures');
    const dbmsSubId = findCseSubjectByKeyword('database');

    for (const p of data.CODING_PROBLEMS) {
      const qId = stableId('cq', p.id);
      const sqlDef = p.isSql ? SQL_SANDBOX_DEFS[p.id] : null;
      const supportedLangs = p.isSql
        ? (sqlDef ? ['sql', 'javascript'] : ['javascript'])
        : Object.keys(p.starterCode || {});
      const primarySub = p.isSql ? dbmsSubId : dsaSubId;

      insQ.run(
        qId, p.id, Number(p.number) || null, p.title, p.description,
        p.difficulty, p.topic, primarySub || null, null,
        (p.examples?.[0]?.input) || 'See function signature',
        (p.examples?.[0]?.output) || 'See expected return value',
        JSON.stringify(p.constraints || []),
        JSON.stringify(p.hints || []),
        JSON.stringify(p.askedTags || []),
        JSON.stringify(p.companies || []),
        JSON.stringify(supportedLangs),
        JSON.stringify(p.starterCode || {}),
        (p.hints || []).join('\n\n'),
        p.timeTarget || null, p.spaceTarget || null,
        p.fnName || 'solve', p.isSql ? 1 : 0,
        sqlDef ? sqlDef.ddl : null,
        JSON.stringify(p.sqlChecks || [])
      );

      if (sqlDef) {
        sqlDef.cases.forEach((sc, idx) => {
          insTC.run(
            stableId('tc', `${p.id}-sql-${idx}`),
            qId, idx + 1, sc.isSample,
            JSON.stringify({ ddl: sc.ddl }),
            JSON.stringify(sc.expected),
            sc.label
          );
        });
      } else {
        (p.testCases || []).forEach((tc, idx) => {
          insTC.run(
            stableId('tc', `${p.id}-${idx}`),
            qId, idx + 1, idx < 2 ? 1 : 0,
            JSON.stringify(tc.args),
            JSON.stringify(tc.expected),
            p.examples?.[idx]?.explanation || null
          );
        });
      }

      // Connect problems to matching reference CSE topics
      for (const [, info] of topicSlugBySubject.entries()) {
        if (info.subjectId === primarySub) {
          insQT.run(qId, info.topicId, 1);
          break;
        }
      }
    }
    stats.codingQuestions = data.CODING_PROBLEMS.length;

    // 8. Tech Docs — All 19 categories + Full 16-topic Python Fundamentals path
    const insTech = db.prepare(`
      INSERT OR IGNORE INTO technologies (id, slug, category, name, badge, summary, sort_order)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);
    const insLP = db.prepare(`
      INSERT OR IGNORE INTO learning_paths (id, technology_id, slug, title, level, description, sort_order)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);
    const insMod = db.prepare(`
      INSERT OR IGNORE INTO learning_modules (id, learning_path_id, module_number, title)
      VALUES (?, ?, ?, ?)
    `);
    const insDC = db.prepare(`
      INSERT OR IGNORE INTO documentation_chapters (id, learning_module_id, chapter_number, title)
      VALUES (?, ?, ?, ?)
    `);
    const insDT = db.prepare(`
      INSERT OR IGNORE INTO documentation_topics
      (id, chapter_id, slug, title, sort_order, level, explanation_md, syntax_block, code_language, code_example, expected_output, step_by_step_json, practical_example, common_mistakes_json, interview_questions_json, related_problem_slugs_json, related_topic_slugs_json, subtopics_json)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const existingDocsById = new Map(data.TECH_DOCS_DATA.map((d) => [d.id, d]));
    const codeLangMap = {
      'lang-c': 'c', 'lang-cpp': 'cpp', 'lang-java': 'java', 'lang-python': 'python',
      'lang-js': 'javascript', 'lang-sql': 'sql', 'web-dev': 'javascript', 'backend-dev': 'javascript',
      'tools-git': 'bash', 'tech-aiml': 'python', 'cs-dsa': 'javascript', 'cs-oop': 'javascript',
    };

    let docTopicCount = 0;
    ALL_19_TECH_CATEGORIES.forEach((cat, idx) => {
      const techId = cat.slug;
      insTech.run(techId, cat.slug, cat.category, cat.name, cat.badge, cat.summary, idx + 1);

      // Special full 16-topic Python Fundamentals path!
      if (cat.slug === 'lang-python') {
        const lpId = 'lp-python-fundamentals';
        insLP.run(lpId, techId, 'python-fundamentals', 'Python Fundamentals (Zero to Confident)', 'Beginner', 'Complete step-by-step path starting with zero coding background.', 1);
        const modId = 'mod-python-core';
        insMod.run(modId, lpId, 1, 'Core Python Foundations');
        const chapId = 'dchap-python-fundamentals';
        insDC.run(chapId, modId, 1, 'Python Fundamentals');

        PYTHON_FUNDAMENTALS_TOPICS.forEach((t, tIdx) => {
          insDT.run(
            t.slug, chapId, t.slug, t.title, tIdx + 1, t.level,
            t.explanation, t.syntax, 'python', t.code, t.output,
            JSON.stringify(t.steps), t.practical, JSON.stringify(t.mistakes),
            JSON.stringify(t.interviews), JSON.stringify(t.relatedProblems),
            JSON.stringify([]), JSON.stringify(t.subtopics)
          );
          docTopicCount++;
        });
      }

      // Migrate existing 3-level TECH_DOCS_DATA if mapped
      const mappedExisting =
        existingDocsById.get(cat.slug) ||
        (cat.slug === 'web-dev' ? existingDocsById.get('tech-react') : null);
      if (mappedExisting) {
        const lpId = `lp-${cat.slug}-mastery`;
        insLP.run(lpId, techId, 'mastery-track', `${mappedExisting.name} — Mastery Track`, 'All Levels', mappedExisting.summary, cat.slug === 'lang-python' ? 2 : 1);
        const modId = `mod-${cat.slug}-mastery`;
        insMod.run(modId, lpId, 1, 'Beginner to Expert Guide');
        ['Beginner', 'Intermediate', 'Expert'].forEach((lvl, lIdx) => {
          const lv = mappedExisting.levels?.[lvl];
          if (!lv) return;
          const chapId = `dchap-${cat.slug}-${lvl.toLowerCase()}`;
          insDC.run(chapId, modId, lIdx + 1, `${lvl}: ${lv.title}`);
          const tSlug = `${cat.slug}-${lvl.toLowerCase()}`;
          insDT.run(
            tSlug, chapId, tSlug, lv.title, 1, lvl,
            lv.overview, null, codeLangMap[cat.slug] || 'text', lv.code, lv.output,
            JSON.stringify(lv.points || []), null, JSON.stringify(lv.pitfall ? [lv.pitfall] : []),
            JSON.stringify([]), JSON.stringify([]), JSON.stringify([]), JSON.stringify([])
          );
          docTopicCount++;
        });
      } else if (EXTRA_TECH_MODULES[cat.slug]) {
        const lpId = `lp-${cat.slug}-basics`;
        insLP.run(lpId, techId, 'fundamentals', `${cat.name} Fundamentals`, 'Beginner', cat.summary, 1);
        const modId = `mod-${cat.slug}-basics`;
        insMod.run(modId, lpId, 1, 'Core Concepts');
        const chapId = `dchap-${cat.slug}-intro`;
        insDC.run(chapId, modId, 1, 'Getting Started');
        EXTRA_TECH_MODULES[cat.slug].forEach((t, tIdx) => {
          insDT.run(
            t.slug, chapId, t.slug, t.title, tIdx + 1, t.level,
            t.explanation, t.syntax, codeLangMap[cat.slug] || 'text', t.code, t.output,
            JSON.stringify(t.steps), t.practical, JSON.stringify(t.mistakes),
            JSON.stringify(t.interviews), JSON.stringify(t.relatedProblems),
            JSON.stringify([]), JSON.stringify(t.subtopics)
          );
          docTopicCount++;
        });
      }
    });
    stats.techCategories = ALL_19_TECH_CATEGORIES.length;
    stats.docTopics = docTopicCount;

    // 9. Interview Categories (12) + Cleaned Interview Questions Bank (strip \u0000, drop noise/dups!)
    const insIC = db.prepare(`INSERT OR IGNORE INTO interview_categories (id, slug, name, description, sort_order) VALUES (?, ?, ?, ?, ?)`);
    INTERVIEW_CATEGORIES.forEach((c, idx) => insIC.run(c.slug, c.slug, c.name, c.desc, idx + 1));

    const insIQ = db.prepare(`
      INSERT OR IGNORE INTO interview_questions
      (id, category_id, topic, difficulty, title, question_text, expected_answer, explanation, follow_up, related_problem_slug, company_names_json, source_label, verification_status)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const seenQNorm = new Set();
    let iqInserted = 0;
    let iqSkipped = 0;
    for (const q of data.INTERVIEW_QUESTIONS_BANK) {
      const cleanQ = stripNullBytes(String(q.question || '')).trim();
      const cleanA = stripNullBytes(String(q.shortAnswer || '')).trim();
      const cleanF = stripNullBytes(String(q.followUp || '')).trim();
      const norm = cleanQ.toLowerCase().replace(/^\d+\.\s*/, '').replace(/\s+/g, ' ');

      // Filter scraped PDF noise / blog ads / truncated fragments & deduplicate!
      const isNoise = /\d{2}:\d{2}\/\d{2}:\d{2}|Hello Java Program for Beginners|Check out my campus placement experience blogs|javatpoint\.com/i.test(cleanA);
      const isTruncated = cleanA.length < 25;
      if (!cleanQ || seenQNorm.has(norm) || isNoise || isTruncated) {
        iqSkipped++;
        continue;
      }
      seenQNorm.add(norm);

      const catSlug = mapQuestionCategory(q.topic);
      const isPdfExtract = Boolean(q.source);
      insIQ.run(
        q.id, catSlug, q.topic, q.difficulty || 'Core',
        cleanQ.slice(0, 120), cleanQ, cleanA,
        null, cleanF || null, null,
        JSON.stringify(q.companies || []),
        q.source || 'CampusStack Curated Reference',
        isPdfExtract ? 'UNVERIFIED_PDF_EXTRACT' : 'CURATED_REFERENCE'
      );
      iqInserted++;
    }
    for (const eq of EXTRA_INTERVIEW_QUESTIONS) {
      insIQ.run(
        eq.id, eq.category, eq.topic, eq.difficulty,
        eq.title, eq.question, eq.answer, eq.explanation, null, null,
        JSON.stringify([]), 'CampusStack Curated Reference', 'CURATED_REFERENCE'
      );
      iqInserted++;
    }
    stats.interviewQuestionsInserted = iqInserted;
    stats.interviewQuestionsCleanedOut = iqSkipped;

    // 10. Placement Studio — Companies, Eligibility, Skills, Records, Questions
    // IMPORTANT: Existing src/data/placementData.js figures are explicitly flagged UNVERIFIED_SAMPLE_SEED!
    const insComp = db.prepare(`
      INSERT OR IGNORE INTO companies
      (id, slug, name, short_code, industry, official_website, description, tier, last_known_visit_year, first_visited_year, total_reported_hired, source_label, verification_status)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    const insElig = db.prepare(`
      INSERT OR IGNORE INTO company_eligibility (id, company_id, min_cgpa, eligible_branches_json, job_types_json, eligibility_notes, source_label, verification_status)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `);
    const insCSkill = db.prepare(`
      INSERT OR IGNORE INTO company_skill_requirements (id, company_id, skill_name, requirement_type, weight)
      VALUES (?, ?, ?, ?, ?)
    `);
    const insCRole = db.prepare(`
      INSERT OR IGNORE INTO company_roles (id, company_id, title, job_type) VALUES (?, ?, ?, ?)
    `);
    const insCPR = db.prepare(`
      INSERT OR IGNORE INTO company_placement_records
      (id, company_id, placement_year, roles_json, package_value_lpa, base_pay_lpa, compensation_type, package_breakdown, intern_stipend, cgpa_cutoff, eligible_branches_json, rounds_json, num_rounds, reported_hired_count, source_label, verification_status)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    const insCIQ = db.prepare(`
      INSERT OR IGNORE INTO company_interview_questions
      (id, company_id, placement_record_id, round_name, question_type, topic, question_text, linked_problem_slug, verification_status)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const industryBySlug = {
      atlassian: 'Enterprise Software / Collaboration',
      amazon: 'Cloud & E-Commerce',
      microsoft: 'Software & Cloud Platform',
      razorpay: 'FinTech & Payments',
      nvidia: 'Semiconductors & AI Computing',
      jpmorgan: 'Banking & Financial Services',
      'infosys-sp': 'IT Services & Consulting',
      'tcs-prime': 'IT Services & Consulting',
    };

    for (const c of data.CAMPUS_COMPANIES) {
      const compId = c.id;
      const latestYear = c.visitHistory?.[0]?.year || null;
      insComp.run(
        compId, c.id, c.name, c.shortCode, industryBySlug[c.id] || 'Technology',
        null, c.idealProfile, c.tier, latestYear, c.firstVisitedYear, c.totalAlumniHired,
        'Existing CampusStack sample dataset — verify against official ITER T&P placement reports',
        'UNVERIFIED_SAMPLE_SEED'
      );

      insElig.run(
        stableId('elig', compId), compId, c.cgpaBar,
        JSON.stringify(c.allowedBranches || []),
        JSON.stringify(['Full-Time', 'Internship']),
        'Sample seed criteria — always confirm against official placement cell notification.',
        'Existing CampusStack sample dataset',
        'UNVERIFIED_SAMPLE_SEED'
      );

      (c.mustHaveKeywords || []).forEach((kw, kIdx) => {
        insCSkill.run(
          stableId('csk', `${compId}-${kw}`), compId, kw,
          kIdx < 4 ? 'REQUIRED' : 'PREFERRED',
          kIdx < 4 ? 1.5 : 1.0
        );
      });

      const seenRoles = new Set();
      for (const v of c.visitHistory || []) {
        const recId = stableId('cpr', `${compId}-${v.year}`);
        insCPR.run(
          recId, compId, v.year, JSON.stringify(v.roles || []),
          c.latestCtcLpa, c.latestBaseLpa, 'CTC', v.ctcBreakdown,
          v.internStipend, v.cgpaCutoff, JSON.stringify(c.allowedBranches || []),
          JSON.stringify(v.rounds || []), (v.rounds || []).length, v.hiredCount,
          'Existing CampusStack sample seed — unverified historical record',
          'UNVERIFIED_SAMPLE_SEED'
        );

        for (const role of v.roles || []) {
          if (!seenRoles.has(role)) {
            seenRoles.add(role);
            insCRole.run(stableId('role', `${compId}-${role}`), compId, role, /intern/i.test(role) ? 'Internship' : 'Full-Time');
          }
        }

        (v.questions || []).forEach((qItem, qIdx) => {
          const rLower = String(qItem.round || '').toLowerCase();
          const qType = rLower.includes('hr') || rLower.includes('value')
            ? 'HR'
            : rLower.includes('oa') || rLower.includes('coding') || qItem.linkedProblemId
            ? 'CODING'
            : rLower.includes('apt')
            ? 'APTITUDE'
            : 'TECHNICAL';
          insCIQ.run(
            stableId('ciq', `${recId}-${qIdx}`), compId, recId,
            qItem.round, qType, qItem.topic, qItem.q,
            qItem.linkedProblemId || null, 'UNVERIFIED_SAMPLE_SEED'
          );
        });
      }
    }
    stats.companies = data.CAMPUS_COMPANIES.length;

    // 11. Tech Docs Knowledge Base v2 (licenses, robots-checked sources, live-verified metadata refs,
    //     46+ new canonical topics across standalone paths, structured 17-section content, and CSE subject mappings)
    stats.techDocsKB = seedTechDocsKnowledgeBase(db);
  });

  return stats;
}

// Allow CLI execution: node server/seed.js
if (import.meta.url === `file:///${process.argv[1]?.replace(/\\/g, '/')}`) {
  const db = openDatabase();
  const applied = runMigrations(db);
  const stats = await seedDatabase(db);
  console.log('Migrations applied:', applied);
  console.log('Seed complete:', JSON.stringify(stats, null, 2));
  db.close();
}
