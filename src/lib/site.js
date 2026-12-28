export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || 'https://portafolio-raul-sigma.vercel.app'
).replace(/\/$/, '');

export const SITE_NAME = 'Raúl García';
export const DEFAULT_TITLE = 'Raúl García | Filmmaker & Editor de Vídeo';
export const DEFAULT_DESCRIPTION =
  'Portafolio de Raúl García, filmmaker y editor de vídeo especializado en cortometrajes, documentales y piezas audiovisuales.';

export const DEFAULT_EMAIL = 'raulgarciafernandez2004@gmail.com';
export const DEFAULT_BRAND = SITE_NAME.toUpperCase();
