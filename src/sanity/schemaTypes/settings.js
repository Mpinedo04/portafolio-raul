import { fontOptions, gradientOptions } from '../../lib/theme.js';

const settingsSchema = {
  name: 'settings',
  title: 'Ajustes compartidos',
  type: 'document',
  fieldsets: [
    { name: 'globalIdentity', title: 'Identidad y logotipo' },
    { name: 'globalSocial', title: 'Redes sociales' },
    { name: 'globalFooter', title: 'Pie de página' },
    { name: 'globalStyle', title: 'Tipografías y fondo' },
    { name: 'sharedEmail', title: 'Correo de contacto' },
    { name: 'portfolioHeader', title: 'Cabecera de la página principal de proyectos' },
    { name: 'propiosHeader', title: 'Cabecera de proyectos propios' },
    { name: 'externosHeader', title: 'Cabecera de trabajos externos' },
  ],
  fields: [
    {
      name: 'locale',
      title: 'Idioma',
      type: 'string',
      initialValue: 'es',
      hidden: true,
    },
    {
      name: 'brandName',
      title: 'Nombre de la Marca (Logo)',
      type: 'string',
      fieldset: 'globalIdentity',
      initialValue: 'RAÚL GARCÍA',
    },
    {
      name: 'portfolioTitle',
      title: 'Título principal de Proyectos',
      type: 'string',
      fieldset: 'portfolioHeader',
      initialValue: 'PROYECTOS',
    },
    {
      name: 'portfolioSubtitle',
      title: 'Subtítulo principal de Proyectos',
      type: 'string',
      fieldset: 'portfolioHeader',
      initialValue: 'Selecciona una categoría para explorar mi trayectoria creativa.',
    },
    {
      name: 'portfolioBanner',
      title: 'Banner principal de Proyectos',
      type: 'image',
      fieldset: 'portfolioHeader',
      options: { hotspot: true },
      description: 'Imagen de cabecera para la página principal de /portfolio',
    },
    {
      name: 'propiosTitle',
      title: 'Título Página Proyectos Propios',
      type: 'string',
      fieldset: 'propiosHeader',
      initialValue: 'PROYECTOS PROPIOS',
    },
    {
      name: 'propiosSubtitle',
      title: 'Subtítulo Proyectos Propios',
      type: 'string',
      fieldset: 'propiosHeader',
      initialValue: 'Cortometrajes, estudios y experimentación personal.',
    },
    {
      name: 'propiosBanner',
      title: 'Banner Proyectos Propios',
      type: 'image',
      fieldset: 'propiosHeader',
      options: { hotspot: true },
      description: 'Imagen de cabecera para la página de /portfolio/propios',
    },
    {
      name: 'externosTitle',
      title: 'Título Página Trabajos Externos',
      type: 'string',
      fieldset: 'externosHeader',
      initialValue: 'TRABAJOS EXTERNOS',
    },
    {
      name: 'externosSubtitle',
      title: 'Subtítulo Trabajos Externos',
      type: 'string',
      fieldset: 'externosHeader',
      initialValue: 'Clientes, empresas y proyectos producidos para terceros.',
    },
    {
      name: 'externosBanner',
      title: 'Banner Trabajos Externos',
      type: 'image',
      fieldset: 'externosHeader',
      options: { hotspot: true },
      description: 'Imagen de cabecera para la página de /portfolio/externos',
    },
    {
      name: 'contactEmail',
      title: 'Correo electrónico',
      type: 'string',
      fieldset: 'sharedEmail',
      description: 'Se muestra en Contacto y en el pie de página. El enlace de correo de Redes sociales se edita por separado.',
    },
    {
      name: 'contactPhone',
      hidden: true,
      title: 'Teléfono / WhatsApp',
      type: 'string',
      fieldset: 'globalFooter',
    },
    {
      name: 'contactLocation',
      hidden: true,
      title: 'Ubicación / Disponibilidad',
      type: 'string',
      fieldset: 'globalFooter',
    },
    {
      name: 'footerDescription',
      title: 'Descripción Corta para el Pie de Página',
      type: 'text',
      rows: 2,
      fieldset: 'globalFooter',
      initialValue: 'Filmmaker & Editor de Vídeo especializado en proyectos cinematográficos y documentales.',
    },
    {
      name: 'socialLinks',
      title: 'Enlaces de la cabecera',
      type: 'array',
      fieldset: 'globalSocial',
      of: [
        {
          type: 'object',
          fields: [
            {
              name: 'platform',
              title: 'Plataforma',
              type: 'string',
              options: {
                list: [
                  { title: 'YouTube', value: 'Youtube' },
                  { title: 'Instagram', value: 'Instagram' },
                  { title: 'Vimeo', value: 'Video' },
                  { title: 'Gmail / Correo', value: 'Mail' },
                ]
              },
              validation: (Rule) => Rule.required(),
            },
            {
              name: 'url',
              title: 'URL Completa',
              type: 'url',
              validation: (Rule) =>
                Rule.required().uri({
                  scheme: ['http', 'https', 'mailto'],
                }),
            },
          ],
        },
      ],
    },
    {
      name: 'logoFont',
      title: '✏️ Tipografía del LOGO / Marca',
      type: 'string',
      fieldset: 'globalStyle',
      description: 'Fuente para "RAÚL GARCÍA" en la cabecera y el pie de página.',
      options: {
        list: fontOptions.logoFont,
      },
      initialValue: 'Poppins',
    },
    {
      name: 'headingFont',
      title: '🔠 Tipografía TÍTULOS Principales',
      type: 'string',
      fieldset: 'globalStyle',
      description: 'Para títulos grandes de sección: "EQUIPO TÉCNICO", "FORMACIÓN ACADÉMICA", banners...',
      options: {
        list: fontOptions.headingFont,
      },
      initialValue: 'Poppins',
    },
    {
      name: 'subtitleFont',
      title: '🔡 Tipografía SUBTÍTULOS / Nombres',
      type: 'string',
      fieldset: 'globalStyle',
      description: 'Para nombres de proyecto, software, equipos, subtítulos de tarjetas...',
      options: {
        list: fontOptions.subtitleFont,
      },
      initialValue: 'Poppins',
    },
    {
      name: 'bodyFont',
      title: '📝 Tipografía CUERPO de Texto',
      type: 'string',
      fieldset: 'globalStyle',
      description: 'Para descripciones, bio, párrafos, badges, navegación y textos generales.',
      options: {
        list: fontOptions.bodyFont,
      },
      initialValue: 'Montserrat',
    },
    {
      name: 'backgroundGradient',
      title: 'Fondo de la Web (Degradado)',
      type: 'string',
      fieldset: 'globalStyle',
      options: {
        list: gradientOptions,
      },
      initialValue: 'gris-premium',
      description: 'Elige el degradado de fondo para toda la web.',
    },
    {
      name: 'seo',
      hidden: true,
      title: 'SEO Global y Metadatos',
      type: 'object',
      description: 'Actualmente la web usa metadatos curados en código; este bloque queda disponible para cuando se vuelva a enlazar.',
      fields: [
        { name: 'metaTitle', title: 'Título para Google', type: 'string', description: 'Ej: Raúl García | Filmmaker & Director' },
        { name: 'metaDescription', title: 'Descripción para Google', type: 'text', rows: 3 },
      ],
    },
  ],
};

export default settingsSchema;
