import { defineLocations } from 'sanity/presentation';

export const resolve = {
  locations: {
    settings: defineLocations({
      message: 'Configuración Global (Cabecera, Pie de Página)',
      resolve: () => ({
        locations: [
          { title: 'Home', href: '/' },
          { title: 'Proyectos', href: '/portfolio' },
          { title: 'Sobre Mí', href: '/sobre-mi' },
          { title: 'Equipo', href: '/equipo' },
          { title: 'Estudios', href: '/estudios' },
          { title: 'Contacto', href: '/contacto' },
        ],
      }),
    }),
    home: defineLocations({
      message: 'Portada principal de la web.',
      resolve: () => ({
        locations: [{ title: 'Home', href: '/' }],
      }),
    }),
    about: defineLocations({
      message: 'Biografía, Timeline y Fotos.',
      resolve: () => ({
        locations: [{ title: 'Sobre Mí', href: '/sobre-mi' }],
      }),
    }),
    contact: defineLocations({
      message: 'Datos de contacto y formulario.',
      resolve: () => ({
        locations: [{ title: 'Contacto', href: '/contacto' }],
      }),
    }),
    project: defineLocations({
      select: { title: 'title', category: 'category', featured: 'featured' },
      resolve: (doc) => {
        const locations = [];
        const label = doc?.title || 'Sin Título';

        if (doc?.category === 'propio') {
          locations.push({ title: `${label} (Proyectos Propios)`, href: '/portfolio/propios' });
        } else if (doc?.category === 'externo') {
          locations.push({ title: `${label} (Trabajos Externos)`, href: '/portfolio/externos' });
        } else {
          locations.push({ title: 'Proyectos Propios', href: '/portfolio/propios' });
          locations.push({ title: 'Trabajos Externos', href: '/portfolio/externos' });
        }

        if (doc?.featured) {
          locations.push({ title: `${label} (Destacado en Inicio)`, href: '/' });
        }

        return { locations };
      },
    }),
    equipment: defineLocations({
      resolve: () => ({
        locations: [{ title: 'Equipo Técnico', href: '/equipo' }],
      }),
    }),
    studies: defineLocations({
      resolve: () => ({
        locations: [{ title: 'Estudios y Conocimientos', href: '/estudios' }],
      }),
    }),
    workstation: defineLocations({
      resolve: () => ({
        locations: [{ title: 'Estación de Edición', href: '/equipo' }],
      }),
    }),
  },
};
