import ProjectList from '../ProjectList';
import { buildMetadata } from '@/lib/seo';

export async function generateMetadata() {
  return buildMetadata({
    title: 'Trabajos externos | Raúl García',
    description:
      'Encargos, spots y proyectos audiovisuales realizados por Raúl García para clientes, marcas y empresas.',
    path: '/portfolio/externos',
  });
}

export default function ExternosPage() {
  return <ProjectList category="externo" />;
}
