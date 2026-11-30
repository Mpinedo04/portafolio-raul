import crypto from 'crypto';
import { revalidatePath, revalidateTag } from 'next/cache';
import { NextResponse } from 'next/server';

const ALLOWED_TAGS = new Set([
  'settings',
  'home',
  'about',
  'contact',
  'studies',
  'workstation',
  'project',
  'equipment',
]);

function timingSafeEqualString(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string') return false;
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

function extractSecret(req) {
  const headerSecret = req.headers.get('x-sanity-revalidate-secret');
  if (headerSecret) return headerSecret;

  const authHeader = req.headers.get('authorization');
  if (authHeader && authHeader.toLowerCase().startsWith('bearer ')) {
    return authHeader.slice(7).trim();
  }

  // Retrocompatibilidad con webhooks ya configurados con ?secret=
  const { searchParams } = new URL(req.url);
  return searchParams.get('secret') || '';
}

export async function POST(req) {
  try {
    const expectedSecret = process.env.SANITY_REVALIDATE_SECRET;
    if (!expectedSecret) {
      console.error('[revalidate] SANITY_REVALIDATE_SECRET no está configurado.');
      return NextResponse.json({ message: 'Revalidation not configured' }, { status: 500 });
    }

    const providedSecret = extractSecret(req);
    if (!timingSafeEqualString(providedSecret, expectedSecret)) {
      return NextResponse.json({ message: 'Invalid token' }, { status: 401 });
    }

    let body = {};
    try {
      const rawText = await req.text();
      if (rawText) body = JSON.parse(rawText);
    } catch {
      body = {};
    }

    const type = typeof body?._type === 'string' ? body._type : null;

    if (type && ALLOWED_TAGS.has(type)) {
      revalidateTag(type, 'max');
    }

    revalidatePath('/', 'layout');

    return NextResponse.json({ revalidated: true, type, now: Date.now() });
  } catch (err) {
    console.error('[revalidate] Error revalidando:', err?.message || err);
    return NextResponse.json({ message: 'Error revalidating' }, { status: 500 });
  }
}
