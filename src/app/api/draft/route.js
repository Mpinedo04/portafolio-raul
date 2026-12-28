import { getSafeRedirectPath, timingSafeEqualString } from '@/lib/api';
import { draftMode } from 'next/headers';
import { redirect } from 'next/navigation';
import { defineEnableDraftMode } from 'next-sanity/draft-mode';
import { client } from '@/sanity/lib/client';

const sanityDraftHandler = process.env.SANITY_API_READ_TOKEN
  ? defineEnableDraftMode({
      client: client.withConfig({ token: process.env.SANITY_API_READ_TOKEN }),
    }).GET
  : null;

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
