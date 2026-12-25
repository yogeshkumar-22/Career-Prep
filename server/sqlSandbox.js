import { DatabaseSync } from 'node:sqlite';

const FORBIDDEN_SQL = /\b(ATTACH|DETACH|PRAGMA|INSERT|UPDATE|DELETE|DROP|ALTER|CREATE|REPLACE|VACUUM|REINDEX|LOAD_EXTENSION|BEGIN|COMMIT|ROLLBACK)\b/i;

/**
 * Safely executes read-only SELECT / WITH queries against a fresh ephemeral
 * in-memory SQLite database seeded solely for one problem evaluation.
 * Never touches the main application database or filesystem.
 */
export function runSqlInMemorySandbox(userQuery, seedSql, maxRows = 500) {
  const cleaned = String(userQuery || '')
    .replace(/--.*$/gm, '')
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .trim();

  if (!cleaned) {
    return { ok: false, error: 'SQL query is empty.' };
  }

  // Disallow multi-statement injection and non-read statements
  const withoutTrailingSemicolon = cleaned.replace(/;+\s*$/, '');
  if (withoutTrailingSemicolon.includes(';')) {
    return { ok: false, error: 'Only a single SELECT query is permitted per submission.' };
  }
  if (!/^(SELECT|WITH)\b/i.test(withoutTrailingSemicolon)) {
    return { ok: false, error: 'Only read-only SELECT / WITH queries are permitted.' };
  }
  if (FORBIDDEN_SQL.test(withoutTrailingSemicolon)) {
    return { ok: false, error: 'Query contains disallowed SQL keywords (DDL/DML/PRAGMA/ATTACH are blocked).' };
  }

  const sandbox = new DatabaseSync(':memory:');
  try {
    sandbox.exec('PRAGMA trusted_schema = OFF;');
    sandbox.exec(seedSql);
    const t0 = performance.now();
    const stmt = sandbox.prepare(withoutTrailingSemicolon);
    const rows = stmt.all().slice(0, maxRows);
    const elapsedMs = Number((performance.now() - t0).toFixed(2));
    return { ok: true, rows, elapsedMs };
  } catch (err) {
    return { ok: false, error: err?.message || String(err) };
  } finally {
    sandbox.close();
  }
}

export function normalizeRowsForCompare(rows) {
  return rows.map((row) =>
    Object.values(row).map((v) => {
      if (typeof v === 'number') return Number(v.toFixed(2));
      return v == null ? null : String(v);
    })
  );
}
