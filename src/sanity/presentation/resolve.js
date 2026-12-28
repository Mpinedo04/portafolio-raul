import { defineLocations } from 'sanity/presentation';

const home = { title: 'Inicio', href: '/' };
const portfolio = { title: 'Proyectos', href: '/portfolio' };
const propios = { title: 'Proyectos propios', href: '/portfolio/propios' };
const externos = { title: 'Trabajos externos', href: '/portfolio/externos' };
const about = { title: 'Sobre mí', href: '/sobre-mi' };
const equipment = { title: 'Equipo', href: '/equipo' };
const studies = { title: 'Estudios', href: '/estudios' };
const contact = { title: 'Contacto', href: '/contacto' };

export const resolve = {
  locations: {
    settings: { locations: [home, portfolio, propios, externos, about, equipment, studies, contact] },
    home: { locations: [home] },
    about: { locations: [about, home] },
    contact: { locations: [contact] },
    equipment: { locations: [equipment] },
    workstation: { locations: [equipment] },
    studies: { locations: [studies] },
    project: defineLocations({
      select: { category: 'category', featured: 'featured' },
      resolve(doc) {
        const locations = [];
        if (doc?.category !== 'externo') locations.push(propios);
        if (doc?.category !== 'propio') locations.push(externos);
        if (doc?.featured) locations.push(home);
        return { locations };
      },
    }),
  },
};
