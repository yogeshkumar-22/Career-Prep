import crypto from 'node:crypto';
import { safeJsonParse } from '../db.js';
import { readJsonBody, sendJson, HttpError } from '../httpUtils.js';
import { requireAuth } from '../auth.js';

export function registerPlacementRoutes({ route, db }) {
  // Searchable Company Directory (never mixes unverified & verified labels!)
  route('GET', /^\/api\/v1\/placement\/companies$/, async ({ res, searchParams }) => {
    const q = (searchParams.get('q') || '').trim().toLowerCase();
    const branch = (searchParams.get('branch') || '').trim().toUpperCase();

    const rows = db.prepare(`
      SELECT c.*, e.min_cgpa, e.eligible_branches_json, e.job_types_json, e.eligibility_notes,
             (SELECT COUNT(*) FROM company_placement_records r WHERE r.company_id = c.id) AS record_count,
             (SELECT MAX(r.package_value_lpa) FROM company_placement_records r WHERE r.company_id = c.id) AS highest_reported_lpa,
             (SELECT COUNT(*) FROM placement_experiences pe WHERE pe.company_id = c.id AND pe.moderation_status = 'APPROVED') AS approved_experiences
      FROM companies c
      LEFT JOIN company_eligibility e ON e.company_id = c.id
      ORDER BY c.name
    `).all().map((c) => ({
      id: c.id,
      slug: c.slug,
      name: c.name,
      shortCode: c.short_code,
      logoUrl: c.logo_url,
      industry: c.industry,
      officialWebsite: c.official_website,
      description: c.description,
      tier: c.tier,
      lastKnownVisitYear: c.last_known_visit_year,
      firstVisitedYear: c.first_visited_year,
      totalReportedHired: c.total_reported_hired,
      minCgpa: c.min_cgpa,
      eligibleBranches: safeJsonParse(c.eligible_branches_json, []),
      jobTypes: safeJsonParse(c.job_types_json, []),
      eligibilityNotes: c.eligibility_notes,
      recordCount: c.record_count,
      // Explicitly labeled HIGHEST (never presented as average!)
      highestReportedPackageLpa: c.highest_reported_lpa,
      approvedExperiencesCount: c.approved_experiences,
      skills: db.prepare('SELECT skill_name, requirement_type, weight FROM company_skill_requirements WHERE company_id = ?').all(c.id),
      sourceLabel: c.source_label,
      verificationStatus: c.verification_status,
    }));

    const filtered = rows.filter((c) => {
      const matchQ = !q || c.name.toLowerCase().includes(q) || (c.industry || '').toLowerCase().includes(q) || (c.tier || '').toLowerCase().includes(q);
      const matchBranch = !branch || c.eligibleBranches.length === 0 || c.eligibleBranches.map((b) => b.toUpperCase()).includes(branch)
        || (['CSIT'].includes(branch) && c.eligibleBranches.includes('IT'))
        || (branch === 'ME' && c.eligibleBranches.includes('MECH'))
        || (branch === 'CE' && c.eligibleBranches.includes('CIVIL'));
      return matchQ && matchBranch;
    });

    sendJson(res, 200, { companies: filtered });
  });

  // Full Company Preparation Profile (overview, records, skills, questions, approved experiences, recommended docs/problems)
  route('GET', /^\/api\/v1\/placement\/companies\/([^/]+)$/, async ({ res, params, user }) => {
    const slug = decodeURIComponent(params[0]);
    const c = db.prepare(`
      SELECT c.*, e.min_cgpa, e.eligible_branches_json, e.job_types_json, e.eligibility_notes
      FROM companies c
      LEFT JOIN company_eligibility e ON e.company_id = c.id
      WHERE c.slug = ? OR c.id = ?
    `).get(slug, slug);
    if (!c) throw new HttpError(404, 'Company not found.', 'NOT_FOUND');

    const records = db.prepare(`
      SELECT * FROM company_placement_records WHERE company_id = ? ORDER BY placement_year DESC
    `).all(c.id).map((r) => ({
      id: r.id,
      placementYear: r.placement_year,
      roles: safeJsonParse(r.roles_json, []),
      packageValueLpa: r.package_value_lpa,
      basePayLpa: r.base_pay_lpa,
      compensationType: r.compensation_type,
      packageBreakdown: r.package_breakdown,
      internStipend: r.intern_stipend,
      cgpaCutoff: r.cgpa_cutoff,
      eligibleBranches: safeJsonParse(r.eligible_branches_json, []),
      rounds: safeJsonParse(r.rounds_json, []),
      numRounds: r.num_rounds,
      reportedHiredCount: r.reported_hired_count,
      sourceLabel: r.source_label,
      verificationStatus: r.verification_status,
    }));

    const questions = db.prepare(`
      SELECT * FROM company_interview_questions WHERE company_id = ? ORDER BY question_type, round_name
    `).all(c.id);

    const skills = db.prepare('SELECT skill_name, requirement_type, weight FROM company_skill_requirements WHERE company_id = ?').all(c.id);
    const roles = db.prepare('SELECT id, title, job_type, description FROM company_roles WHERE company_id = ?').all(c.id);

    // Only APPROVED student experiences appear publicly!
    const experiences = db.prepare(`
      SELECT pe.*, u.full_name AS author_name
      FROM placement_experiences pe
      LEFT JOIN users u ON u.id = pe.submitted_by
      WHERE (pe.company_id = ? OR lower(pe.company_name) = lower(?)) AND pe.moderation_status = 'APPROVED'
      ORDER BY pe.created_at DESC
    `).all(c.id, c.name).map((e) => ({
      id: e.id,
      companyName: e.company_name,
      placementYear: e.placement_year,
      roleOffered: e.role_offered,
      interviewRounds: safeJsonParse(e.interview_rounds_json, []),
      overallExperience: e.overall_experience,
      difficulty: e.difficulty,
      preparationSuggestions: e.preparation_suggestions,
      isVerified: Boolean(e.is_verified),
      authorLabel: e.author_name ? 'Verified Student Contributor' : 'Anonymous Student',
      questions: db.prepare('SELECT question_type, question_text FROM placement_experience_questions WHERE experience_id = ?').all(e.id),
      createdAt: e.created_at,
    }));

    const codingProblems = db.prepare('SELECT id, slug, display_number, title, difficulty, topic_label, company_slugs_json FROM coding_questions WHERE is_published = 1').all()
      .filter((p) => safeJsonParse(p.company_slugs_json, []).includes(c.slug))
      .map((p) => ({ id: p.id, slug: p.slug, number: p.display_number, title: p.title, difficulty: p.difficulty, topic: p.topic_label }));

    const recommendedDocs = db.prepare('SELECT slug, name, category, badge FROM technologies WHERE slug IN (?,?,?,?) ORDER BY sort_order')
      .all('cs-dsa', 'cs-os', 'cs-dbms', 'lang-sql');

    const checklistState = user
      ? safeJsonParse(db.prepare('SELECT company_prep_checklist_json FROM user_academic_profiles WHERE user_id = ?').get(user.id)?.company_prep_checklist_json, {})[c.slug] || []
      : [];

    sendJson(res, 200, {
      company: {
        id: c.id,
        slug: c.slug,
        name: c.name,
        shortCode: c.short_code,
        industry: c.industry,
        officialWebsite: c.official_website,
        description: c.description,
        tier: c.tier,
        lastKnownVisitYear: c.last_known_visit_year,
        firstVisitedYear: c.first_visited_year,
        totalReportedHired: c.total_reported_hired,
        minCgpa: c.min_cgpa,
        eligibleBranches: safeJsonParse(c.eligible_branches_json, []),
        jobTypes: safeJsonParse(c.job_types_json, []),
        eligibilityNotes: c.eligibility_notes,
        sourceLabel: c.source_label,
        verificationStatus: c.verification_status,
      },
      roles,
      skills,
      records,
      questions,
      experiences,
      codingProblems,
      recommendedDocs,
      prepChecklist: [
        { id: 'review-pattern', label: 'Review selection rounds & eligibility criteria' },
        { id: 'core-cs', label: 'Revise Core CS (OS, DBMS, CN, OOP) & SQL' },
        { id: 'solve-company-oas', label: 'Solve linked coding problems for this company' },
        { id: 'resume-match', label: 'Run Resume Match & close missing required skills' },
        { id: 'hr-stories', label: 'Prepare STAR stories for project & HR rounds' },
      ],
      completedChecklistIds: checklistState,
    });
  });

  // Persist company preparation checklist items per user
  route('PUT', /^\/api\/v1\/placement\/companies\/([^/]+)\/checklist$/, async ({ req, res, params, user }) => {
    requireAuth(user);
    const slug = decodeURIComponent(params[0]);
    const body = await readJsonBody(req);
    const completedIds = Array.isArray(body.completedIds) ? body.completedIds.map(String).slice(0, 20) : [];

    const row = db.prepare('SELECT company_prep_checklist_json FROM user_academic_profiles WHERE user_id = ?').get(user.id);
    if (!row) throw new HttpError(400, 'Please complete your academic profile first.', 'PROFILE_MISSING');

    const map = safeJsonParse(row.company_prep_checklist_json, {});
    map[slug] = completedIds;
    db.prepare(`UPDATE user_academic_profiles SET company_prep_checklist_json = ?, updated_at = datetime('now') WHERE user_id = ?`).run(
      JSON.stringify(map),
      user.id
    );
    sendJson(res, 200, { companySlug: slug, completedIds });
  });

  // Public list of APPROVED placement experiences
  route('GET', /^\/api\/v1\/placement\/experiences$/, async ({ res, searchParams }) => {
    const company = (searchParams.get('company') || '').trim().toLowerCase();
    const where = [`moderation_status = 'APPROVED'`];
    const args = [];
    if (company) {
      where.push('(lower(company_name) LIKE ? OR lower(company_id) = ?)');
      args.push(`%${company}%`, company);
    }
    const rows = db.prepare(`SELECT * FROM placement_experiences WHERE ${where.join(' AND ')} ORDER BY created_at DESC LIMIT 100`).all(...args)
      .map((e) => ({
        id: e.id,
        companyId: e.company_id,
        companyName: e.company_name,
        placementYear: e.placement_year,
        roleOffered: e.role_offered,
        interviewRounds: safeJsonParse(e.interview_rounds_json, []),
        overallExperience: e.overall_experience,
        difficulty: e.difficulty,
        preparationSuggestions: e.preparation_suggestions,
        isVerified: Boolean(e.is_verified),
        questions: db.prepare('SELECT question_type, question_text FROM placement_experience_questions WHERE experience_id = ?').all(e.id),
        createdAt: e.created_at,
      }));
    sendJson(res, 200, { experiences: rows });
  });

  // Submit student placement experience (ALWAYS enters moderation queue as PENDING!)
  route('POST', /^\/api\/v1\/placement\/experiences$/, async ({ req, res, user }) => {
    requireAuth(user);
    const body = await readJsonBody(req);
    const companyName = String(body.companyName || '').trim();
    const roleOffered = String(body.roleOffered || '').trim();
    const overallExperience = String(body.overallExperience || '').trim();
    const placementYear = Number(body.placementYear);

    if (!companyName || !roleOffered || !overallExperience || !Number.isInteger(placementYear) || placementYear < 2010 || placementYear > 2030) {
      throw new HttpError(400, 'companyName, roleOffered, overallExperience, and valid placementYear (2010-2030) are required.', 'INVALID_EXPERIENCE');
    }

    const comp = db.prepare('SELECT id FROM companies WHERE lower(name) = lower(?) OR slug = lower(?)').get(companyName, companyName);
    const expId = crypto.randomUUID();
    const rounds = Array.isArray(body.interviewRounds)
      ? body.interviewRounds.map((r) => String(r).trim()).filter(Boolean)
      : String(body.interviewRounds || '').split('\n').map((r) => r.trim()).filter(Boolean);

    db.prepare(`
      INSERT INTO placement_experiences
      (id, company_id, company_name, submitted_by, placement_year, role_offered, interview_rounds_json, overall_experience, difficulty, preparation_suggestions, moderation_status, is_verified)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'PENDING', 0)
    `).run(
      expId, comp ? comp.id : null, companyName, user.id, placementYear,
      roleOffered, JSON.stringify(rounds), overallExperience,
      ['Easy', 'Medium', 'Hard'].includes(body.difficulty) ? body.difficulty : 'Medium',
      String(body.preparationSuggestions || '').trim() || null
    );

    const insQ = db.prepare(`INSERT INTO placement_experience_questions (id, experience_id, question_type, question_text) VALUES (?, ?, ?, ?)`);
    const qGroups = [
      ['APTITUDE', body.aptitudeQuestions],
      ['CODING', body.codingQuestions],
      ['TECHNICAL', body.technicalQuestions],
      ['HR', body.hrQuestions],
    ];
    for (const [type, raw] of qGroups) {
      const list = Array.isArray(raw) ? raw : String(raw || '').split('\n');
      for (const line of list.map((x) => String(x).trim()).filter(Boolean)) {
        insQ.run(crypto.randomUUID(), expId, type, line);
      }
    }

    sendJson(res, 201, {
      id: expId,
      moderationStatus: 'PENDING',
      message: 'Thank you! Your experience has been submitted for moderator review before public display.',
    });
  });

  // Report inaccurate or inappropriate content
  route('POST', /^\/api\/v1\/placement\/reports$/, async ({ req, res, user }) => {
    requireAuth(user);
    const body = await readJsonBody(req);
    const entityType = String(body.entityType || '').trim();
    const entityId = String(body.entityId || '').trim();
    const reason = String(body.reason || '').trim();
    if (!entityType || !entityId || reason.length < 5) {
      throw new HttpError(400, 'entityType, entityId, and a descriptive reason (min 5 chars) are required.', 'INVALID_REPORT');
    }
    const reportId = crypto.randomUUID();
    db.prepare(`
      INSERT INTO content_moderation (id, entity_type, entity_id, action_type, reported_by, reason, status)
      VALUES (?, ?, ?, 'REPORT', ?, ?, 'OPEN')
    `).run(reportId, entityType, entityId, user.id, reason);
    sendJson(res, 201, { id: reportId, status: 'OPEN', message: 'Report recorded for moderator review.' });
  });
}
