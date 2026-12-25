import { CONFIG } from './config.js';
import { openDatabase } from './db.js';
import { runMigrations } from './migrations/runner.js';
import { seedDatabase } from './seed.js';
import { createAppServer } from './app.js';

const db = openDatabase();
const applied = runMigrations(db);
if (applied.length) {
  console.log('[DB] Applied migrations:', applied.join(', '));
}

const stats = await seedDatabase(db);
console.log('[DB] Seed verified:', JSON.stringify(stats));

const server = createAppServer(db);
server.listen(CONFIG.port, () => {
  console.log(`[API] CampusStack server listening on http://localhost:${CONFIG.port}`);
  console.log(`[API] SQLite DB: ${CONFIG.dbPath}`);
  console.log(`[API] Resume storage: ${CONFIG.resumeStorageDir}`);
  if (!CONFIG.adminSeedEmail || !CONFIG.adminSeedPassword) {
    console.log('[API] Note: ADMIN_SEED_EMAIL / ADMIN_SEED_PASSWORD not set; no default admin account created.');
  }
});

const shutdown = () => {
  server.close(() => {
    db.close();
    process.exit(0);
  });
};
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
