const API_BASE = import.meta.env.VITE_API_BASE_URL || '/api/v1';

let memToken = null;
try {
  memToken = localStorage.getItem('campusstack-auth-token');
} catch {
  memToken = null;
}

export function setAuthToken(token) {
  memToken = token || null;
  try {
    if (token) localStorage.setItem('campusstack-auth-token', token);
    else localStorage.removeItem('campusstack-auth-token');
  } catch {
    // ignore storage errors
  }
}

export function getAuthToken() {
  return memToken;
}

export async function apiFetch(path, options = {}) {
  const url = `${API_BASE}${path.startsWith('/') ? path : `/${path}`}`;
  const isFormData = options.body instanceof FormData;
  const headers = { ...(options.headers || {}) };
  if (!isFormData && options.body && typeof options.body !== 'string') {
    headers['Content-Type'] = 'application/json';
  }
  if (memToken) {
    headers.Authorization = `Bearer ${memToken}`;
  }

  const res = await fetch(url, {
    ...options,
    credentials: 'include',
    headers,
    body: isFormData || typeof options.body === 'string' || !options.body
      ? options.body
      : JSON.stringify(options.body),
  });

  const ct = res.headers.get('content-type') || '';
  if (res.ok && ct.includes('text/html')) {
    const err = new Error('Backend API unavailable in static preview');
    err.status = 503;
    err.code = 'STATIC_MODE';
    throw err;
  }
  const data = ct.includes('application/json') ? await res.json() : await res.text();
  if (!res.ok) {
    const msg =
      (typeof data === 'object' && data?.error?.message) ||
      `Request failed (${res.status})`;
    const err = new Error(msg);
    err.status = res.status;
    err.code = typeof data === 'object' ? data?.error?.code : 'HTTP_ERROR';
    throw err;
  }
  return data;
}
