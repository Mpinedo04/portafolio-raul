import { draftMode } from 'next/headers';
import { client } from './client';

const draftClient = process.env.SANITY_API_READ_TOKEN
  ? client.withConfig({
      token: process.env.SANITY_API_READ_TOKEN,
      useCdn: false,
      perspective: 'previewDrafts',
      stega: {
        enabled: true,
        studioUrl: '/admin',
      },
    })
  : null;

/**
 * Consulta segura a Sanity para Server Components.
 * - Soporta ISR y etiquetas de revalidación (`next.tags`).
 * - Si Draft Mode está activo y `SANITY_API_READ_TOKEN` está definido, lee borradores sin caché.
 * - Si Sanity falla puntualmente, devuelve `fallback` en lugar de romper la página con 500.
 */
export async function sanityFetch(query, params = {}, { tags = [], fallback = null } = {}) {
  let isDraftMode = false;
  try {
    isDraftMode = (await draftMode()).isEnabled;
  } catch {
    isDraftMode = false;
  }

  try {
    if (isDraftMode && draftClient) {
      const data = await draftClient.fetch(query, params, {
        cache: 'no-store',
      });
      return data ?? fallback;
    }

    const fetchOptions = tags.length > 0 ? { next: { tags } } : undefined;
    const data = await client.fetch(query, params, fetchOptions);
    return data ?? fallback;
  } catch (err) {
    console.error('[sanityFetch] Error consultando Sanity:', err?.message || err);
    return fallback;
  }
}
