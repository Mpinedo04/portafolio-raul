import { FileText } from 'lucide-react';
import styles from './Studies.module.css';
import { sanityFetch } from '@/sanity/lib/fetch';
import { urlForOptimized } from '@/sanity/lib/image';
import PageBanner from '@/components/PageBanner';
import EmptyState from '@/components/EmptyState';
import { buildMetadata } from '@/lib/seo';

export async function generateMetadata() {
  return buildMetadata({
    title: 'Estudios y formación | Raúl García',
    description:
      'Formación académica, cursos, certificaciones y nivel de dominio del software audiovisual que utiliza Raúl García.',
    path: '/estudios',
  });
}

export default async function StudiesPage() {
  const data = await sanityFetch(
    `*[_type == "studies" && _id == "studies"][0]{
      ...,
      courses[]{
        ...,
        "certificateFileUrl": certificateFile.asset->url
      }
    }`,
    {},
    { tags: ['studies'], fallback: {} }
  );

  const education = data.education || [];
  const courses = data.courses || [];
  const software = data.software || [];

  // Group software by category
  const softwareByCategory = software.reduce((acc, sw) => {
    const raw = (sw.category || 'other').toLowerCase();
    // Sanity Stega metadata contains invisible characters that break object keys.
    // We "snap" the raw string to our known keys to ensure proper grouping.
    const cat = ['video', 'audio', 'design', 'vfx'].find(k => raw.includes(k)) || 'other';
    
    if (!acc[cat]) acc[cat] = [];
    acc[cat].push(sw);
    return acc;
  }, {});

  const categoryLabels = {
    video: 'Edición de Vídeo',
    audio: 'Audio / Sonido',
    design: 'Edición Fotográfica / Diseño',
    vfx: 'Efectos Visuales / Animación',
    other: 'Otros',
  };

  const bannerImg = data.bannerImage?.asset ? urlForOptimized(data.bannerImage, { width: 2400, quality: 90 }) : null;
  const bannerFocalPoint = data.bannerImage?.hotspot || null;

  return (
    <>
      <PageBanner 
        title={data.title || "ESTUDIOS Y CONOCIMIENTOS"} 
        subtitle={data.subtitle || "Formación académica, certificaciones y herramientas profesionales."}
        backgroundImage={bannerImg}
        focalPoint={bannerFocalPoint}
      />

      <div className={styles.page}>
        {/* Formación Académica */}
        {education.length > 0 && (
          <section className={styles.section}>
            <div className="container">
              <h2 className={styles.sectionTitle}>FORMACIÓN ACADÉMICA</h2>
              <div className={styles.educationList}>
                {education.map((item, i) => (
                  <div key={i} className={styles.educationCard}>
                    {item.logo?.asset && (
                      <div className={styles.logoCol}>
                        <img src={urlForOptimized(item.logo, { width: 160, quality: 80 })} alt={item.institution} loading="lazy" decoding="async" />
                      </div>
                    )}
                    <div className={styles.eduInfo}>
                      <h3>{item.degree}</h3>
                      <p className={styles.institution}>{item.institution}</p>
                      <div className={styles.eduMeta}>
                        {item.year && <span>{item.year}</span>}
                        {item.grade && <span className={styles.grade}>Nota: {item.grade}</span>}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* Cursos */}
        {courses.length > 0 && (
          <section className={styles.section}>
            <div className="container">
              <h2 className={styles.sectionTitle}>CURSOS Y CERTIFICACIONES</h2>
              <div className={styles.coursesGrid}>
                {courses.map((course, i) => (
                  <div key={i} className={styles.courseCard}>
                    <div className={styles.courseContent}>
                      <h4>{course.courseName}</h4>
                      <p className={styles.institution}>{course.institution}</p>
                      {course.year && <span className={styles.year}>{course.year}</span>}
                      {course.description && <p className={styles.courseDescription}>{course.description}</p>}
                    </div>
                    
                    {(course.certificateFileUrl || course.certificate) && (
                      <a 
                        href={course.certificateFileUrl || course.certificate} 
                        target="_blank" 
                        rel="noopener noreferrer" 
                        className={styles.certLink}
                      >
                        <FileText size={18} className={styles.pdfIcon} />
                        <span>Ver Certificado (PDF)</span>
                      </a>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* Software */}
        {Object.keys(softwareByCategory).length > 0 && (
          <section className={styles.sectionAlt}>
            <div className="container">
              <h2 className={styles.sectionTitle}>SOFTWARE Y PROGRAMAS</h2>
              <p className={styles.softwareLegend}>Nivel de dominio del 1 (Básico) al 5 (Experto)</p>
              <div className={styles.softwareGroups}>
                {Object.entries(softwareByCategory)
                  .sort(([a], [b]) => {
                    const order = ['video', 'audio', 'design', 'vfx', 'other'];
                    return order.indexOf(a) - order.indexOf(b);
                  })
                  .map(([cat, items]) => (
                  <div key={cat} className={styles.softwareGroup}>
                    <h3 className={styles.groupTitle}>{categoryLabels[cat] || cat}</h3>
                    <div className={styles.softwareGrid}>
                      {items.map((sw, i) => {
                        const level =
                          typeof sw.level === 'number' && !Number.isNaN(sw.level)
                            ? Math.min(5, Math.max(1, Math.round(sw.level)))
                            : null;
                        return (
                          <div key={i} className={`${styles.softwareCard} ${level === 5 ? styles.expertCard : ''}`}>
                            {sw.icon?.asset && (
                              <img src={urlForOptimized(sw.icon, { width: 128, quality: 80 })} alt={sw.softwareName} className={styles.swIcon} loading="lazy" decoding="async" />
                            )}
                            <div className={styles.swInfo}>
                              <div className={styles.swHeader}>
                                <h4>{sw.softwareName}</h4>
                                {level === 5 && <span className={styles.expertBadge}>EXPERTO</span>}
                              </div>
                              {level && (
                                <div className={styles.swLevelContainer}>
                                  <div className={styles.progressBar}>
                                    <div
                                      className={`${styles.progress} ${level === 5 ? styles.shimmerBar : ''} ${styles[`level${level}`]}`}
                                      style={{ width: `${(level / 5) * 100}%` }}
                                    ></div>
                                  </div>
                                  <div className={styles.levelDetails}>
                                    <div className={styles.levelMetrics}>
                                      {[1, 2, 3, 4, 5].map(n => (
                                        <span key={n} className={`${styles.levelNum} ${n === level ? styles.activeNum : ''}`}>
                                          {n}
                                        </span>
                                      ))}
                                    </div>
                                    <span className={styles.levelText}>
                                      {
                                        level === 5 ? 'Dominio Total' :
                                        level === 4 ? 'Avanzado' :
                                        level === 3 ? 'Intermedio' :
                                        level === 2 ? 'Básico' : 'Principiante'
                                      }
                                    </span>
                                  </div>
                                </div>
                              )}
                              {sw.briefDescription && (
                                <p className={styles.swBriefDescription}>{sw.briefDescription}</p>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* Empty state */}
        {education.length === 0 && courses.length === 0 && software.length === 0 && (
          <section className={styles.section}>
            <div className="container">
              <div className={styles.emptyState}>
                <EmptyState
                  type="studies"
                  title="Contenido en preparación"
                  subtitle="Añade tus estudios, cursos y software desde el Centro de Mando."
                />
              </div>
            </div>
          </section>
        )}
      </div>
    </>
  );
}
