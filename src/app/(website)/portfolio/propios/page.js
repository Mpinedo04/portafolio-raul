import ProjectList from '../ProjectList';
import { buildMetadata } from '@/lib/seo';

export async function generateMetadata() {
  return buildMetadata({
    title: 'Proyectos propios | Raúl García',
    description:
      'Cortometrajes, documentales y piezas de autor creadas por Raúl García, con material de detrás de cámaras.',
    path: '/portfolio/propios',
  });
}

export default function PropiosPage() {
  return <ProjectList category="propio" />;
}
