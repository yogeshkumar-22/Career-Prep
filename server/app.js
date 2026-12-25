import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { CONFIG } from './config.js';
import { setSecurityHeaders, sendJson, sendError, getClientIp, HttpError } from './httpUtils.js';
import { getAuthenticatedUser } from './auth.js';
import { createRateLimiter } from './rateLimiter.js';
import { registerAuthRoutes } from './routes/authRoutes.js';
import { registerAcademicRoutes } from './routes/academicRoutes.js';
import { registerTechDocsRoutes } from './routes/techDocsRoutes.js';
import { registerCodingRoutes } from './routes/codingRoutes.js';
import { registerInterviewRoutes } from './routes/interviewRoutes.js';
import { registerPlacementRoutes } from './routes/placementRoutes.js';
import { registerResumeRoutes } from './routes/resumeRoutes.js';
import { registerProfileRoutes } from './routes/profileRoutes.js';
import { registerSearchRoutes } from './routes/searchRoutes.js';
import { registerAdminRoutes } from './routes/adminRoutes.js';
import { registerAdminTechDocsRoutes } from './routes/adminTechDocsRoutes.js';

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.woff2': 'font/woff2',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.ico': 'image/x-icon',
};

export function createAppServer(db) {
  const routes = [];
  const route = (method, regex, handler) => routes.push({ method, regex, handler });

  const authLimiter = createRateLimiter({ windowMs: 60_000, maxRequests: 30, name: 'auth' });
  const uploadLimiter = createRateLimiter({ windowMs: 60_000, maxRequests: 15, name: 'upload' });
  const codeLimiter = createRateLimiter({ windowMs: 60_000, maxRequests: 40, name: 'code-judge' });

  route('GET', /^\/api\/v1\/health$/, async ({ res }) => {
    sendJson(res, 200, {
      status: 'ok',
      service: 'campusstack-api',
      db: 'sqlite',
      judgeExternalConfigured: Boolean(CONFIG.judge0ApiUrl),
      timestamp: new Date().toISOString(),
    });
  });

  registerAuthRoutes({ route, db, authLimiter });
  registerAcademicRoutes({ route, db });
  registerTechDocsRoutes({ route, db });
  registerCodingRoutes({ route, db, codeLimiter });
  registerInterviewRoutes({ route, db });
  registerPlacementRoutes({ route, db });
  registerResumeRoutes({ route, db, uploadLimiter });
  registerProfileRoutes({ route, db });
  registerSearchRoutes({ route, db });
  registerAdminRoutes({ route, db });
  registerAdminTechDocsRoutes({ route, db });

  return http.createServer(async (req, res) => {
    const origin = req.headers.origin || '';
    setSecurityHeaders(res, origin);

    if (req.method === 'OPTIONS') {
      res.statusCode = 204;
      res.end();
      return;
    }

    const url = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);
    const pathname = url.pathname;

    try {
      if (pathname.startsWith('/api/')) {
        const user = getAuthenticatedUser(db, req);
        const ip = getClientIp(req);
        for (const r of routes) {
          if (r.method !== req.method) continue;
          const m = pathname.match(r.regex);
          if (m) {
            await r.handler({ req, res, url, searchParams: url.searchParams, params: m.slice(1), user, ip });
            return;
          }
        }
        throw new HttpError(404, `API endpoint not found: ${req.method} ${pathname}`, 'ROUTE_NOT_FOUND');
      }

      // Serve built frontend static files in production if dist/ exists
      if (req.method === 'GET' && fs.existsSync(CONFIG.distDir)) {
        const safeRel = path.normalize(pathname).replace(/^(\.\.[/\\])+/, '');
        let filePath = path.join(CONFIG.distDir, safeRel === '/' ? 'index.html' : safeRel);
        if (!filePath.startsWith(CONFIG.distDir) || !fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
          filePath = path.join(CONFIG.distDir, 'index.html');
        }
        const ext = path.extname(filePath).toLowerCase();
        res.statusCode = 200;
        res.setHeader('Content-Type', MIME[ext] || 'application/octet-stream');
        fs.createReadStream(filePath).pipe(res);
        return;
      }

      throw new HttpError(404, 'Not found.', 'NOT_FOUND');
    } catch (err) {
      sendError(res, err);
    }
  });
}
