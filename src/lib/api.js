import crypto from 'node:crypto';

export function timingSafeEqualString(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string') return false;
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

/**
 * Permite únicamente rutas internas que empiecen por un único `/`.
 * Bloquea open redirects (`//evil.com`, `https://...`, barras invertidas, etc.).
 */
export function getSafeRedirectPath(rawPath) {
  if (typeof rawPath !== 'string') return '/';
  const trimmed = rawPath.trim();
  if (!trimmed || trimmed.includes('\\') || /^[a-zA-Z][a-zA-Z\d+\-.]*:/.test(trimmed)) {
    return '/';
  }
  const normalized = trimmed.startsWith('/') ? trimmed : `/${trimmed}`;
  if (normalized.startsWith('//')) return '/';
  return normalized;
}
