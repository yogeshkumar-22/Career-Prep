import crypto from 'node:crypto';
import { CONFIG } from './config.js';
import { HttpError, parseCookies } from './httpUtils.js';

export const SESSION_COOKIE_NAME = 'cs_session';

export function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(String(password), salt, 64).toString('hex');
  return `scrypt:${salt}:${derived}`;
}

export function verifyPassword(password, storedHash) {
  if (!storedHash || typeof storedHash !== 'string' || !storedHash.startsWith('scrypt:')) {
    return false;
  }
  const parts = storedHash.split(':');
  if (parts.length !== 3) return false;
  const [, salt, hex] = parts;
  const derived = crypto.scryptSync(String(password), salt, 64);
  const expected = Buffer.from(hex, 'hex');
  if (derived.length !== expected.length) return false;
  return crypto.timingSafeEqual(derived, expected);
}

function hashSessionToken(token) {
  return crypto.createHmac('sha256', CONFIG.sessionSecret).update(token).digest('hex');
}

export function createSession(db, userId, req) {
  const rawToken = crypto.randomBytes(32).toString('base64url');
  const tokenHash = hashSessionToken(rawToken);
  const id = crypto.randomUUID();
  const expiresAt = new Date(Date.now() + CONFIG.sessionTtlDays * 86400 * 1000).toISOString();
  const userAgent = String(req?.headers?.['user-agent'] || '').slice(0, 250);
  db.prepare(`
    INSERT INTO user_sessions (id, user_id, token_hash, user_agent, expires_at)
    VALUES (?, ?, ?, ?, ?)
  `).run(id, userId, tokenHash, userAgent, expiresAt);

  return { rawToken, expiresAt, cookieHeader: buildSessionCookie(rawToken) };
}

export function buildSessionCookie(rawToken) {
  const maxAge = CONFIG.sessionTtlDays * 86400;
  const parts = [
    `${SESSION_COOKIE_NAME}=${encodeURIComponent(rawToken)}`,
    'Path=/',
    'HttpOnly',
    'SameSite=Lax',
    `Max-Age=${maxAge}`,
  ];
  if (CONFIG.cookieSecure) parts.push('Secure');
  return parts.join('; ');
}

export function buildClearSessionCookie() {
  const parts = [
    `${SESSION_COOKIE_NAME}=`,
    'Path=/',
    'HttpOnly',
    'SameSite=Lax',
    'Max-Age=0',
  ];
  if (CONFIG.cookieSecure) parts.push('Secure');
  return parts.join('; ');
}

export function deleteSession(db, req) {
  const token = extractToken(req);
  if (!token) return;
  const tokenHash = hashSessionToken(token);
  db.prepare('DELETE FROM user_sessions WHERE token_hash = ?').run(tokenHash);
}

function extractToken(req) {
  const authHeader = req.headers.authorization;
  if (typeof authHeader === 'string' && authHeader.startsWith('Bearer ')) {
    return authHeader.slice(7).trim();
  }
  const cookies = parseCookies(req);
  return cookies[SESSION_COOKIE_NAME] || null;
}

export function getAuthenticatedUser(db, req) {
  const token = extractToken(req);
  if (!token) return null;
  const tokenHash = hashSessionToken(token);
  const row = db.prepare(`
    SELECT u.id, u.email, u.full_name, u.is_active, s.id AS session_id, s.expires_at
    FROM user_sessions s
    JOIN users u ON u.id = s.user_id
    WHERE s.token_hash = ?
  `).get(tokenHash);

  if (!row || !row.is_active) return null;
  if (new Date(row.expires_at).getTime() <= Date.now()) {
    db.prepare('DELETE FROM user_sessions WHERE id = ?').run(row.session_id);
    return null;
  }

  const roles = db.prepare(`
    SELECT r.code
    FROM user_roles ur
    JOIN roles r ON r.id = ur.role_id
    WHERE ur.user_id = ?
  `).all(row.id).map((r) => r.code);

  return {
    id: row.id,
    email: row.email,
    fullName: row.full_name,
    roles,
    sessionId: row.session_id,
  };
}

export function requireAuth(user) {
  if (!user) {
    throw new HttpError(401, 'Authentication required. Please sign in.', 'UNAUTHORIZED');
  }
  return user;
}

export function requireRole(user, allowedRoles) {
  requireAuth(user);
  const has = user.roles.some((r) => allowedRoles.includes(r));
  if (!has) {
    throw new HttpError(403, 'You do not have permission to perform this action.', 'FORBIDDEN');
  }
  return user;
}

export function writeAuditLog(db, { actorUserId, action, entityType, entityId = null, metadata = {} }) {
  db.prepare(`
    INSERT INTO audit_logs (id, actor_user_id, action, entity_type, entity_id, metadata_json)
    VALUES (?, ?, ?, ?, ?, ?)
  `).run(crypto.randomUUID(), actorUserId || null, action, entityType, entityId, JSON.stringify(metadata));
}
