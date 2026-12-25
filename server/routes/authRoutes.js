import crypto from 'node:crypto';
import { readJsonBody, sendJson, HttpError } from '../httpUtils.js';
import {
  hashPassword,
  verifyPassword,
  createSession,
  deleteSession,
  buildClearSessionCookie,
  requireAuth,
  writeAuditLog,
} from '../auth.js';

export function registerAuthRoutes({ route, db, authLimiter }) {
  route('POST', /^\/api\/v1\/auth\/register$/, async ({ req, res, ip }) => {
    authLimiter(ip);
    const body = await readJsonBody(req);
    const email = String(body.email || '').trim().toLowerCase();
    const password = String(body.password || '');
    const fullName = String(body.fullName || '').trim();

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      throw new HttpError(400, 'Please enter a valid email address.', 'INVALID_EMAIL');
    }
    if (password.length < 8) {
      throw new HttpError(400, 'Password must be at least 8 characters long.', 'WEAK_PASSWORD');
    }
    if (fullName.length < 2 || fullName.length > 120) {
      throw new HttpError(400, 'Full name must be between 2 and 120 characters.', 'INVALID_NAME');
    }

    const exists = db.prepare('SELECT id FROM users WHERE email = ?').get(email);
    if (exists) {
      throw new HttpError(409, 'An account with this email already exists.', 'EMAIL_EXISTS');
    }

    const userId = crypto.randomUUID();
    db.prepare('INSERT INTO users (id, email, password_hash, full_name) VALUES (?, ?, ?, ?)').run(
      userId,
      email,
      hashPassword(password),
      fullName
    );
    const studentRole = db.prepare(`SELECT id FROM roles WHERE code = 'student'`).get();
    if (studentRole) {
      db.prepare('INSERT INTO user_roles (user_id, role_id) VALUES (?, ?)').run(userId, studentRole.id);
    }

    // Initialize academic profile to requested/default program & semester cleanly (never hardcoded UI!)
    const progId = body.programId || 'btech-cse';
    const regRow =
      (body.regulationId && db.prepare('SELECT id FROM academic_regulations WHERE id = ? AND program_id = ?').get(body.regulationId, progId)) ||
      db.prepare('SELECT id FROM academic_regulations WHERE program_id = ? AND is_reference_seed = 1 LIMIT 1').get(progId) ||
      db.prepare('SELECT id FROM academic_regulations WHERE program_id = ? LIMIT 1').get(progId);

    if (regRow) {
      const semNum = Number(body.semesterNumber) >= 1 && Number(body.semesterNumber) <= 8 ? Number(body.semesterNumber) : 1;
      const semRow = db.prepare('SELECT id FROM semesters WHERE regulation_id = ? AND semester_number = ?').get(regRow.id, semNum)
        || db.prepare('SELECT id FROM semesters WHERE regulation_id = ? ORDER BY semester_number LIMIT 1').get(regRow.id);
      if (semRow) {
        db.prepare(`
          INSERT OR IGNORE INTO user_academic_profiles (user_id, program_id, regulation_id, selected_semester_id, cgpa)
          VALUES (?, ?, ?, ?, ?)
        `).run(userId, progId, regRow.id, semRow.id, body.cgpa != null ? Number(body.cgpa) : null);
      }
    }

    writeAuditLog(db, { actorUserId: userId, action: 'AUTH_REGISTER', entityType: 'user', entityId: userId });
    const session = createSession(db, userId, req);
    sendJson(
      res,
      201,
      {
        user: { id: userId, email, fullName, roles: ['student'] },
        token: session.rawToken,
      },
      { 'Set-Cookie': session.cookieHeader }
    );
  });

  route('POST', /^\/api\/v1\/auth\/login$/, async ({ req, res, ip }) => {
    authLimiter(ip);
    const body = await readJsonBody(req);
    const email = String(body.email || '').trim().toLowerCase();
    const password = String(body.password || '');

    const userRow = db.prepare('SELECT id, email, password_hash, full_name, is_active FROM users WHERE email = ?').get(email);
    if (!userRow || !userRow.is_active || !verifyPassword(password, userRow.password_hash)) {
      throw new HttpError(401, 'Invalid email or password.', 'INVALID_CREDENTIALS');
    }

    const roles = db.prepare(`
      SELECT r.code FROM user_roles ur JOIN roles r ON r.id = ur.role_id WHERE ur.user_id = ?
    `).all(userRow.id).map((r) => r.code);

    const session = createSession(db, userRow.id, req);
    writeAuditLog(db, { actorUserId: userRow.id, action: 'AUTH_LOGIN', entityType: 'user', entityId: userRow.id });
    sendJson(
      res,
      200,
      {
        user: { id: userRow.id, email: userRow.email, fullName: userRow.full_name, roles },
        token: session.rawToken,
      },
      { 'Set-Cookie': session.cookieHeader }
    );
  });

  route('POST', /^\/api\/v1\/auth\/logout$/, async ({ req, res }) => {
    deleteSession(db, req);
    sendJson(res, 200, { ok: true }, { 'Set-Cookie': buildClearSessionCookie() });
  });

  route('GET', /^\/api\/v1\/auth\/me$/, async ({ res, user }) => {
    requireAuth(user);
    sendJson(res, 200, {
      user: { id: user.id, email: user.email, fullName: user.fullName, roles: user.roles },
    });
  });
}
