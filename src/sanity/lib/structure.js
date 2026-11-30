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
} from 'lucide-react';

const API_VERSION = '2024-06-01';
const PROJECT_ORDER = [{ field: 'orderRank', direction: 'asc' }];
const EQUIPMENT_ORDER = [{ field: 'orderRank', direction: 'asc' }];

const projectListItem = (S, { id, title, filter, templateId = null, handleAllIntents = false }) => {
  let list = S.documentTypeList('project')
    .id(id)
    .title(title)
    .apiVersion(API_VERSION)
    .filter(filter)
    .defaultOrdering(PROJECT_ORDER);

  if (handleAllIntents) {
    list = list.canHandleIntent(
      (intentName, params) =>
        (intentName === 'edit' && Boolean(params.id) && params.type === 'project') ||
        (intentName === 'create' && params.type === 'project' && (!params.template || params.template === 'project'))
    );
  } else {
    list = list.canHandleIntent(
      (intentName, params) =>
        Boolean(templateId) && intentName === 'create' && params.template === templateId
    );
  }

  // En Sanity v5, `.initialValueTemplates(...)` debe ir al final de la cadena
  // para que un `.clone()` posterior no lo sobreescriba con `inferInitialValueTemplates`.
  list = list.initialValueTemplates([S.initialValueTemplateItem(templateId || 'project')]);

  return S.listItem()
    .id(id)
    .title(title)
    .icon(Briefcase)
    .child(list);
};

const equipmentListItem = (S, { id, title, filter = '_type == "equipment"' }) =>
  S.listItem()
    .id(id)
    .title(title)
    .icon(Wrench)
    .child(
      S.documentTypeList('equipment')
        .id(id)
        .title(title)
        .apiVersion(API_VERSION)
        .filter(filter)
        .defaultOrdering(EQUIPMENT_ORDER)
        .canHandleIntent(
          (intentName, params) =>
            (intentName === 'edit' && Boolean(params.id) && params.type === 'equipment') ||
            (intentName === 'create' && params.type === 'equipment')
        )
    );

export const myStructure = (S) =>
  S.list()
    .title('CENTRO DE MANDO 🎬')
    .items([
      // 1. INICIO
      S.listItem()
        .id('section-home')
        .title('1. INICIO')
        .icon(Home)
        .child(
          S.document()
            .schemaType('home')
            .documentId('home')
            .title('Configuración de Portada')
        ),

      // 2. PROYECTOS
      S.listItem()
        .id('section-projects')
        .title('2. PROYECTOS')
        .icon(Briefcase)
        .child(
          S.list()
            .id('projects-list')
            .title('2. PROYECTOS')
            .items([
              projectListItem(S, {
                id: 'projects-all',
                title: 'Todos los proyectos',
                filter: '_type == "project"',
                handleAllIntents: true,
              }),
              projectListItem(S, {
                id: 'projects-propios',
                title: 'Proyectos propios',
                filter: '_type == "project" && category == "propio"',
                templateId: 'project-propio',
              }),
              projectListItem(S, {
                id: 'projects-externos',
                title: 'Trabajos externos',
                filter: '_type == "project" && category == "externo"',
                templateId: 'project-externo',
              }),
              S.divider(),
              projectListItem(S, {
                id: 'projects-featured',
                title: 'Destacados en Inicio',
                filter: '_type == "project" && featured == true',
                templateId: 'project-featured',
              }),
            ])
        ),

      // 3. SOBRE MÍ
      S.listItem()
        .id('section-about')
        .title('3. SOBRE MÍ')
        .icon(User)
        .child(
          S.document()
            .schemaType('about')
            .documentId('about')
            .title('Bio / Trayectoria / Timeline')
        ),

      // 4. EQUIPO
      S.listItem()
        .id('section-equipment')
        .title('4. EQUIPO')
        .icon(Camera)
        .child(
          S.list()
            .id('equipment-list')
            .title('4. EQUIPO')
            .items([
              equipmentListItem(S, {
                id: 'equipment-all',
                title: 'Inventario completo',
              }),
              S.listItem()
                .id('equipment-workstation')
                .title('Estación de edición')
                .icon(Monitor)
                .child(
                  S.document()
                    .schemaType('workstation')
                    .documentId('workstation')
                    .title('Estación de edición y cabecera de /equipo')
                ),
            ])
        ),

      // 5. ESTUDIOS Y CONOCIMIENTOS
      S.listItem()
        .id('section-studies')
        .title('5. ESTUDIOS Y CONOCIMIENTOS')
        .icon(GraduationCap)
        .child(
          S.document()
            .schemaType('studies')
            .documentId('studies')
            .title('Formación, Cursos y Software')
        ),

      // 6. CONTACTO
      S.listItem()
        .id('section-contact')
        .title('6. CONTACTO')
        .icon(Mail)
        .child(
          S.document()
            .schemaType('contact')
            .documentId('contact')
            .title('Página de CONTACTO')
        ),

      S.divider(),

      // 7. CONFIGURACIÓN GLOBAL
      S.listItem()
        .id('section-settings')
        .title('7. CONFIGURACIÓN GLOBAL')
        .icon(Cog)
        .child(
          S.document()
            .schemaType('settings')
            .documentId('settings')
            .title('Configuración global y banners de Proyectos')
        ),
    ]);
