import Hero from '@/components/Hero';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import styles from './page.module.css';
import { sanityFetch } from '@/sanity/lib/fetch';
import { urlForOptimized } from '@/sanity/lib/image';
import VideoEmbed from '@/components/VideoEmbed';
import { buildMetadata } from '@/lib/seo';

export async function generateMetadata() {
  return buildMetadata({ path: '/' });
}

const DEFAULT_HOME = {
  nameLine1: "PORTAFOLIO",
  name: "RAÚL GARCÍA",
  subHeadline: "CREANDO HISTORIAS A TRAVÉS DEL VISOR",
  headline: "Filmmaker & Editor de Vídeo",
  heroImage: null,
  heroButtons: {
    primaryText: "Todos mis proyectos",
    primaryUrl: "/portfolio",
    secondaryText: "Trabajemos Juntos",
    secondaryUrl: "/contacto"
  },
};

export default async function Home() {
  const [home, about, projects] = await Promise.all([
    sanityFetch(
      `*[_type == "home" && _id == "home"][0]{
        nameLine1,
        name,
        subHeadline,
        headline,
        heroImage,
        heroButtons
      }`,
      {},
      { tags: ['home'], fallback: DEFAULT_HOME }
    ),
    sanityFetch(
      `*[_type == "about" && _id == "about"][0]{ bio }`,
      {},
      { tags: ['about'], fallback: { bio: '' } }
    ),
    sanityFetch(
      `*[_type == "project" && featured == true] | order(orderRank asc, _createdAt desc) {
        _id, title, subtitle, customLabel, year, role, category, videoUrl, mainImage
      }`,
      {},
      { tags: ['project'], fallback: [] }
    ),
  ]);

  return (
    <div className={styles.about}>
        <Hero 
          nameLine1={home.nameLine1}
          name={home.name} 
          subHeadline={home.subHeadline}
          headline={home.headline} 
          backgroundImage={(home.heroImage?.asset) ? urlForOptimized(home.heroImage, { width: 2400, quality: 90 }) : null}
          focalPoint={home.heroImage?.hotspot || null}
          heroButtons={home.heroButtons}
        />

        <section className={styles.intro}>
          <div className="container">
            <div className={styles.introContent}>
              <div className={styles.introText}>
                <h2>ACERCA DE MÍ</h2>
                {(() => {
                  const bio = (about?.bio || "").replace(/[\u200B-\u200D\uFEFF]/g, '');
                  const truncatedBio = bio.length > 280 ? bio.substring(0, 280) + "..." : bio;
                  return truncatedBio.split('\n').map((paragraph, i) => (
                    paragraph.trim() && <p key={i}>{paragraph}</p>
                  ));
                })()}
                <Link href="/sobre-mi" className={styles.link}>
                  Conoce mi historia <ArrowRight size={16} />
                </Link>
              </div>
            </div>
          </div>
        </section>

        <section className={styles.featured}>
          <div className="container">
            <div className={styles.header}>
              <h2>TRABAJOS DESTACADOS</h2>
              <Link href="/portfolio" className={styles.viewAll}>
                Todos mis proyectos
              </Link>
            </div>
              
            <div className={styles.grid}>
              {projects.length > 0 ? (
                projects.map((project) => (
                  <div key={project._id} className={styles.projectCard}>
                    <div className={styles.imageWrapper}>
                      {project.videoUrl ? (
                        <VideoEmbed 
                          url={project.videoUrl} 
                          title={project.title} 
                          thumbnail={(project.mainImage?.asset) ? urlForOptimized(project.mainImage, { width: 900, quality: 82 }) : null}
                        />
                      ) : (
                        <img 
                          src={(project.mainImage?.asset) ? urlForOptimized(project.mainImage, { width: 900, quality: 82 }) : "https://images.unsplash.com/photo-1485846234645-a62644ef7467?q=80&w=2069&auto=format&fit=crop"}
                          alt={project.title} 
                          loading="lazy"
                          decoding="async"
                        />
                      )}
                    </div>
                    <div className={styles.projectInfo}>
                      <div className={styles.projectMeta}>
                        <span className={styles.badge}>{project.customLabel || project.category || "PROYECTO"}</span>
                        {Boolean(project.year) && <span className={styles.yearBadge}>{project.year}</span>}
                      </div>
                      <h3 className="uppercase">{project.title}</h3>
                      {project.subtitle && <p className={styles.subtitle}>{project.subtitle}</p>}
                      <span className={styles.role}>Rol: {project.role}</span>
                    </div>
                  </div>
                ))
              ) : (
                <>
                  <div className={styles.projectCard}>
                    <div className={styles.imageWrapper}>
                      <img src="https://images.unsplash.com/photo-1485846234645-a62644ef7467?q=80&w=2069&auto=format&fit=crop" alt="Proyecto destacado" loading="lazy" decoding="async" />
                    </div>
                    <div className={styles.projectInfo}>
                      <span className={styles.badge}>PROYECTO</span>
                      <h3>CATARSIS</h3>
                      <p className={styles.subtitle}>Cortometraje de ficción</p>
                      <span className={styles.role}>Rol: Director & Montador</span>
                    </div>
                  </div>
                  <div className={styles.projectCard}>
                    <div className={styles.imageWrapper}>
                      <img src="https://images.unsplash.com/photo-1492691527719-9d1e07e534b4?q=80&w=2071&auto=format&fit=crop" alt="Proyecto destacado" loading="lazy" decoding="async" />
                    </div>
                    <div className={styles.projectInfo}>
                      <span className={styles.badge}>PROYECTO</span>
                      <h3>IMÁGENES OCULTAS</h3>
                      <p className={styles.subtitle}>Documental experimental</p>
                      <span className={styles.role}>Rol: Director de Fotografía</span>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </section>
    </div>
  );
}
