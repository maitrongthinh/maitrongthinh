/**
 * Prefixes a `public/` path with the deployment base path.
 *
 * `basePath` in `next.config.mjs` only rewrites URLs Next itself emits; a string written
 * by hand is left alone and would 404 if the site were ever served under a sub-path.
 * Every reference to a file in `public/` goes through here. Absolute URLs are returned
 * untouched.
 */
const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? '';

export function asset(path: string): string {
  if (/^(?:[a-z]+:)?\/\//i.test(path) || path.startsWith('data:')) return path;
  if (!BASE) return path;
  return `${BASE}${path.startsWith('/') ? '' : '/'}${path}`;
}
