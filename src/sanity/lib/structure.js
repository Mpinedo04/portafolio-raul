import {
  Home,
  Briefcase,
  Camera,
  Monitor,
  GraduationCap,
  User,
  Mail,
  Cog,
  Wrench,
  Image,
  Film,
  Mic,
  Lightbulb,
  Box,
  Star,
  FileText,
} from 'lucide-react';
import { equipmentCategories } from '../../lib/categories.js';

const API_VERSION = '2024-06-01';
const PROJECT_ORDER = [
  { field: 'orderRank', direction: 'asc' },
  { field: '_createdAt', direction: 'desc' },
];
const FEATURED_ORDER = [{ field: 'featuredOrder', direction: 'asc' }, ...PROJECT_ORDER];

function section(S, id, title, icon, items) {
  return S.listItem()
    .id(id)
    .title(title)
    .icon(icon)
    .child(S.list().id(`${id}-list`).title(title).items(items));
}

// El ID del menú identifica la vista. El ID del documento siempre es el original.
function editor(S, id, title, icon, type) {
  return S.listItem()
    .id(id)
    .title(title)
    .icon(icon)
    .child(S.document().id(id).schemaType(type).documentId(type).title(title));
}

function collection(S, { id, title, icon, type, filter, params = {}, order, template = type, mainList = false }) {
  const list = S.documentTypeList(type)
    .id(id)
    .title(title)
    .apiVersion(API_VERSION)
    .filter(filter)
    .params(params)
    .defaultOrdering(order)
    .canHandleIntent((intent, target) => {
      if (template !== type) return intent === 'create' && target.template === template;
      if (!mainList || target.type !== type) return false;
      if (intent === 'edit') return Boolean(target.id);
      return intent === 'create' && (!target.template || target.template === type);
    })
    // Sanity recalcula las plantillas al clonar la lista. Definirlas al final conserva los valores iniciales.
    .initialValueTemplates([S.initialValueTemplateItem(template)]);

  return S.listItem().id(id).title(title).icon(icon).child(list);
}

function projectCategory(S, category, title) {
  const id = `projects-${category}s`;
  return section(S, id, title, Briefcase, [
    editor(S, `${id}-header`, 'Cabecera y banner', Image, 'settings'),
    collection(S, {
      id: `${id}-items`,
      title: 'Listado de proyectos',
      icon: Briefcase,
      type: 'project',
      filter: '_type == "project" && category == $category',
      params: { category },
      template: `project-${category}`,
      order: PROJECT_ORDER,
    }),
  ]);
}

function featured(S, id) {
  return collection(S, {
    id,
    title: 'Destacados en Inicio',
    icon: Star,
    type: 'project',
    filter: '_type == "project" && featured == true',
    template: 'project-featured',
    order: FEATURED_ORDER,
  });
}

function inventory(S, group, title, icon) {
  const categories = equipmentCategories.filter((item) => item.group === group).map((item) => item.value);
  return collection(S, {
    id: `equipment-${group}`,
    mainList: group === 'all',
    title,
    icon,
    type: 'equipment',
    filter: group === 'all' ? '_type == "equipment"' : '_type == "equipment" && category in $categories',
    params: group === 'all' ? {} : { categories },
    order: [
      { field: 'orderRank', direction: 'asc' },
      { field: 'category', direction: 'asc' },
    ],
  });
}

export const myStructure = (S) =>
  S.list()
    .title('CENTRO DE MANDO 🎬')
    .items([
      section(S, 'section-home', '1. INICIO', Home, [
        editor(S, 'home-cover', 'Portada, imagen y botones', Home, 'home'),
        featured(S, 'home-featured'),
        editor(S, 'home-about', 'Biografía de Sobre mí', User, 'about'),
      ]),
      section(S, 'section-projects', '2. PROYECTOS', Briefcase, [
        editor(S, 'projects-header', 'Página principal de proyectos', Image, 'settings'),
        projectCategory(S, 'propio', 'Proyectos propios'),
        projectCategory(S, 'externo', 'Trabajos externos'),
        S.divider(),
        collection(S, {
          id: 'projects-all',
          mainList: true,
          title: 'Todos los proyectos',
          icon: Briefcase,
          type: 'project',
          filter: '_type == "project"',
          order: PROJECT_ORDER,
        }),
        featured(S, 'projects-featured'),
      ]),
      editor(S, 'section-about', '3. SOBRE MÍ', User, 'about'),
      section(S, 'section-equipment', '4. EQUIPO', Camera, [
        editor(S, 'equipment-header', 'Cabecera', Image, 'workstation'),
        inventory(S, 'all', 'Inventario completo', Wrench),
        inventory(S, 'video', 'Vídeo', Film),
        inventory(S, 'sonido', 'Sonido', Mic),
        inventory(S, 'iluminacion', 'Iluminación', Lightbulb),
        inventory(S, 'extras', 'Extras', Box),
        S.divider(),
        editor(S, 'equipment-workstation', 'Estación de edición', Monitor, 'workstation'),
      ]),
      editor(S, 'section-studies', '5. ESTUDIOS Y CONOCIMIENTOS', GraduationCap, 'studies'),
      section(S, 'section-contact', '6. CONTACTO', Mail, [
        editor(S, 'contact-page', 'Cabecera, disponibilidad y formulario', FileText, 'contact'),
        editor(S, 'contact-email', 'Correo electrónico y pie de página', Mail, 'settings'),
      ]),
      S.divider(),
      editor(S, 'section-settings', '7. CONFIGURACIÓN GLOBAL', Cog, 'settings'),
    ]);
