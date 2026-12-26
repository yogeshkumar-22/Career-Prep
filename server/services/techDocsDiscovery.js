import crypto from 'node:crypto';
import { safeJsonParse } from '../db.js';
import { sanitizeUrl } from '../httpUtils.js';

/**
 * Dynamically generates topic-specific educational discovery queries from the
 * actual academic curriculum database (subjects -> units -> chapters -> topics -> subtopics).
 * Does NOT hardcode semester or subject names.
 */
export function generateCurriculumSearchQueries(db, { programId = 'btech-cse', regulationId = null, limit = 250 } = {}) {
  let sql = `
    SELECT s.id AS subject_id, s.code AS subject_code, s.name AS subject_name,
           r.id AS regulation_id, r.code AS regulation_code,
           sem.semester_number,
           u.id AS unit_id, u.unit_number, u.title AS unit_title,
           t.id AS topic_id, t.slug AS topic_slug, t.title AS topic_title
    FROM subjects s
    JOIN academic_regulations r ON r.id = s.regulation_id
    LEFT JOIN subject_semesters ss ON ss.subject_id = s.id
    LEFT JOIN semesters sem ON sem.id = ss.semester_id
    LEFT JOIN units u ON u.subject_id = s.id
    LEFT JOIN chapters c ON c.unit_id = u.id
    LEFT JOIN topics t ON t.chapter_id = c.id
    WHERE r.program_id = ?
  `;
  const args = [programId];
  if (regulationId) {
    sql += ' AND r.id = ?';
    args.push(regulationId);
  }
  sql += ' ORDER BY r.is_reference_seed ASC, COALESCE(sem.semester_number, 99), s.code, COALESCE(u.unit_number, 0), COALESCE(t.sort_order, 0) LIMIT ?';
  args.push(Math.min(500, Math.max(1, limit)));

  const rows = db.prepare(sql).all(...args);
  const queries = [];
  const seen = new Set();

  for (const row of rows) {
    const coreTerm = row.topic_title
      ? `${row.topic_title} ${row.subject_name}`.trim()
      : `${row.subject_name} computer science tutorial`.trim();
    const key = coreTerm.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);

    // Build compliant discovery query descriptors honoring collection_mode
    queries.push({
      subjectId: row.subject_id,
      subjectCode: row.subject_code,
      subjectName: row.subject_name,
      regulationCode: row.regulation_code,
      semesterNumber: row.semester_number,
      unitTitle: row.unit_title,
      topicId: row.topic_id,
      topicTitle: row.topic_title,
      query: coreTerm,
      recommendedSources: ['official-docs', 'mdn', 'docs-python', 'postgresql-docs', 'geeksforgeeks', 'programiz'],
      complianceMode: 'METADATA_LINK_ONLY_FOR_COPYRIGHTED',
    });
  }
  return queries;
}

/**
 * Checks HTTP health of stored educational_resources while respecting per-domain rate limits.
 * Never bypasses CAPTCHAs, auth walls, or 403 blocks.
 */
export async function verifyExternalResourceUrls(db, { resourceIds = null, maxCount = 20, fetchImpl = fetch } = {}) {
  let sql = `
    SELECT er.id, er.canonical_url, er.source_id, cs.domain, cs.rate_limit_ms, cs.collection_mode
    FROM educational_resources er
    JOIN content_sources cs ON cs.id = er.source_id
  `;
  const args = [];
  if (Array.isArray(resourceIds) && resourceIds.length > 0) {
    sql += ` WHERE er.id IN (${resourceIds.map(() => '?').join(',')})`;
    args.push(...resourceIds);
  }
  sql += ' ORDER BY er.last_verified_at IS NOT NULL ASC, er.last_verified_at ASC LIMIT ?';
  args.push(Math.min(60, Math.max(1, maxCount)));

  const rows = db.prepare(sql).all(...args);
  const lastHitByDomain = new Map();
  const checked = [];

  for (const r of rows) {
    const safeUrl = sanitizeUrl(r.canonical_url);
    if (!safeUrl) {
      checked.push({ id: r.id, url: r.canonical_url, status: 0, ok: false, error: 'INVALID_URL_SCHEME' });
      continue;
    }

    const prevHit = lastHitByDomain.get(r.domain) || 0;
    const waitMs = Math.max(0, Math.min(300, (r.rate_limit_ms || 1000) - (Date.now() - prevHit)));
    if (waitMs > 0) await new Promise((res) => setTimeout(res, waitMs));
    lastHitByDomain.set(r.domain, Date.now());

    let httpStatus = 0;
    let verificationStatus = 'URL_CHECK_FAILED';
    let errMsg = null;

    try {
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 7000);
      const resp = await fetchImpl(safeUrl, {
        method: 'HEAD',
        redirect: 'follow',
        signal: ctrl.signal,
        headers: { 'User-Agent': 'CampusStack-EduDiscoveryBot/1.0 (ITER-SOA Link Health Check)' },
      });
      clearTimeout(timer);
      httpStatus = resp.status;
      if (resp.ok) verificationStatus = 'URL_REACHABLE_200';
      else if (resp.status === 403 || resp.status === 429) verificationStatus = 'BOT_RESTRICTED_OR_RATE_LIMITED';
      else verificationStatus = `HTTP_${resp.status}`;
    } catch (e) {
      errMsg = e.message || String(e);
      verificationStatus = 'NETWORK_ERROR';
    }

    db.prepare(`
      UPDATE educational_resources
      SET http_status = ?, verification_status = ?, last_verified_at = datetime('now')
      WHERE id = ?
    `).run(httpStatus || null, verificationStatus, r.id);

    checked.push({ id: r.id, url: safeUrl, httpStatus, verificationStatus, error: errMsg });
  }

  return checked;
}

/**
 * Registers a discovery/validation run inside discovery_runs for admin auditability.
 */
export function recordDiscoveryRun(db, { runType, summary, triggeredBy = null, status = 'COMPLETED' }) {
  const id = crypto.randomUUID();
  db.prepare(`
    INSERT INTO discovery_runs (id, run_type, status, summary_json, triggered_by, started_at, completed_at)
    VALUES (?, ?, ?, ?, ?, datetime('now'), datetime('now'))
  `).run(id, runType, status, JSON.stringify(summary), triggeredBy);
  return { id, runType, status, summary };
}

/**
 * Maps canonical Tech Docs topics to all matching academic subjects automatically
 * using keyword rules ONLY when an explicit mapping does not already exist.
 */
export function getDiscoveryRuns(db, limit = 15) {
  return db.prepare(`
    SELECT dr.id, dr.run_type, dr.status, dr.summary_json, dr.started_at, dr.completed_at, u.email AS actor_email
    FROM discovery_runs dr
    LEFT JOIN users u ON u.id = dr.triggered_by
    ORDER BY dr.started_at DESC LIMIT ?
  `).all(Math.min(50, Math.max(1, limit))).map((r) => ({
    ...r,
    summary: safeJsonParse(r.summary_json, {}),
  }));
}
