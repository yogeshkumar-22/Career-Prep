import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { CONFIG } from '../config.js';
import { safeJsonParse } from '../db.js';
import { readJsonBody, readMultipartForm, sendJson, HttpError } from '../httpUtils.js';
import { requireAuth, writeAuditLog } from '../auth.js';
import { validateResumeFile, extractResumeText, extractStructuredProfile } from '../resumeParser.js';
import { analyzeResume, matchProfileToCompany } from '../resumeAnalyzer.js';

function getResumePolicy(db) {
  const row = db.prepare(`SELECT value_json FROM system_settings WHERE key = 'resume_policy'`).get();
  return safeJsonParse(row?.value_json, {
    allowedExtensions: ['pdf', 'docx', 'txt'],
    maxFileSizeMb: CONFIG.maxUploadMb,
    retentionDays: 180,
    aiFeedbackEnabled: false,
  });
}

function storeAnalysis(db, { userId, versionId, text, extractedProfile }) {
  const report = analyzeResume(text, extractedProfile);
  const analysisId = crypto.randomUUID();
  db.prepare(`
    INSERT INTO resume_analyses
    (id, resume_version_id, user_id, overall_score, section_scores_json, missing_info_json, formatting_issues_json, weak_bullets_json, matched_keywords_json, missing_keywords_json, disclaimer)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    analysisId, versionId, userId, report.overallScore,
    JSON.stringify(report.sectionScores),
    JSON.stringify(report.missingInfo),
    JSON.stringify(report.formattingIssues),
    JSON.stringify(report.weakBullets),
    JSON.stringify(report.matchedKeywords),
    JSON.stringify(report.missingKeywords),
    report.disclaimer
  );

  const insRec = db.prepare(`
    INSERT INTO resume_analysis_recommendations (id, analysis_id, category, severity, message)
    VALUES (?, ?, ?, ?, ?)
  `);
  for (const r of report.recommendations) {
    insRec.run(crypto.randomUUID(), analysisId, r.category, r.severity, r.message);
  }

  // Persist explainable company matches for this resume version
  db.prepare('DELETE FROM company_matches WHERE user_id = ? AND resume_version_id = ?').run(userId, versionId);
  const companies = db.prepare(`
    SELECT c.*, e.min_cgpa, e.eligible_branches_json
    FROM companies c LEFT JOIN company_eligibility e ON e.company_id = c.id
  `).all();
  const insMatch = db.prepare(`
    INSERT INTO company_matches (id, user_id, resume_version_id, company_id, match_percentage, eligibility_status, matching_skills_json, missing_skills_json, breakdown_json)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const matches = companies.map((c) => {
    const reqs = db.prepare('SELECT skill_name, requirement_type FROM company_skill_requirements WHERE company_id = ?').all(c.id);
    const m = matchProfileToCompany({
      profile: extractedProfile,
      company: c,
      eligibility: { min_cgpa: c.min_cgpa, eligible_branches: safeJsonParse(c.eligible_branches_json, []) },
      requiredSkills: reqs.filter((r) => r.requirement_type === 'REQUIRED').map((r) => r.skill_name),
      preferredSkills: reqs.filter((r) => r.requirement_type === 'PREFERRED').map((r) => r.skill_name),
    });
    insMatch.run(
      crypto.randomUUID(), userId, versionId, c.id,
      m.matchPercentage, m.eligibilityStatus,
      JSON.stringify(m.matchingSkills), JSON.stringify(m.missingSkills),
      JSON.stringify(m.scoreBreakdown)
    );
    return m;
  }).sort((a, b) => b.matchPercentage - a.matchPercentage);

  return { analysisId, report, matches };
}

export function registerResumeRoutes({ route, db, uploadLimiter }) {
  // List user's own resumes (strict owner isolation!)
  route('GET', /^\/api\/v1\/resumes$/, async ({ res, user }) => {
    requireAuth(user);
    const resumes = db.prepare(`
      SELECT r.id, r.title, r.active_version_id, r.created_at, r.updated_at,
             (SELECT COUNT(*) FROM resume_versions rv WHERE rv.resume_id = r.id) AS version_count
      FROM student_resumes r WHERE r.user_id = ? ORDER BY r.updated_at DESC
    `).all(user.id).map((r) => {
      const latest = db.prepare(`
        SELECT rv.id, rv.version_number, rv.original_filename, rv.parse_status, rv.created_at,
               (SELECT ra.overall_score FROM resume_analyses ra WHERE ra.resume_version_id = rv.id ORDER BY ra.created_at DESC LIMIT 1) AS latest_score
        FROM resume_versions rv WHERE rv.resume_id = ? ORDER BY rv.version_number DESC LIMIT 1
      `).get(r.id);
      return { ...r, latestVersion: latest || null };
    });
    sendJson(res, 200, { resumes, policy: getResumePolicy(db) });
  });

  // Upload PDF/DOCX/TXT resume OR create new version from raw text
  route('POST', /^\/api\/v1\/resumes\/upload$/, async ({ req, res, user, ip }) => {
    uploadLimiter(user ? user.id : ip);
    requireAuth(user);
    const policy = getResumePolicy(db);
    const ct = String(req.headers['content-type'] || '');

    let title = 'My Resume';
    let resumeId = null;
    let filename = 'pasted_resume.txt';
    let ext = 'txt';
    let storageKey = null;
    let fileSizeBytes = 0;
    let parseResult = { text: '', parseStatus: 'OK', parseWarning: null };

    if (ct.includes('multipart/form-data')) {
      const { fields, files } = await readMultipartForm(req, (policy.maxFileSizeMb + 1) * 1024 * 1024);
      const file = files[0];
      if (!file) throw new HttpError(400, 'No file uploaded.', 'FILE_MISSING');
      ext = validateResumeFile({
        filename: file.filename,
        buffer: file.buffer,
        allowedExtensions: policy.allowedExtensions,
        maxSizeMb: policy.maxFileSizeMb,
      });
      filename = file.filename;
      title = String(fields.title || path.parse(filename).name || 'My Resume').trim().slice(0, 120);
      resumeId = fields.resumeId || null;
      fileSizeBytes = file.buffer.length;

      // Save file outside public webroot
      fs.mkdirSync(CONFIG.resumeStorageDir, { recursive: true });
      storageKey = `${user.id}_${crypto.randomUUID()}.${ext}`;
      fs.writeFileSync(path.join(CONFIG.resumeStorageDir, storageKey), file.buffer);
      parseResult = extractResumeText(file.buffer, ext);
    } else {
      const body = await readJsonBody(req, 512 * 1024);
      title = String(body.title || 'My Resume').trim().slice(0, 120);
      resumeId = body.resumeId || null;
      const rawText = String(body.rawText || '');
      if (!rawText.trim()) throw new HttpError(400, 'Resume text cannot be empty.', 'EMPTY_RESUME');
      fileSizeBytes = Buffer.byteLength(rawText, 'utf8');
      parseResult = { text: rawText.trim(), parseStatus: 'OK', parseWarning: null };
    }

    // Create or verify ownership of parent resume
    if (resumeId) {
      const existing = db.prepare('SELECT id FROM student_resumes WHERE id = ? AND user_id = ?').get(resumeId, user.id);
      if (!existing) throw new HttpError(404, 'Resume not found.', 'NOT_FOUND');
    } else {
      resumeId = crypto.randomUUID();
      db.prepare('INSERT INTO student_resumes (id, user_id, title) VALUES (?, ?, ?)').run(resumeId, user.id, title);
    }

    const nextVer = (db.prepare('SELECT MAX(version_number) AS m FROM resume_versions WHERE resume_id = ?').get(resumeId)?.m || 0) + 1;
    const versionId = crypto.randomUUID();
    const extracted = extractStructuredProfile(parseResult.text);

    db.prepare(`
      INSERT INTO resume_versions
      (id, resume_id, version_number, original_filename, file_extension, storage_key, file_size_bytes, parse_status, parse_warning, raw_text, extracted_profile_json)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      versionId, resumeId, nextVer, filename, ext, storageKey, fileSizeBytes,
      parseResult.parseStatus, parseResult.parseWarning, parseResult.text, JSON.stringify(extracted)
    );

    db.prepare(`UPDATE student_resumes SET active_version_id = ?, updated_at = datetime('now') WHERE id = ?`).run(versionId, resumeId);
    const { analysisId, report, matches } = storeAnalysis(db, { userId: user.id, versionId, text: parseResult.text, extractedProfile: extracted });
    writeAuditLog(db, { actorUserId: user.id, action: 'RESUME_UPLOAD', entityType: 'resume_version', entityId: versionId });

    sendJson(res, 201, {
      resumeId,
      versionId,
      versionNumber: nextVer,
      parseStatus: parseResult.parseStatus,
      parseWarning: parseResult.parseWarning,
      rawText: parseResult.text,
      analysisId,
      report,
      companyMatches: matches,
    });
  });

  // Get full resume detail including all versions, latest analysis & matches (owner or admin only!)
  route('GET', /^\/api\/v1\/resumes\/([^/]+)$/, async ({ res, params, user }) => {
    requireAuth(user);
    const resumeId = decodeURIComponent(params[0]);
    const resume = db.prepare('SELECT * FROM student_resumes WHERE id = ?').get(resumeId);
    if (!resume) throw new HttpError(404, 'Resume not found.', 'NOT_FOUND');
    if (resume.user_id !== user.id && !user.roles.includes('admin')) {
      throw new HttpError(403, 'Access denied to this resume.', 'FORBIDDEN');
    }

    const versions = db.prepare(`
      SELECT id, version_number, original_filename, file_extension, file_size_bytes, parse_status, parse_warning, raw_text, extracted_profile_json, created_at
      FROM resume_versions WHERE resume_id = ? ORDER BY version_number DESC
    `).all(resumeId).map((v) => {
      const analysis = db.prepare('SELECT * FROM resume_analyses WHERE resume_version_id = ? ORDER BY created_at DESC LIMIT 1').get(v.id);
      const matches = db.prepare(`
        SELECT cm.*, c.name AS company_name, c.slug AS company_slug, c.verification_status
        FROM company_matches cm JOIN companies c ON c.id = cm.company_id
        WHERE cm.resume_version_id = ? ORDER BY cm.match_percentage DESC
      `).all(v.id).map((m) => ({
        companyId: m.company_id,
        companyName: m.company_name,
        companySlug: m.company_slug,
        verificationStatus: m.verification_status,
        matchPercentage: m.match_percentage,
        eligibilityStatus: m.eligibility_status,
        matchingSkills: safeJsonParse(m.matching_skills_json, []),
        missingSkills: safeJsonParse(m.missing_skills_json, []),
        scoreBreakdown: safeJsonParse(m.breakdown_json, {}),
      }));
      return {
        id: v.id,
        versionNumber: v.version_number,
        originalFilename: v.original_filename,
        fileExtension: v.file_extension,
        fileSizeBytes: v.file_size_bytes,
        parseStatus: v.parse_status,
        parseWarning: v.parse_warning,
        rawText: v.raw_text,
        extractedProfile: safeJsonParse(v.extracted_profile_json, {}),
        createdAt: v.created_at,
        analysis: analysis ? {
          id: analysis.id,
          overallScore: analysis.overall_score,
          sectionScores: safeJsonParse(analysis.section_scores_json, []),
          missingInfo: safeJsonParse(analysis.missing_info_json, []),
          formattingIssues: safeJsonParse(analysis.formatting_issues_json, []),
          weakBullets: safeJsonParse(analysis.weak_bullets_json, []),
          matchedKeywords: safeJsonParse(analysis.matched_keywords_json, []),
          missingKeywords: safeJsonParse(analysis.missing_keywords_json, []),
          disclaimer: analysis.disclaimer,
          recommendations: db.prepare('SELECT category, severity, message FROM resume_analysis_recommendations WHERE analysis_id = ?').all(analysis.id),
          createdAt: analysis.created_at,
        } : null,
        companyMatches: matches,
      };
    });

    sendJson(res, 200, { resume, versions });
  });

  // Save edited/enhanced resume text as a new version & re-analyze (supports manual correction of parsed fields!)
  route('POST', /^\/api\/v1\/resumes\/([^/]+)\/versions$/, async ({ req, res, params, user }) => {
    requireAuth(user);
    const resumeId = decodeURIComponent(params[0]);
    const resume = db.prepare('SELECT * FROM student_resumes WHERE id = ? AND user_id = ?').get(resumeId, user.id);
    if (!resume) throw new HttpError(404, 'Resume not found.', 'NOT_FOUND');

    const body = await readJsonBody(req, 512 * 1024);
    const rawText = String(body.rawText || '').trim();
    if (!rawText) throw new HttpError(400, 'Resume text cannot be empty.', 'EMPTY_RESUME');

    const extracted = body.extractedProfileOverride
      ? { ...extractStructuredProfile(rawText), ...body.extractedProfileOverride }
      : extractStructuredProfile(rawText);

    const nextVer = (db.prepare('SELECT MAX(version_number) AS m FROM resume_versions WHERE resume_id = ?').get(resumeId)?.m || 0) + 1;
    const versionId = crypto.randomUUID();
    db.prepare(`
      INSERT INTO resume_versions
      (id, resume_id, version_number, original_filename, file_extension, file_size_bytes, parse_status, raw_text, extracted_profile_json)
      VALUES (?, ?, ?, ?, 'txt', ?, 'OK', ?, ?)
    `).run(versionId, resumeId, nextVer, `${resume.title}_v${nextVer}.txt`, Buffer.byteLength(rawText, 'utf8'), rawText, JSON.stringify(extracted));

    db.prepare(`UPDATE student_resumes SET active_version_id = ?, updated_at = datetime('now') WHERE id = ?`).run(versionId, resumeId);
    const { analysisId, report, matches } = storeAnalysis(db, { userId: user.id, versionId, text: rawText, extractedProfile: extracted });

    sendJson(res, 201, { resumeId, versionId, versionNumber: nextVer, analysisId, report, companyMatches: matches });
  });

  // Delete resume + versions + stored disk files (owner only!)
  route('DELETE', /^\/api\/v1\/resumes\/([^/]+)$/, async ({ res, params, user }) => {
    requireAuth(user);
    const resumeId = decodeURIComponent(params[0]);
    const resume = db.prepare('SELECT * FROM student_resumes WHERE id = ? AND user_id = ?').get(resumeId, user.id);
    if (!resume) throw new HttpError(404, 'Resume not found.', 'NOT_FOUND');

    const files = db.prepare('SELECT storage_key FROM resume_versions WHERE resume_id = ? AND storage_key IS NOT NULL').all(resumeId);
    for (const f of files) {
      const target = path.join(CONFIG.resumeStorageDir, path.basename(f.storage_key));
      if (fs.existsSync(target)) {
        try { fs.unlinkSync(target); } catch { /* ignore */ }
      }
    }
    db.prepare('DELETE FROM student_resumes WHERE id = ?').run(resumeId);
    writeAuditLog(db, { actorUserId: user.id, action: 'RESUME_DELETE', entityType: 'student_resume', entityId: resumeId });
    sendJson(res, 200, { ok: true, deletedId: resumeId });
  });

  // Stateless preview analysis (allows checking text without saving — never fabricates metrics!)
  route('POST', /^\/api\/v1\/resumes\/analyze-preview$/, async ({ req, res }) => {
    const body = await readJsonBody(req, 256 * 1024);
    const rawText = String(body.rawText || '').trim();
    if (!rawText) throw new HttpError(400, 'Resume text is required.', 'EMPTY_RESUME');
    const extracted = extractStructuredProfile(rawText);
    if (body.cgpa != null && body.cgpa !== '') extracted.cgpa = Number(body.cgpa);
    if (body.branch) extracted.branch = String(body.branch);

    const report = analyzeResume(rawText, extracted);
    const companies = db.prepare(`
      SELECT c.*, e.min_cgpa, e.eligible_branches_json
      FROM companies c LEFT JOIN company_eligibility e ON e.company_id = c.id
    `).all();
    const matches = companies.map((c) => {
      const reqs = db.prepare('SELECT skill_name, requirement_type FROM company_skill_requirements WHERE company_id = ?').all(c.id);
      return matchProfileToCompany({
        profile: extracted,
        company: c,
        eligibility: { min_cgpa: c.min_cgpa, eligible_branches: safeJsonParse(c.eligible_branches_json, []) },
        requiredSkills: reqs.filter((r) => r.requirement_type === 'REQUIRED').map((r) => r.skill_name),
        preferredSkills: reqs.filter((r) => r.requirement_type === 'PREFERRED').map((r) => r.skill_name),
      });
    }).sort((a, b) => b.matchPercentage - a.matchPercentage);

    sendJson(res, 200, { report, companyMatches: matches });
  });
}
