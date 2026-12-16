const REDIRECT_KEY = 'secondbell.pending_redirect';

const SAFE_INTERNAL_PREFIXES = [
  '/',
  '/dashboard',
  '/character',
  '/worlds',
  '/quest',
  '/arena',
  '/boss',
  '/assessment',
  '/gaps',
  '/roadmap',
  '/mentor',
  '/projects',
  '/passport',
  '/achievements',
  '/settings',
  '/about',
  '/how-it-works',
  '/reviewer',
];

export function isSafeInternalRoute(path: string | null | undefined): path is string {
  if (!path || typeof path !== 'string') return false;
  if (!path.startsWith('/') || path.startsWith('//')) return false;
  return SAFE_INTERNAL_PREFIXES.some(
    (prefix) => path === prefix || (prefix !== '/' && path.startsWith(`${prefix}/`)) || path.startsWith(`${prefix}?`)
  );
}

export function setPendingRedirect(path: string): void {
  if (!isSafeInternalRoute(path)) return;
  try {
    window.sessionStorage.setItem(REDIRECT_KEY, path);
  } catch {
    // ignore storage failures
  }
}

export function peekPendingRedirect(): string | null {
  try {
    const val = window.sessionStorage.getItem(REDIRECT_KEY);
    return isSafeInternalRoute(val) ? val : null;
  } catch {
    return null;
  }
}

export function consumePendingRedirect(): string | null {
  try {
    const val = window.sessionStorage.getItem(REDIRECT_KEY);
    window.sessionStorage.removeItem(REDIRECT_KEY);
    return isSafeInternalRoute(val) ? val : null;
  } catch {
    return null;
  }
}
