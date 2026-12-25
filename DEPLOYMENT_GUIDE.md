# Deployment Guide (`DEPLOYMENT_GUIDE.md`)

> **Platform:** CampusStack — ITER / SOA University Learning & Placement Ecosystem (`v3.0.0`)
> **Runtime Requirements:** Node.js `>= 22.5` (tested on `v24.19.0` for built-in `node:sqlite`), npm `>= 10`.

---

## 1. Environment Variables (Names Only — Never Commit Real Secrets)

Copy [`.env.example`](file:///d:/Clg_placement_project/Career-Prep/.env.example) to `.env`:

| Variable | Required | Default | Purpose |
| --- | :---: | --- | --- |
| `PORT` | No | `4000` | Node API listen port |
| `NODE_ENV` | No | `development` | Set to `production` when deployed |
| `DB_PATH` | No | `server/data/campusstack.sqlite` | SQLite database file path |
| `RESUME_STORAGE_DIR` | No | `server/storage/resumes` | Private directory outside webroot for uploaded resumes |
| `CORS_ORIGIN` | Yes (split hosting) | `http://localhost:5173` | Allowed frontend origin(s), comma-separated |
| `COOKIE_SECURE` | Yes (prod HTTPS) | `false` | Set `true` behind HTTPS/TLS |
| `MAX_UPLOAD_MB` | No | `5` | Resume upload size limit |
| `SESSION_SECRET` | **Yes (prod)** | Random ephemeral dev key | HMAC-SHA256 secret for DB session token hashing |
| `SESSION_TTL_DAYS` | No | `7` | Session expiry duration |
| `ADMIN_SEED_EMAIL` | Optional | Empty | Email for initial seeded `admin` account |
| `ADMIN_SEED_PASSWORD` | Optional | Empty | Password for initial seeded `admin` account (never hardcode!) |
| `MODERATOR_SEED_EMAIL` | Optional | Empty | Email for initial seeded `moderator` account |
| `MODERATOR_SEED_PASSWORD` | Optional | Empty | Password for initial seeded `moderator` account |
| `JUDGE0_API_URL` | Optional | Empty | Self-hosted Judge0/Piston endpoint for C++/Java/Python |
| `JUDGE0_API_KEY` | Optional | Empty | API key for external code judge |
| `AI_FEEDBACK_ENABLED` | Optional | `false` | Enables optional external AI feedback (requires consent) |
| `OPENAI_API_KEY` / `GEMINI_API_KEY` | Optional | Empty | Optional LLM provider key |
| `VITE_API_BASE_URL` | Optional | `/api/v1` | Frontend API base URL (set full URL if SPA & API sit on separate domains) |

Generate a strong `SESSION_SECRET`:
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

---

## 2. Local Development (Full-Stack)

```bash
# 1. Install dependencies (Windows PowerShell: use npm.cmd if scripts disabled)
npm ci

# 2. Configure environment
cp .env.example .env
# Optionally set ADMIN_SEED_EMAIL and ADMIN_SEED_PASSWORD in .env

# 3. Terminal 1 — Start backend API (runs migrations + idempotent seed automatically)
npm run server
# API listens on http://localhost:4000 (/api/v1/health)

# 4. Terminal 2 — Start Vite frontend (proxies /api -> http://localhost:4000)
npm run dev
# App opens on http://localhost:5173
```

---

## 3. Running Tests & Build

```bash
# Existing frontend integrity tests (Vitest)
npm test

# Full-stack backend API integration tests (isolated :memory: SQLite)
npm run test:backend

# Production frontend build
npm run build
```

---

## 4. Single-Server Production Deployment (Node.js + Persistent Disk)

Suitable for Railway, Render, Fly.io, DigitalOcean App Platform, or a Linux VM:

1. Build frontend: `npm ci && npm run build`
2. Attach persistent volume for `DB_PATH` and `RESUME_STORAGE_DIR` (outside `dist/`).
3. Set `NODE_ENV=production`, `COOKIE_SECURE=true`, `SESSION_SECRET`, `CORS_ORIGIN`, and optional `ADMIN_SEED_*`.
4. Start server: `npm start` (`node server/index.js`). It automatically applies pending migrations, runs idempotent seed, serves `/api/v1/*`, and serves `dist/` SPA fallback with security headers.
5. Place behind Nginx/Caddy/Cloudflare TLS termination with HTTPS redirect, HSTS, and `Content-Security-Policy`.

## 5. Multi-Instance Cloud Deployment (Recommended Scale Path)

- **Frontend:** Deploy `dist/` to **Vercel** (uses [vercel.json](file:///d:/Clg_placement_project/Career-Prep/vercel.json) with security headers + immutable font cache), setting `VITE_API_BASE_URL=https://api.yourdomain.com/api/v1`.
- **Database:** Provision managed **PostgreSQL 16+** and apply [001_initial_schema.sql](file:///d:/Clg_placement_project/Career-Prep/server/migrations/postgres/001_initial_schema.sql) in a staging environment first; backup before every migration.
- **File Storage:** Swap local `resumeStorageDir` writes in `server/routes/resumeRoutes.js` to **S3 / Cloudflare R2** with private buckets, server-side encryption, and 15-minute signed download URLs.
- **Code Judge:** Deploy self-hosted **Judge0** / **Piston** in isolated worker VMs (network disabled, strict CPU/RAM/PID limits) and configure `JUDGE0_API_URL`.

## 6. Backups & Security Checklist

- Daily encrypted backups of `campusstack.sqlite` (using SQLite `.backup` API — safe with WAL) or managed PostgreSQL automated snapshots.
- Enforce retention cleanup job for expired resumes matching `system_settings.resume_policy.retentionDays`.
- Rotate `SESSION_SECRET` carefully (invalidates existing sessions).
- Never enable `AI_FEEDBACK_ENABLED=true` until student consent UX and provider data-processing terms are reviewed.
