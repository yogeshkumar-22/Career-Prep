// Offline verifier for static authored documentation_examples ONLY.
// NEVER invoked from HTTP routes or used to run untrusted user code!
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { DatabaseSync } from 'node:sqlite';
import { openDatabase } from '../server/db.js';
import { runMigrations } from '../server/migrations/runner.js';
import { seedDatabase } from '../server/seed.js';

const normalizeOut = (s) => String(s || '').replace(/\r\n/g, '\n').trim();

function runExample(lang, code, tmpDir) {
  const timeout = 5000;
  try {
    if (lang === 'python') {
      const f = path.join(tmpDir, 'prog.py');
      fs.writeFileSync(f, code, 'utf8');
      return { ok: true, method: 'EXECUTED_PYTHON', out: execFileSync('python', [f], { encoding: 'utf8', timeout }) };
    }
    if (lang === 'javascript') {
      const f = path.join(tmpDir, 'prog.cjs');
      fs.writeFileSync(f, code, 'utf8');
      return { ok: true, method: 'EXECUTED_NODE', out: execFileSync('node', [f], { encoding: 'utf8', timeout }) };
    }
    if (lang === 'c') {
      const src = path.join(tmpDir, 'prog.c');
      const exe = path.join(tmpDir, 'prog_c.exe');
      fs.writeFileSync(src, code, 'utf8');
      execFileSync('gcc', [src, '-o', exe, '-std=c11'], { encoding: 'utf8', timeout: 10000 });
      return { ok: true, method: 'EXECUTED_GCC', out: execFileSync(exe, [], { encoding: 'utf8', timeout }) };
    }
    if (lang === 'cpp') {
      const src = path.join(tmpDir, 'prog.cpp');
      const exe = path.join(tmpDir, 'prog_cpp.exe');
      fs.writeFileSync(src, code, 'utf8');
      execFileSync('g++', [src, '-o', exe, '-std=c++20'], { encoding: 'utf8', timeout: 20000 });
      return { ok: true, method: 'EXECUTED_GPP', out: execFileSync(exe, [], { encoding: 'utf8', timeout }) };
    }
    if (lang === 'java') {
      const match = code.match(/public\s+class\s+([A-Za-z_][A-Za-z0-9_]*)/);
      const cls = match ? match[1] : 'Main';
      const src = path.join(tmpDir, `${cls}.java`);
      fs.writeFileSync(src, code, 'utf8');
      execFileSync('javac', [src], { encoding: 'utf8', timeout: 15000 });
      return { ok: true, method: 'EXECUTED_JAVA', out: execFileSync('java', ['-cp', tmpDir, cls], { encoding: 'utf8', timeout }) };
    }
    if (lang === 'sql') {
      const mem = new DatabaseSync(':memory:');
      const stmts = code.split(';').map((s) => s.trim()).filter(Boolean);
      const lines = [];
      for (const st of stmts) {
        if (/^(SELECT|WITH)\b/i.test(st)) {
          const rows = mem.prepare(st).all();
          for (const r of rows) lines.push(Object.values(r).map((v) => (v == null ? 'NULL' : String(v))).join('|'));
        } else {
          mem.exec(st);
        }
      }
      mem.close();
      return { ok: true, method: 'EXECUTED_SQLITE', out: lines.join('\n') };
    }
    return { ok: false, skipped: true };
  } catch (err) {
    return { ok: false, error: (err.stderr || err.message || String(err)).slice(0, 260) };
  }
}

export function verifyAuthoredExamples(db) {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'cs-docverify-'));
  const rows = db.prepare(`
    SELECT id, doc_topic_id, language, title, code_content, expected_output, verification_method
    FROM documentation_examples
    ORDER BY doc_topic_id, sort_order
  `).all();

  const upd = db.prepare(`
    UPDATE documentation_examples
    SET is_verified_output = ?, verification_method = ?, verified_at = datetime('now')
    WHERE id = ?
  `);

  const stats = { total: rows.length, verifiedMatch: 0, mismatch: [], compileOrRunErr: [], skippedConceptual: 0 };

  for (const r of rows) {
    if (!['python', 'javascript', 'c', 'cpp', 'java', 'sql'].includes(r.language)) {
      stats.skippedConceptual++;
      continue;
    }
    // Skip pure comment/reference snippets (no printable statement)
    if (!/\b(print|console\.log|printf|cout|System\.out|SELECT)\b/i.test(r.code_content)) {
      stats.skippedConceptual++;
      continue;
    }
    // Skip legacy snippets with placeholder comments like "# Example pattern:" or "Python version: 3.12.x"
    if (/\.x\b|demo_example\.txt|SELECT \* FROM users WHERE email/i.test(`${r.code_content} ${r.expected_output || ''}`)) {
      stats.skippedConceptual++;
      continue;
    }

    const res = runExample(r.language, r.code_content, tmpDir);
    if (res.skipped) {
      stats.skippedConceptual++;
      continue;
    }
    if (!res.ok) {
      stats.compileOrRunErr.push({ topic: r.doc_topic_id, lang: r.language, title: r.title, error: res.error });
      continue;
    }
    const actual = normalizeOut(res.out);
    const expected = normalizeOut(r.expected_output);
    if (actual === expected) {
      upd.run(1, res.method, r.id);
      stats.verifiedMatch++;
    } else {
      stats.mismatch.push({ topic: r.doc_topic_id, lang: r.language, expected, actual });
    }
  }

  fs.rmSync(tmpDir, { recursive: true, force: true });
  return stats;
}

if (import.meta.url === `file:///${process.argv[1]?.replace(/\\/g, '/')}`) {
  const db = openDatabase();
  runMigrations(db);
  await seedDatabase(db);
  const stats = verifyAuthoredExamples(db);
  console.log(JSON.stringify(stats, null, 2));
  db.close();
}
