import BtsGallery from '@/components/BtsGallery';
import EmptyState from '@/components/EmptyState';
import PageBanner from '@/components/PageBanner';
import ProjectMedia from '@/components/ProjectMedia';
import { getSiteSettings } from '@/sanity/lib/settings';
import { sanityFetch } from '@/sanity/lib/fetch';
import { urlForOptimized } from '@/sanity/lib/image';
import styles from './Portfolio.module.css';

const PROJECTS_QUERY = `*[_type == "project" && category == $category] | order(orderRank asc, _createdAt desc) {
  _id, title, subtitle, customLabel, year, description, role, videoUrl, mainImage,
  behindTheScenes[]{ ..., "url": coalesce(asset->url, url) }
}`;

function ProjectCard({ project, defaultLabel }) {
  const { behindTheScenes, customLabel, year, title, subtitle, description, role } = project;
  return (
    <div className={styles.projectItem} data-project data-reveal>
      {(project.videoUrl || project.mainImage?.asset) && (
        <div className={styles.mediaSide}>
          <ProjectMedia project={project} className={styles.mainImage} />
        </div>
      )}
      <div className={styles.textSide}>
        {behindTheScenes?.length > 0 && <BtsGallery items={behindTheScenes} />}
        <div className={styles.projectMeta}>
          <span className={styles.category}>{customLabel || defaultLabel}</span>
          {Boolean(year) && <span className={styles.yearBadge}>{year}</span>}
        </div>
        <h3 className="uppercase">{title}</h3>
        {subtitle && <p className={styles.subtitle}>{subtitle}</p>}
        {description && <p className={styles.description}>{description}</p>}
        {role && (
          <div className={styles.roleBlock}>
            <strong>ROL:</strong> {role}
          </div>
        )}
      </div>
    </div>
  );
}

export default async function ProjectList({ category }) {
  const [settings, projects] = await Promise.all([
    getSiteSettings(),
    sanityFetch(PROJECTS_QUERY, { category }, { tags: ['project'] }),
  ]);
  const { title, subtitle, banner, defaultLabel, emptyTitle, type } =
    category === 'propio'
      ? {
          type: 'propios',
          title: settings.propiosTitle || 'PROYECTOS PROPIOS',
          subtitle: settings.propiosSubtitle || 'Cortometrajes, estudios y experimentación personal.',
          banner: settings.propiosBanner,
          defaultLabel: 'PERSONAL',
          emptyTitle: 'Aún no hay proyectos propios publicados',
        }
      : {
          type: 'externos',
          title: settings.externosTitle || 'TRABAJOS EXTERNOS',
          subtitle:
            settings.externosSubtitle || 'Explora mis trabajos profesionales para clientes, marcas y empresas.',
          banner: settings.externosBanner,
          defaultLabel: 'PROFESIONAL',
          emptyTitle: 'Aún no hay trabajos externos publicados',
        };

  return (
    <>
      <PageBanner
        title={title}
        subtitle={subtitle}
        backgroundImage={banner?.asset ? urlForOptimized(banner, { width: 2400, quality: 90 }) : null}
        focalPoint={banner?.hotspot}
      />
      <div className={styles.portfolio}>
        <section className={styles.section}>
          <div className="container">
            <div className={styles.list}>
              {projects?.length ? (
                projects.map((project) => (
                  <ProjectCard key={project._id} project={project} defaultLabel={defaultLabel} />
                ))
              ) : (
                <EmptyState
                  type={type}
                  title={projects === null ? 'No se han podido cargar los proyectos' : emptyTitle}
                  subtitle={projects === null ? 'Vuelve a intentarlo en unos minutos.' : undefined}
                />
              )}
            </div>
          </div>
        </section>
      </div>
    </>
  );
}
