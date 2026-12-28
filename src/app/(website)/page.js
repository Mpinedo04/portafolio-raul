import Hero from '@/components/Hero';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import styles from './page.module.css';
import { sanityFetch } from '@/sanity/lib/fetch';
import { urlForOptimized } from '@/sanity/lib/image';
import ProjectMedia from '@/components/ProjectMedia';
import { stripStega } from '@/lib/normalize';
import { buildMetadata } from '@/lib/seo';

export async function generateMetadata() {
  return buildMetadata({ path: '/' });
}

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
      { tags: ['home'], fallback: {} },
    ),
    sanityFetch(`*[_type == "about" && _id == "about"][0]{ bio }`, {}, { tags: ['about'], fallback: { bio: '' } }),
    sanityFetch(
      `*[_type == "project" && featured == true] | order(orderRank asc, _createdAt desc) {
        _id, title, subtitle, customLabel, year, role, category, videoUrl, mainImage
      }`,
      {},
      { tags: ['project'], fallback: [] },
    ),
  ]);

  const bio = stripStega(about.bio);
  const excerpt = bio.length > 280 ? bio.slice(0, 280) + '...' : bio;

  return (
    <>
      <Hero
        nameLine1={home.nameLine1}
        name={home.name}
        subHeadline={home.subHeadline}
        headline={home.headline}
        backgroundImage={
          home.heroImage?.asset ? urlForOptimized(home.heroImage, { width: 2400, quality: 90 }) : null
        }
        focalPoint={home.heroImage?.hotspot || null}
        heroButtons={home.heroButtons}
      />

      <section className={styles.intro}>
        <div className="container">
          <div className={styles.introText}>
            <h2>ACERCA DE MÍ</h2>
            {excerpt.split('\n').map((paragraph, i) => paragraph.trim() && <p key={i}>{paragraph}</p>)}
            <Link href="/sobre-mi" className={styles.link}>
              Conoce mi historia <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </section>

      {projects.length > 0 && (
        <section className={styles.featured}>
          <div className="container">
            <div className={styles.header}>
              <h2>TRABAJOS DESTACADOS</h2>
              <Link href="/portfolio" className={styles.viewAll}>
                Todos mis proyectos
              </Link>
            </div>

            <div className={styles.grid}>
              {projects.map((project) => (
                <div key={project._id} data-reveal className={styles.projectCard}>
                  <div className={styles.imageWrapper}>
                    <ProjectMedia project={project} />
                  </div>
                  <div className={styles.projectInfo}>
                    <div className={styles.projectMeta}>
                      <span className={styles.badge}>{project.customLabel || project.category || 'PROYECTO'}</span>
                      {Boolean(project.year) && <span className={styles.yearBadge}>{project.year}</span>}
                    </div>
                    <h3 className="uppercase">{project.title}</h3>
                    {project.subtitle && <p className={styles.subtitle}>{project.subtitle}</p>}
                    <span className={styles.role}>Rol: {project.role}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
