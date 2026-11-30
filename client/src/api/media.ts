const SERVER_ORIGIN = import.meta.env.DEV ? 'http://localhost:5001' : '';

/**
 * Resolves relative /uploads/... paths against the Express origin in development
 * while leaving full http(s) URLs untouched.
 */
export function resolveMediaUrl(url: string | null | undefined): string | null {
  if (!url) return null;
  const trimmed = url.trim();
  if (!trimmed) return null;
  if (trimmed.startsWith('/uploads/')) {
    return `${SERVER_ORIGIN}${trimmed}`;
  }
  return trimmed;
}
