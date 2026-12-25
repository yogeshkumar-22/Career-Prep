import path from 'node:path';
import crypto from 'node:crypto';
import fs from 'node:fs';

const ROOT_DIR = path.resolve(import.meta.dirname, '..');

function loadDotEnvIfPresent() {
  const envPath = path.join(ROOT_DIR, '.env');
  if (!fs.existsSync(envPath)) return;
  const lines = fs.readFileSync(envPath, 'utf8').split(/\r?\n/);
  for (const raw of lines) {
    const line = raw.trim();
    if (!line || line.startsWith('#')) continue;
    const eq = line.indexOf('=');
    if (eq <= 0) continue;
    const key = line.slice(0, eq).trim();
    let val = line.slice(eq + 1).trim();
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
      val = val.slice(1, -1);
    }
    if (process.env[key] === undefined) {
      process.env[key] = val;
    }
  }
}

loadDotEnvIfPresent();

// Generate ephemeral secret for local dev if unset (never hardcode production secrets!)
const DEV_EPHEMERAL_SECRET = crypto.randomBytes(32).toString('hex');

export const CONFIG = {
  rootDir: ROOT_DIR,
  port: Number(process.env.PORT) || 4000,
  nodeEnv: process.env.NODE_ENV || 'development',
  dbPath: process.env.DB_PATH
    ? path.resolve(process.env.DB_PATH)
    : path.join(ROOT_DIR, 'server', 'data', 'campusstack.sqlite'),
  resumeStorageDir: process.env.RESUME_STORAGE_DIR
    ? path.resolve(process.env.RESUME_STORAGE_DIR)
    : path.join(ROOT_DIR, 'server', 'storage', 'resumes'),
  distDir: path.join(ROOT_DIR, 'dist'),
  sessionSecret: process.env.SESSION_SECRET || DEV_EPHEMERAL_SECRET,
  sessionTtlDays: Number(process.env.SESSION_TTL_DAYS) || 7,
  corsOrigin: process.env.CORS_ORIGIN || 'http://localhost:5173',
  cookieSecure: process.env.COOKIE_SECURE === 'true' || process.env.NODE_ENV === 'production',
  maxUploadMb: Number(process.env.MAX_UPLOAD_MB) || 5,
  judge0ApiUrl: process.env.JUDGE0_API_URL || '',
  judge0ApiKey: process.env.JUDGE0_API_KEY || '',
  adminSeedEmail: process.env.ADMIN_SEED_EMAIL || '',
  adminSeedPassword: process.env.ADMIN_SEED_PASSWORD || '',
  moderatorSeedEmail: process.env.MODERATOR_SEED_EMAIL || '',
  moderatorSeedPassword: process.env.MODERATOR_SEED_PASSWORD || '',
  aiProviderEnabled: process.env.AI_FEEDBACK_ENABLED === 'true',
  aiApiKeyPresent: Boolean(process.env.OPENAI_API_KEY || process.env.GEMINI_API_KEY),
};
