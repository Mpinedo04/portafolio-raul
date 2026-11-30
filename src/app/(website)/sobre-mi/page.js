import styles from './About.module.css';
import { sanityFetch } from '@/sanity/lib/fetch';
import { urlForOptimized } from '@/sanity/lib/image';
import { Download, FileText } from 'lucide-react';
import PageBanner from '@/components/PageBanner';
import ActionGallery from '@/components/ActionGallery';
import { buildMetadata } from '@/lib/seo';

export async function generateMetadata() {
  return buildMetadata({
    title: 'Sobre mí | Raúl García',
    description:
      'Trayectoria, formación y proceso creativo de Raúl García, filmmaker y editor de vídeo especializado en cine y documental.',
    path: '/sobre-mi',
  });
}

function splitParagraphs(text) {
  if (typeof text !== 'string') return [];

  return text
    .split(/\r?\n\s*\r?\n/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);
}

export default async function AboutPage() {
  const about = await sanityFetch(
    `*[_type == "about" && _id == "about"][0]{
      bio, title, subtitle, storyTitle,
      profileImage, bannerImage, stages,
      "cvUrl": cvFile.asset->url,
      galleryTitle, galleryEffect, actionPhotos
    }`,
    {},
    { tags: ['about'], fallback: {} }
  );

  const stages = about.stages || [];
  const bannerImg = about.bannerImage?.asset ? urlForOptimized(about.bannerImage, { width: 2400, quality: 90 }) : null;
  const bannerFocalPoint = about.bannerImage?.hotspot || null;
  const validActionPhotos = Array.isArray(about.actionPhotos)
    ? about.actionPhotos.filter((photo) => Boolean(photo?.asset))
    : [];
  const hasActionPhotos = validActionPhotos.length > 0;
  const cvDownloadUrl = about.cvUrl
    ? `${about.cvUrl}${about.cvUrl.includes('?') ? '&' : '?'}dl=`
    : null;

  const KNOWN_EFFECTS = ['cube', 'sweep', 'cards', 'fade'];
  const rawEffect = about.galleryEffect || '';
  const resolvedEffect = KNOWN_EFFECTS.find(k => rawEffect.includes(k)) || 'cube';

  return (
    <>
      <PageBanner
        title={about.title || "BIO & TRAYECTORIA"}
        subtitle={about.subtitle || "La evolución de un apasionado por el séptimo arte."}
        backgroundImage={bannerImg}
        focalPoint={bannerFocalPoint}
      />

      <div className={styles.page}>
        {/* Intro: foto + bio corta */}
        <section className={styles.intro}>
          <div className="container">
            <div className={styles.introGrid}>
              <div className={styles.imageCol}>
                <div className={styles.profileBox}>
                  <img
                    src={about.profileImage?.asset ? urlForOptimized(about.profileImage, { width: 900, quality: 82 }) : "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=1974&auto=format&fit=crop"}
                    alt="Raúl García"
                    decoding="async"
                  />
                </div>
              </div>
              <div className={styles.textCol}>
                <h2>{about.storyTitle || "CÓMO LLEGUÉ AQUÍ"}</h2>
                <p className="text-justified" style={{ whiteSpace: 'pre-line' }}>
                  {about.bio || ""}
                </p>
                {cvDownloadUrl && (
                  <a
                    href={cvDownloadUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={styles.cvButton}
                    download
                  >
                    <FileText size={18} />
                    <span>Descargar CV</span>
                    <Download size={16} />
                  </a>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* Timeline alternado */}
        {stages.length > 0 && (
          <section className={styles.timeline}>
            <div className="container">
              <h2 className={styles.timelineTitle}>MI TRAYECTORIA</h2>
              <div className={styles.timelineList}>
                {stages.map((stage, i) => (
                  <div key={i} className={`${styles.timelineItem} ${i % 2 !== 0 ? styles.reverse : ''}`}>
                    <div className={styles.timelineImage}>
                      {stage.stageImage?.asset ? (
                        <img src={urlForOptimized(stage.stageImage, { width: 900, quality: 82 })} alt={stage.stageTitle || `Etapa ${i + 1}`} loading="lazy" decoding="async" />
                      ) : (
                        <div className={styles.imagePlaceholder}></div>
                      )}
                    </div>
                    <div className={styles.timelineText}>
                      <h3>{stage.stageTitle}</h3>
                      <div className={`${styles.timelineParagraphs} text-justified`}>
                        {splitParagraphs(stage.stageText).map((paragraph, paragraphIndex) => (
                          <p key={paragraphIndex}>{paragraph}</p>
                        ))}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* Galería En Acción */}
        {hasActionPhotos && (
          <section className={styles.gallery}>
            <div className="container">
              <h2 className={styles.timelineTitle}>{about.galleryTitle || "EN ACCIÓN"}</h2>

              <ActionGallery photos={validActionPhotos} effect={resolvedEffect} />
            </div>
          </section>
        )}
      </div>
    </>
  );
}
