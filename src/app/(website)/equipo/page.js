import { equipmentCategory } from '@/lib/categories';
import { Camera, Layers, Lightbulb, Mic, Monitor, Wrench, Box, Headphones, Disc, Film } from 'lucide-react';
import styles from './Equipment.module.css';
import { sanityFetch } from '@/sanity/lib/fetch';
import { urlForOptimized } from '@/sanity/lib/image';
import PageBanner from '@/components/PageBanner';
import EmptyState from '@/components/EmptyState';
import { buildMetadata } from '@/lib/seo';

export async function generateMetadata() {
  return buildMetadata({
    title: 'Equipo técnico | Raúl García',
    description:
      'Cámaras, ópticas, sonido, iluminación y estación de edición: el equipo técnico con el que Raúl García produce sus proyectos.',
    path: '/equipo',
  });
}

const CATEGORY_ICONS = {
  video_camaras: Camera,
  video_objetivos: Layers,
  video_accesorios: Wrench,
  sonido_microfonos: Mic,
  sonido_grabadoras: Disc,
  sonido_accesorios: Headphones,
  iluminacion_focos: Lightbulb,
  iluminacion_accesorios: Wrench,
  extras_croma: Film,
  extras_otros: Box,
};

const GROUP_LABELS = {
  video: '🎥 VÍDEO',
  sonido: '🎙️ SONIDO',
  iluminacion: '💡 ILUMINACIÓN',
  extras: '📦 EXTRAS',
};

export default async function EquipmentPage() {
  const [allEquipment, workstation] = await Promise.all([
    sanityFetch(
      `*[_type == "equipment"] | order(orderRank asc, category asc)`,
      {},
      { tags: ['equipment'], fallback: [] },
    ),
    sanityFetch(
      `*[_type == "workstation" && _id == "workstation"][0]{ title, subtitle, bannerImage, components }`,
      {},
      { tags: ['workstation'], fallback: {} },
    ),
  ]);

  const grouped = {};
  for (const item of allEquipment) {
    const config = equipmentCategory(item.category);
    grouped[config.group] ??= [];
    grouped[config.group].push({ ...item, config });
  }

  const pcComponents = workstation.components ?? [];
  const bannerImg = workstation.bannerImage?.asset
    ? urlForOptimized(workstation.bannerImage, { width: 2400, quality: 90 })
    : null;
  const bannerFocalPoint = workstation.bannerImage?.hotspot || null;

  return (
    <>
      <PageBanner
        title={workstation.title || 'EQUIPO TÉCNICO'}
        subtitle={workstation.subtitle || 'Herramientas de alta gama para resultados cinematográficos.'}
        backgroundImage={bannerImg}
        focalPoint={bannerFocalPoint}
      />

      <div className={styles.page}>
        {/* Equipment groups */}
        {Object.entries(GROUP_LABELS).map(([groupKey, groupLabel]) => {
          const items = grouped[groupKey];
          if (!items || items.length === 0) return null;

          return (
            <section
              key={groupKey}
              className={groupKey === 'sonido' || groupKey === 'extras' ? styles.sectionAlt : styles.section}
            >
              <div className="container">
                <h2 className={styles.groupTitle}>{groupLabel}</h2>
                <div className={styles.equipGrid}>
                  {items.map((eq) => {
                    const IconComp = CATEGORY_ICONS[eq.config.value] ?? Box;
                    return (
                      <div key={eq._id} data-reveal className={styles.card}>
                        {eq.image?.asset ? (
                          <div className={styles.cardImage}>
                            <img
                              src={urlForOptimized(eq.image, { width: 700, quality: 78 })}
                              alt={eq.name}
                              loading="lazy"
                              decoding="async"
                            />
                          </div>
                        ) : (
                          <div className={styles.cardIconRow}>
                            <IconComp size={22} />
                            <span className={styles.catLabel}>{eq.config.label}</span>
                          </div>
                        )}
                        <div className={styles.cardBody}>
                          <h3>{eq.name}</h3>
                          {eq.model && <p className={styles.model}>{eq.model}</p>}
                          {eq.specs && <p className={styles.specs}>{eq.specs}</p>}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </section>
          );
        })}

        {/* Empty state if no equipment */}
        {allEquipment.length === 0 && (
          <section className={styles.section}>
            <div className="container">
              <div className={styles.emptyState}>
                <EmptyState type="equipment" title="Inventario en preparación" />
              </div>
            </div>
          </section>
        )}

        {pcComponents.length > 0 && (
          <section className={styles.pcSection}>
            <div className="container">
              <div className={styles.pcHeader}>
                <Monitor size={64} color="var(--color-accent)" />
                <h2>ESTACIÓN DE EDICIÓN</h2>
              </div>
              <div className={styles.pcGrid}>
                {pcComponents.map((c) => (
                  <div key={c._key} className={styles.pcSpec}>
                    <strong>{c.componentName}</strong>
                    <span className={styles.pcValue}>{c.value}</span>
                    {c.specs && <span className={styles.pcDetail}>{c.specs}</span>}
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}
      </div>
    </>
  );
}
