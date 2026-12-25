import { runInTransaction } from '../db.js';
import { migration001 } from './001_initial_schema.js';
import { migration002 } from './002_tech_docs_knowledge_base.js';

const MIGRATIONS = [migration001, migration002];

export function runMigrations(db) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS schema_migrations (
      id TEXT PRIMARY KEY,
      description TEXT,
      applied_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);

  const applied = new Set(
    db.prepare('SELECT id FROM schema_migrations').all().map((r) => r.id)
  );

  const newlyApplied = [];
  for (const mig of MIGRATIONS) {
    if (applied.has(mig.id)) continue;
    runInTransaction(db, () => {
      mig.up(db);
      db.prepare('INSERT INTO schema_migrations (id, description) VALUES (?, ?)').run(
        mig.id,
        mig.description
      );
    });
    newlyApplied.push(mig.id);
  }
  return newlyApplied;
}
