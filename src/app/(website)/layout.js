import { resolveTheme } from '@/lib/theme';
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

  const { style, fontUrl } = resolveTheme(settings);

  return (
    <html lang="es">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href={fontUrl} rel="stylesheet" />
      </head>
      <body style={style}>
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
