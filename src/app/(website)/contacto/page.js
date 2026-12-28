import { stripStega } from '@/lib/normalize';
import { DEFAULT_EMAIL } from '@/lib/site';
import { Mail, MapPin } from 'lucide-react';
import styles from './Contact.module.css';
import { sanityFetch } from '@/sanity/lib/fetch';
import { urlForOptimized } from '@/sanity/lib/image';
import ContactForm from './ContactForm';
import PageBanner from '@/components/PageBanner';
import { getSiteSettings } from '@/sanity/lib/settings';
import { buildMetadata } from '@/lib/seo';

export async function generateMetadata() {
  return buildMetadata({
    title: 'Contacto | Raúl García',
    description:
      '¿Tienes un proyecto audiovisual en mente? Escríbeme y hablemos de tu cortometraje, documental o vídeo de marca.',
    path: '/contacto',
  });
}

const DEFAULT_CONTACT = {
  title: "TRABAJEMOS JUNTOS",
  subtitle: "¿Tienes un proyecto en mente? Cuéntame los detalles y hagámoslo realidad.",
  contactLocation: "Proyectos nacionales e internacionales.",
  formspreeId: "",
};

export default async function ContactPage() {
  const [settings, contact] = await Promise.all([
    getSiteSettings(),
    sanityFetch(
      `*[_type == "contact" && _id == "contact"][0]`,
      {},
      { tags: ['contact'], fallback: DEFAULT_CONTACT }
    ),
  ]);

  const cleanEmail = stripStega(settings.contactEmail) || DEFAULT_EMAIL;
  const bannerImg = contact.bannerImage?.asset ? urlForOptimized(contact.bannerImage, { width: 2400, quality: 90 }) : null;
  const bannerFocalPoint = contact.bannerImage?.hotspot || null;

  return (
    <>
      <PageBanner
        title={contact.title}
        subtitle={contact.subtitle}
        backgroundImage={bannerImg}
        focalPoint={bannerFocalPoint}
      />

      <div className={styles.page}>
        <section className={styles.section}>
          <div className="container">
            <div className={styles.grid}>
              <div className={styles.infoCol}>
                <div data-reveal className={styles.infoBlock}>
                  <Mail size={24} color="var(--color-accent)" />
                  <div className={styles.infoText}>
                    <h3>EMAIL</h3>
                    <p>
                      <a href={`mailto:${cleanEmail}`}>{settings.contactEmail || cleanEmail}</a>
                    </p>
                  </div>
                </div>
                <div data-reveal className={styles.infoBlock}>
                  <MapPin size={24} color="var(--color-accent)" />
                  <div className={styles.infoText}>
                    <h3>DISPONIBILIDAD</h3>
                    <p>{contact.contactLocation}</p>
                  </div>
                </div>
              </div>

              <div data-reveal className={styles.formCol}>
                <ContactForm formId={contact.formspreeId} />
              </div>
            </div>
          </div>
        </section>
      </div>
    </>
  );
}
