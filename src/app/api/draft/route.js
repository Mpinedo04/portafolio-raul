import crypto from 'crypto';
import { draftMode } from 'next/headers';
import { redirect } from 'next/navigation';
import { defineEnableDraftMode } from 'next-sanity/draft-mode';
import { client } from '@/sanity/lib/client';

const sanityDraftHandler = process.env.SANITY_API_READ_TOKEN
  ? defineEnableDraftMode({
      client: client.withConfig({ token: process.env.SANITY_API_READ_TOKEN }),
    }).GET
  : null;

function timingSafeEqualString(a, b) {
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
  const { searchParams } = new URL(request.url);

  // 1. Flujo oficial de Sanity Presentation Tool (requiere SANITY_API_READ_TOKEN).
  if (sanityDraftHandler && searchParams.has('sanity-preview-secret')) {
    return sanityDraftHandler(request);
  }

  // 2. Activación manual protegida por secreto (header o query).
  const expectedSecret = process.env.SANITY_DRAFT_SECRET || process.env.SANITY_REVALIDATE_SECRET;
  const providedSecret =
    request.headers.get('x-sanity-draft-secret') || searchParams.get('secret') || '';

  if (!expectedSecret || !timingSafeEqualString(providedSecret, expectedSecret)) {
    return new Response('Unauthorized', { status: 401 });
  }

  (await draftMode()).enable();

  const target = searchParams.get('sanity-preview-pathname') || searchParams.get('slug') || '/';
  redirect(getSafeRedirectPath(target));
}
