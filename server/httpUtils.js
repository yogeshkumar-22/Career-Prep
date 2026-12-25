import { CONFIG } from './config.js';

export class HttpError extends Error {
  constructor(status, message, code = 'ERROR', details = null) {
    super(message);
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

export function setSecurityHeaders(res, origin = '') {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');

  // Allow configured dev/prod origins cleanly with credentials
  const allowedOrigins = CONFIG.corsOrigin
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  if (origin && (allowedOrigins.includes(origin) || allowedOrigins.includes('*'))) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Access-Control-Allow-Credentials', 'true');
    res.setHeader('Vary', 'Origin');
  }
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-Requested-With');
}

export function sendJson(res, status, payload, extraHeaders = {}) {
  const body = JSON.stringify(payload);
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  for (const [k, v] of Object.entries(extraHeaders)) {
    res.setHeader(k, v);
  }
  res.end(body);
}

export function sendError(res, err) {
  const status = err instanceof HttpError ? err.status : 500;
  const code = err instanceof HttpError ? err.code : 'INTERNAL_ERROR';
  const message =
    err instanceof HttpError
      ? err.message
      : CONFIG.nodeEnv === 'production'
      ? 'An unexpected server error occurred.'
      : err?.message || 'Internal server error';
  const payload = { error: { code, message } };
  if (err instanceof HttpError && err.details) {
    payload.error.details = err.details;
  }
  if (status >= 500 && CONFIG.nodeEnv !== 'test') {
    console.error('[API ERROR]', err);
  }
  sendJson(res, status, payload);
}

export function readRawBody(req, maxBytes = 6 * 1024 * 1024) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let total = 0;
    req.on('data', (chunk) => {
      total += chunk.length;
      if (total > maxBytes) {
        req.destroy();
        reject(new HttpError(413, `Request payload exceeds ${Math.round(maxBytes / 1024 / 1024)} MB limit.`, 'PAYLOAD_TOO_LARGE'));
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => resolve(Buffer.concat(chunks)));
    req.on('error', reject);
  });
}

export async function readJsonBody(req, maxBytes = 1024 * 1024) {
  const raw = await readRawBody(req, maxBytes);
  if (!raw.length) return {};
  try {
    return JSON.parse(raw.toString('utf8'));
  } catch {
    throw new HttpError(400, 'Invalid JSON body.', 'INVALID_JSON');
  }
}

export function parseCookies(req) {
  const header = req.headers.cookie;
  if (!header) return {};
  const out = {};
  for (const part of header.split(';')) {
    const eq = part.indexOf('=');
    if (eq <= 0) continue;
    const key = part.slice(0, eq).trim();
    const val = decodeURIComponent(part.slice(eq + 1).trim());
    out[key] = val;
  }
  return out;
}

export function parsePagination(searchParams, defaultLimit = 20, maxLimit = 100) {
  const rawPage = Number(searchParams.get('page') || 1);
  const rawLimit = Number(searchParams.get('limit') || defaultLimit);
  const page = Number.isFinite(rawPage) && rawPage >= 1 ? Math.floor(rawPage) : 1;
  const limit = Number.isFinite(rawLimit) && rawLimit >= 1 ? Math.min(maxLimit, Math.floor(rawLimit)) : defaultLimit;
  return { page, limit, offset: (page - 1) * limit };
}

/**
 * Parses multipart/form-data strictly within maxBytes without external dependencies.
 * Returns { fields: Record<string, string>, files: { fieldName, filename, contentType, buffer }[] }.
 */
export async function readMultipartForm(req, maxBytes = 6 * 1024 * 1024) {
  const ct = String(req.headers['content-type'] || '');
  const match = ct.match(/boundary=(?:"([^"]+)"|([^;\s]+))/i);
  if (!match) {
    throw new HttpError(400, 'Missing multipart boundary.', 'INVALID_MULTIPART');
  }
  const boundary = match[1] || match[2];
  const raw = await readRawBody(req, maxBytes);
  const boundaryBuf = Buffer.from(`--${boundary}`);
  const fields = {};
  const files = [];

  let pos = raw.indexOf(boundaryBuf);
  while (pos !== -1) {
    pos += boundaryBuf.length;
    if (raw.slice(pos, pos + 2).toString() === '--') break; // end boundary
    if (raw.slice(pos, pos + 2).toString() === '\r\n') pos += 2;
    else if (raw[pos] === 0x0a) pos += 1;

    const headerEnd = raw.indexOf(Buffer.from('\r\n\r\n'), pos);
    if (headerEnd === -1) break;
    const headerText = raw.slice(pos, headerEnd).toString('utf8');
    const dataStart = headerEnd + 4;
    const nextBoundary = raw.indexOf(boundaryBuf, dataStart);
    if (nextBoundary === -1) break;

    let dataEnd = nextBoundary;
    if (raw.slice(dataEnd - 2, dataEnd).toString() === '\r\n') dataEnd -= 2;
    else if (raw[dataEnd - 1] === 0x0a) dataEnd -= 1;

    const bodyBuf = raw.slice(dataStart, dataEnd);
    const dispMatch = headerText.match(/Content-Disposition:\s*form-data;\s*name="([^"]+)"(?:;\s*filename="([^"]*)")?/i);
    if (dispMatch) {
      const fieldName = dispMatch[1];
      const filename = dispMatch[2];
      if (filename !== undefined) {
        const typeMatch = headerText.match(/Content-Type:\s*([^\r\n]+)/i);
        files.push({
          fieldName,
          filename: filename.replace(/[/\\]/g, '_'),
          contentType: typeMatch ? typeMatch[1].trim() : 'application/octet-stream',
          buffer: bodyBuf,
        });
      } else {
        fields[fieldName] = bodyBuf.toString('utf8');
      }
    }
    pos = nextBoundary;
  }

  return { fields, files };
}

export function sanitizeUrl(url) {
  if (!url) return null;
  const trimmed = String(url).trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
      throw new HttpError(400, 'Only http/https URLs are permitted.', 'INVALID_URL');
    }
    return parsed.toString();
  } catch (err) {
    if (err instanceof HttpError) throw err;
    throw new HttpError(400, 'Malformed URL.', 'INVALID_URL');
  }
}

export function getClientIp(req) {
  const fwd = req.headers['x-forwarded-for'];
  if (typeof fwd === 'string' && fwd.trim()) {
    return fwd.split(',')[0].trim();
  }
  return req.socket?.remoteAddress || 'unknown';
}
