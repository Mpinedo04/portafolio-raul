import { createClient } from 'next-sanity';

export const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID || 'xa9cwnu5';
export const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET || 'production';
export const apiVersion = '2024-06-01';

export const client = createClient({
  projectId,
  dataset,
  apiVersion,
  // Con ISR y revalidación por webhook de Next.js, Sanity recomienda useCdn: false
  // para evitar re-cachear datos antiguos del CDN justo después de publicar.
  useCdn: false,
  perspective: 'published',
  stega: {
    enabled: process.env.NODE_ENV !== 'production' || process.env.NEXT_PUBLIC_SANITY_STEGA === 'true',
    studioUrl: '/admin',
  },
});
