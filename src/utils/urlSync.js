/**
 * Lightweight URL query synchronization so browser Back/Forward works
 * and students can share direct links to any portal, semester, doc, or company.
 */

const VALID_PORTALS = new Set(['home', 'semesters', 'docs', 'interview', 'placement']);

export function readRouteFromUrl() {
  if (typeof window === 'undefined') {
    return { portal: 'home' };
  }
  const params = new URLSearchParams(window.location.search);
  const portal = params.get('portal');
  return {
    portal: VALID_PORTALS.has(portal) ? portal : 'home',
    branchId: params.get('branch') || undefined,
    semId: params.get('sem') || undefined,
    subjectId: params.get('sub') || undefined,
    chapterId: params.get('ch') || undefined,
    docId: params.get('doc') || undefined,
    subTab: params.get('tab') || undefined,
    topic: params.get('topic') || undefined,
    companyId: params.get('company') || undefined,
    problemId: params.get('problem') || undefined,
  };
}

export function writeRouteToUrl(state, replace = false) {
  if (typeof window === 'undefined') return;
  const params = new URLSearchParams();
  if (state.portal && state.portal !== 'home') {
    params.set('portal', state.portal);
  }
  if (state.portal === 'semesters' && state.semId) {
    if (state.branchId) params.set('branch', state.branchId);
    params.set('sem', state.semId);
    if (state.subjectId) params.set('sub', state.subjectId);
    if (state.chapterId) params.set('ch', state.chapterId);
  }
  if (state.portal === 'docs' && state.docId) {
    params.set('doc', state.docId);
  }
  if (state.portal === 'interview') {
    if (state.subTab) params.set('tab', state.subTab);
    if (state.topic && state.topic !== 'All') params.set('topic', state.topic);
    if (state.problemId) params.set('problem', state.problemId);
  }
  if (state.portal === 'placement') {
    if (state.subTab) params.set('tab', state.subTab);
    if (state.companyId) params.set('company', state.companyId);
  }

  const qs = params.toString();
  const nextUrl = qs ? `${window.location.pathname}?${qs}` : window.location.pathname;
  if (nextUrl === `${window.location.pathname}${window.location.search}`) return;

  if (replace) {
    window.history.replaceState(state, '', nextUrl);
  } else {
    window.history.pushState(state, '', nextUrl);
  }
}
