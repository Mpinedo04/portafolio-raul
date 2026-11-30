import { draftMode } from 'next/headers';
import { redirect } from 'next/navigation';

function getSafeRedirectPath(rawPath) {
  if (typeof rawPath !== 'string') return '/';
  const trimmed = rawPath.trim();
  if (!trimmed || trimmed.includes('\\') || /^[a-zA-Z][a-zA-Z\d+\-.]*:/.test(trimmed)) {
    return '/';
  }
  const normalized = trimmed.startsWith('/') ? trimmed : `/${trimmed}`;
  if (normalized.startsWith('//')) return '/';
  return normalized;
}

export async function GET(request) {
  (await draftMode()).disable();
  const { searchParams } = new URL(request.url);
  const redirectTo = searchParams.get('redirect') || '/';
  redirect(getSafeRedirectPath(redirectTo));
}
