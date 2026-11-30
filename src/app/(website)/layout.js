import './globals.css';
import { VisualEditing } from 'next-sanity/visual-editing';
import { draftMode } from 'next/headers';
import MouseEffect from '@/components/MouseEffect';
import ScrollProgress from '@/components/ScrollProgress';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { getSiteSettings } from '@/sanity/lib/settings';
import { buildMetadata } from '@/lib/seo';
import { SITE_URL } from '@/lib/site';

// Global Swiper Styles
import 'swiper/css';
import 'swiper/css/effect-cube';
import 'swiper/css/effect-creative';
import 'swiper/css/pagination';

// Contenido cacheado 5 minutos; el webhook de Sanity puede revalidarlo antes.
export const revalidate = 300;

export async function generateMetadata() {
  return {
    metadataBase: new URL(SITE_URL),
    ...(await buildMetadata({ path: '/' })),
  };
}

export default async function RootLayout({ children }) {
  const isDraftMode = (await draftMode()).isEnabled;
  const settings = await getSiteSettings();

  // Robust dictionary lookup: Stega metadata includes invisible characters that break strict string equality.
  // We look for our known keys within the string to bypass this.
  const KNOWN_LOGO_FONTS = ['Poppins', 'Bebas+Neue', 'Oswald', 'Playfair+Display', 'Raleway', 'Inter'];
  const KNOWN_HEADING_FONTS = ['Poppins', 'Oswald', 'Raleway', 'Inter', 'Helvetica'];
  const KNOWN_SUBTITLE_FONTS = ['Poppins', 'Inter', 'Montserrat', 'Raleway', 'Helvetica'];
  const KNOWN_BODY_FONTS = ['Montserrat', 'Lato', 'Open+Sans', 'Nunito', 'Inter'];
  
  const logoFont = KNOWN_LOGO_FONTS.find(k => (settings.logoFont || '').includes(k)) || 'Poppins';
  const headingFont = KNOWN_HEADING_FONTS.find(k => (settings.headingFont || '').includes(k)) || 'Poppins';
  const subtitleFont = KNOWN_SUBTITLE_FONTS.find(k => (settings.subtitleFont || '').includes(k)) || 'Poppins';
  const bodyFont = KNOWN_BODY_FONTS.find(k => (settings.bodyFont || '').includes(k)) || 'Montserrat';
  
  const rawGradient = settings.backgroundGradient || 'gris-premium';
  const backgroundGradient = ['gris-premium', 'azul-oscuro', 'negro-puro', 'grafito', 'carbon', 'obsidiana', 'humo', 'medianoche'].find(
    key => rawGradient.includes(key)
  ) || 'gris-premium';

  const GRADIENTS = {
    'gris-premium': 'linear-gradient(180deg, #383838 0%, #1a1a1a 45%, #060606 100%)',
    'azul-oscuro':  'linear-gradient(180deg, #1a1a2e 0%, #0f0f1a 50%, #050505 100%)',
    'negro-puro':   'linear-gradient(180deg, #111111 0%, #050505 50%, #000000 100%)',
    'grafito':      'linear-gradient(180deg, #2a2a2a 0%, #1a1a1a 50%, #0a0a0a 100%)',
    'carbon':       'linear-gradient(180deg, #1e1e1e 0%, #0a0a09 50%, #030303 100%)',
    'obsidiana':    'linear-gradient(180deg, #151515 0%, #050505 50%, #000000 100%)',
    'humo':         'linear-gradient(180deg, #2c2c2c 0%, #111111 60%, #050505 100%)',
    'medianoche':   'linear-gradient(180deg, #121214 0%, #050506 50%, #000000 100%)',
  };

  const DEFAULT_GRADIENT = GRADIENTS['gris-premium'];
  const gradientValue = GRADIENTS[backgroundGradient] ?? DEFAULT_GRADIENT;

  // Build the dynamic Google Font URL using only weights supported by each family
  // (requesting unsupported weights causes Google Fonts CSS2 API to return HTTP 400).
  const GOOGLE_FONT_SPECS = {
    'Poppins': 'Poppins:wght@400;500;600;700;800;900',
    'Bebas+Neue': 'Bebas+Neue',
    'Oswald': 'Oswald:wght@400;500;600;700',
    'Playfair+Display': 'Playfair+Display:wght@400;500;600;700;800;900',
    'Raleway': 'Raleway:wght@400;500;600;700;800;900',
    'Inter': 'Inter:wght@400;500;600;700;800;900',
    'Montserrat': 'Montserrat:wght@400;500;600;700;800;900',
    'Lato': 'Lato:wght@400;700;900',
    'Open+Sans': 'Open+Sans:wght@400;500;600;700;800',
    'Nunito': 'Nunito:wght@400;500;600;700;800;900',
  };

  const uniqueFonts = Array.from(new Set([logoFont, headingFont, subtitleFont, bodyFont]))
    .filter((f) => f !== 'Helvetica' && GOOGLE_FONT_SPECS[f]);

  const fontUrl = uniqueFonts.length > 0
    ? `https://fonts.googleapis.com/css2?${uniqueFonts.map((f) => `family=${GOOGLE_FONT_SPECS[f]}`).join('&')}&display=swap`
    : null;

  const SERIF_FONTS = new Set(['Playfair+Display']);

  // Helper to format font-family value (replace + with space for CSS)
  const ff = (font) => `'${font.replace(/\+/g, ' ')}', ${SERIF_FONTS.has(font) ? 'serif' : 'sans-serif'}`;

  return (
    <html lang="es">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        {fontUrl && <link href={fontUrl} rel="stylesheet" />}
      </head>
      <body 
        style={{
          '--font-logo': ff(logoFont),
          '--font-heading': ff(headingFont),
          '--font-subtitle': ff(subtitleFont),
          '--font-body': ff(bodyFont),
          '--gradient-bg': gradientValue,
        }}
        data-bg-key={backgroundGradient}
      >
        <ScrollProgress />
        <MouseEffect />
        <Header brandName={settings.brandName} socialLinks={settings.socialLinks} />
        <main>{children}</main>
        <Footer
          brandName={settings.brandName}
          contactEmail={settings.contactEmail}
          footerDescription={settings.footerDescription}
        />
        {isDraftMode && <VisualEditing />}
      </body>
    </html>
  );
}
